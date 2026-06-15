import { NextResponse } from "next/server";
import { createInsforgeServer } from "@/lib/insforge-server";

type ActivityEntry = {
  id: string;
  text: string;
  timestamp: string;
  type: "search" | "research";
  createdAt: string;
};

function timeAgo(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return `${Math.floor(days / 7)} week${Math.floor(days / 7) === 1 ? "" : "s"} ago`;
}

export async function GET() {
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

    const [runsResult, researchResult] = await Promise.all([
      insforge.database
        .from("agent_runs")
        .select("id, job_title_searched, jobs_found, started_at, completed_at")
        .eq("user_id", user.id)
        .order("started_at", { ascending: false })
        .limit(10),
      insforge.database
        .from("jobs")
        .select("id, company, found_at")
        .eq("user_id", user.id)
        .not("company_research", "is", null)
        .order("found_at", { ascending: false })
        .limit(10),
    ]);

    if (runsResult.error) {
      console.error("[api/dashboard/activity] runs query:", runsResult.error);
    }
    if (researchResult.error) {
      console.error(
        "[api/dashboard/activity] research query:",
        researchResult.error,
      );
    }

    const entries: ActivityEntry[] = [];

    for (const run of runsResult.data || []) {
      const timestamp = run.completed_at || run.started_at;
      if (!timestamp) continue;
      const count = Number(run.jobs_found) || 0;
      entries.push({
        id: `run-${run.id}`,
        text: `Found ${count} job${count === 1 ? "" : "s"} for ${run.job_title_searched}`,
        timestamp: timeAgo(timestamp),
        type: "search",
        createdAt: timestamp,
      });
    }

    for (const job of researchResult.data || []) {
      entries.push({
        id: `research-${job.id}`,
        text: `Researched ${job.company}`,
        timestamp: timeAgo(job.found_at),
        type: "research",
        createdAt: job.found_at,
      });
    }

    entries.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );

    const recent = entries.slice(0, 10);

    return NextResponse.json({
      success: true,
      data: recent,
    });
  } catch (error) {
    console.error("[api/dashboard/activity]", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch activity" },
      { status: 500 },
    );
  }
}
