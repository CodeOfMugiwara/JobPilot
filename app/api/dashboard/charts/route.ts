import { NextResponse } from "next/server";
import { createInsforgeServer } from "@/lib/insforge-server";

type ChartDay = { day: string; count: number };
type MatchBucket = { range: string; count: number };

const MATCH_RANGES: { min: number; max: number; label: string }[] = [
  { min: 50, max: 60, label: "50-60%" },
  { min: 60, max: 70, label: "60-70%" },
  { min: 70, max: 80, label: "70-80%" },
  { min: 80, max: 90, label: "80-90%" },
  { min: 90, max: 101, label: "90-100%" },
];

function buildDayLabels(days: number): string[] {
  const labels: string[] = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    labels.push(d.toISOString().slice(0, 10));
  }
  return labels;
}

function dayKey(dateStr: string): string {
  return new Date(dateStr).toISOString().slice(0, 10);
}

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function shortDayLabel(isoDate: string): string {
  const d = new Date(isoDate + "T00:00:00");
  return DAY_NAMES[d.getDay()];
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

    const now = new Date();
    const thirtyDaysAgo = new Date(now);
    thirtyDaysAgo.setDate(now.getDate() - 30);
    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setDate(now.getDate() - 7);

    const { data: jobs, error } = await insforge.database
      .from("jobs")
      .select("match_score, found_at, company_research")
      .eq("user_id", user.id)
      .gte("found_at", thirtyDaysAgo.toISOString());

    if (error) {
      console.error("[api/dashboard/charts] query error:", error);
      return NextResponse.json(
        { success: false, error: "Failed to fetch chart data" },
        { status: 500 },
      );
    }

    const allJobs = jobs || [];

    // --- Jobs Found Over Time (last 30 days) ---
    const dayLabels = buildDayLabels(30);
    const jobsByDay = new Map<string, number>();
    for (const label of dayLabels) jobsByDay.set(label, 0);
    for (const job of allJobs) {
      const key = dayKey(job.found_at);
      if (jobsByDay.has(key)) {
        jobsByDay.set(key, (jobsByDay.get(key) || 0) + 1);
      }
    }
    const jobsOverTime: ChartDay[] = dayLabels.map((iso) => ({
      day: shortDayLabel(iso),
      count: jobsByDay.get(iso) || 0,
    }));

    // --- Match Score Distribution ---
    const matchDistribution: MatchBucket[] = MATCH_RANGES.map((r) => ({
      range: r.label,
      count: 0,
    }));
    for (const job of allJobs) {
      if (job.match_score == null) continue;
      const score = Number(job.match_score);
      const bucket = MATCH_RANGES.findIndex(
        (r) => score >= r.min && score < r.max,
      );
      if (bucket !== -1) {
        matchDistribution[bucket].count++;
      }
    }

    // --- Company Research Activity (last 7 days) ---
    const researchDayLabels = buildDayLabels(7);
    const researchByDay = new Map<string, number>();
    for (const label of researchDayLabels) researchByDay.set(label, 0);
    for (const job of allJobs) {
      if (job.company_research == null) continue;
      const key = dayKey(job.found_at);
      if (researchByDay.has(key)) {
        researchByDay.set(key, (researchByDay.get(key) || 0) + 1);
      }
    }
    const researchActivity: ChartDay[] = researchDayLabels.map((iso) => ({
      day: shortDayLabel(iso),
      count: researchByDay.get(iso) || 0,
    }));

    return NextResponse.json({
      success: true,
      data: { jobsOverTime, matchDistribution, researchActivity },
    });
  } catch (error) {
    console.error("[api/dashboard/charts]", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch chart data" },
      { status: 500 },
    );
  }
}
