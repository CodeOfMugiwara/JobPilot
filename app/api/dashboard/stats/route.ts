import { NextResponse } from "next/server";
import { createInsforgeServer } from "@/lib/insforge-server";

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
    const thisWeekStart = new Date(now);
    thisWeekStart.setDate(now.getDate() - 7);
    const lastWeekStart = new Date(now);
    lastWeekStart.setDate(now.getDate() - 14);

    const { data: jobs, error } = await insforge.database
      .from("jobs")
      .select("match_score, company_research, found_at")
      .eq("user_id", user.id);

    if (error) {
      console.error("[api/dashboard/stats] query error:", error);
      return NextResponse.json(
        { success: false, error: "Failed to fetch stats" },
        { status: 500 },
      );
    }

    const allJobs = jobs || [];

    const totalJobs = allJobs.length;

    const scoresArr = allJobs
      .map((j) => j.match_score)
      .filter((s): s is number => s != null);
    const avgMatch =
      scoresArr.length > 0
        ? Math.round(scoresArr.reduce((a, b) => a + b, 0) / scoresArr.length)
        : 0;

    const companiesResearched = allJobs.filter(
      (j) => j.company_research != null,
    ).length;

    const thisWeekJobs = allJobs.filter((j) => {
      const found = new Date(j.found_at);
      return found >= thisWeekStart;
    }).length;

    const lastWeekJobs = allJobs.filter((j) => {
      const found = new Date(j.found_at);
      return found >= lastWeekStart && found < thisWeekStart;
    }).length;

    const lastWeekScores = allJobs
      .filter((j) => {
        const found = new Date(j.found_at);
        return (
          found >= lastWeekStart &&
          found < thisWeekStart &&
          j.match_score != null
        );
      })
      .map((j) => j.match_score as number);
    const lastWeekAvg =
      lastWeekScores.length > 0
        ? Math.round(
            lastWeekScores.reduce((a, b) => a + b, 0) / lastWeekScores.length,
          )
        : 0;

    function trendPercent(current: number, previous: number): number | null {
      if (previous === 0 && current === 0) return null;
      if (previous === 0) return 100;
      return Math.round(((current - previous) / previous) * 100);
    }

    const jobsTrend = trendPercent(thisWeekJobs, lastWeekJobs);
    const matchTrend = trendPercent(avgMatch, lastWeekAvg);

    return NextResponse.json({
      success: true,
      data: {
        totalJobs,
        avgMatch,
        companiesResearched,
        thisWeekJobs,
        jobsTrend,
        matchTrend,
      },
    });
  } catch (error) {
    console.error("[api/dashboard/stats]", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch stats" },
      { status: 500 },
    );
  }
}
