import { NextRequest, NextResponse } from "next/server";
import { createInsforgeServer } from "@/lib/insforge-server";
import { searchJobs, detectCountry } from "@/lib/adzuna";
import { scoreJob } from "@/agent/matcher";
import { getPostHogClient, shutdownPostHog } from "@/lib/posthog-server";

export async function POST(req: NextRequest) {
  try {
    const { jobTitle, location } = await req.json();

    if (!jobTitle || typeof jobTitle !== "string" || !jobTitle.trim()) {
      return NextResponse.json(
        { success: false, error: "Job title is required" },
        { status: 400 },
      );
    }

    const insforge = await createInsforgeServer();

    const {
      data: { user },
    } = await insforge.auth.getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 },
      );
    }

    const { data: profile, error: profileError } = await insforge.database
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (profileError || !profile) {
      return NextResponse.json(
        { success: false, error: "Could not load profile" },
        { status: 404 },
      );
    }

    const posthog = getPostHogClient();
    posthog.capture({
      distinctId: user.id,
      event: "job_search_started",
      properties: { jobTitle, location },
    });

    const country = detectCountry(location || "");
    const adzunaJobs = await searchJobs(jobTitle.trim(), location?.trim() || "", country);

    const { data: agentRun, error: runError } = await insforge.database
      .from("agent_runs")
      .insert({
        user_id: user.id,
        status: "running",
        job_title_searched: jobTitle.trim(),
        location_searched: location?.trim() || null,
        jobs_found: 0,
        started_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (runError || !agentRun) {
      console.error("[api/agent/find] failed to create agent run:", runError);
      return NextResponse.json(
        { success: false, error: "Failed to create search run" },
        { status: 500 },
      );
    }

    let savedCount = 0;

    for (const job of adzunaJobs) {
      try {
        const scored = await scoreJob(
          job.title,
          job.description,
          job.company.display_name,
          profile,
        );

        const salary = job.salary_min
          ? `$${Math.round(job.salary_min / 1000)}k - $${Math.round(job.salary_max! / 1000)}k`
          : null;

        const validJobTypes = ["fulltime", "parttime", "contract"];
        const jobType = validJobTypes.includes(job.contract_type || "")
          ? job.contract_type!
          : "fulltime";

        const { error: insertError } = await insforge.database.from("jobs").insert({
          user_id: user.id,
          run_id: agentRun.id,
          source: "search",
          source_url: job.redirect_url,
          external_apply_url: job.redirect_url,
          title: job.title,
          company: job.company.display_name,
          location: job.location.display_name,
          salary,
          salary_max: job.salary_max != null ? Math.round(job.salary_max) : null,
          job_type: jobType,
          about_role: job.description,
          match_score: scored.matchScore,
          match_reason: scored.matchReason,
          matched_skills: scored.matchedSkills,
          missing_skills: scored.missingSkills,
          found_at: new Date().toISOString(),
        });

        if (!insertError) {
          savedCount++;
          posthog.capture({
            distinctId: user.id,
            event: "job_found",
            properties: {
              source: "search",
              matchScore: scored.matchScore,
              company: job.company.display_name,
            },
          });
        }
      } catch (jobError) {
        console.error("[api/agent/find] failed to process job:", jobError);
      }
    }

    await insforge.database
      .from("agent_runs")
      .update({
        status: "completed",
        jobs_found: savedCount,
        completed_at: new Date().toISOString(),
      })
      .eq("id", agentRun.id);

    await shutdownPostHog();

    return NextResponse.json({
      success: true,
      data: {
        totalFound: adzunaJobs.length,
        savedCount,
        message: `Found ${adzunaJobs.length} jobs and saved ${savedCount} matches.`,
      },
    });
  } catch (error) {
    console.error("[api/agent/find]", error);
    return NextResponse.json(
      { success: false, error: "Failed to search jobs" },
      { status: 500 },
    );
  }
}
