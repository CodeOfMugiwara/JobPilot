import { NextResponse } from "next/server";
import { createInsforgeServer } from "@/lib/insforge-server";
import { scoreJob } from "@/agent/matcher";
import { getPostHogClient, shutdownPostHog } from "@/lib/posthog-server";

export async function POST() {
  try {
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

    const { data: jobs, error: jobsError } = await insforge.database
      .from("jobs")
      .select("*")
      .eq("user_id", user.id);

    if (jobsError || !jobs || jobs.length === 0) {
      return NextResponse.json(
        { success: false, error: "No jobs to rescore" },
        { status: 404 },
      );
    }

    let rescoredCount = 0;

    for (const job of jobs) {
      try {
        const scored = await scoreJob(
          job.title,
          job.about_role || "",
          job.company,
          profile,
        );

        const { error: updateError } = await insforge.database
          .from("jobs")
          .update({
            match_score: scored.matchScore,
            match_reason: scored.matchReason,
            matched_skills: scored.matchedSkills,
            missing_skills: scored.missingSkills,
          })
          .eq("id", job.id);

        if (!updateError) {
          rescoredCount++;
        }
      } catch (jobError) {
        console.error("[api/agent/rescore] failed to rescore job:", jobError);
      }
    }

    const posthog = getPostHogClient();
    posthog.capture({
      distinctId: user.id,
      event: "jobs_rescored",
      properties: { rescoredCount },
    });
    await shutdownPostHog();

    return NextResponse.json({
      success: true,
      data: {
        rescoredCount,
        message: `Recalculated scores for ${rescoredCount} jobs.`,
      },
    });
  } catch (error) {
    console.error("[api/agent/rescore]", error);
    return NextResponse.json(
      { success: false, error: "Failed to rescore jobs" },
      { status: 500 },
    );
  }
}
