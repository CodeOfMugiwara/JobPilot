"use client";

import { useEffect, useState } from "react";
import { insforge } from "@/lib/insforge-client";
import { clearAccessTokenCookie } from "@/lib/auth-cookie";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import {
  StatsBar,
  type DashboardStats,
} from "@/components/dashboard/StatsBar";
import {
  RecentActivity,
  type ActivityEntry,
} from "@/components/dashboard/RecentActivity";
import {
  AnalyticsCharts,
  ResearchActivityChart,
  type ChartsData,
} from "@/components/dashboard/AnalyticsCharts";
import posthog from "posthog-js";

const EMPTY_STATS: DashboardStats = {
  totalJobs: 0,
  avgMatch: 0,
  companiesResearched: 0,
  thisWeekJobs: 0,
  jobsTrend: null,
  matchTrend: null,
};

const EMPTY_CHARTS: ChartsData = {
  jobsOverTime: [],
  matchDistribution: [],
  researchActivity: [],
};

export default function DashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats>(EMPTY_STATS);
  const [statsLoading, setStatsLoading] = useState(true);
  const [activities, setActivities] = useState<ActivityEntry[]>([]);
  const [activityLoading, setActivityLoading] = useState(true);
  const [charts, setCharts] = useState<ChartsData>(EMPTY_CHARTS);
  const [chartsLoading, setChartsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const loadDashboard = async () => {
      try {
        const [statsRes, activityRes, chartsRes] = await Promise.all([
          fetch("/api/dashboard/stats"),
          fetch("/api/dashboard/activity"),
          fetch("/api/dashboard/charts"),
        ]);

        if (statsRes.status === 401 || activityRes.status === 401 || chartsRes.status === 401) {
          if (!cancelled) router.push("/login");
          return;
        }

        const [statsResult, activityResult, chartsResult] = await Promise.all([
          statsRes.json(),
          activityRes.json(),
          chartsRes.json(),
        ]);

        if (!cancelled) {
          if (statsResult.success && statsResult.data) {
            setStats(statsResult.data);
          }
          if (activityResult.success && activityResult.data) {
            setActivities(activityResult.data);
          }
          if (chartsResult.success && chartsResult.data) {
            setCharts(chartsResult.data);
          }
        }
      } catch (error) {
        console.error("[dashboard]", error);
      } finally {
        if (!cancelled) {
          setStatsLoading(false);
          setActivityLoading(false);
          setChartsLoading(false);
        }
      }
    };

    loadDashboard();
    return () => { cancelled = true; };
  }, [router]);

  const handleSignOut = async () => {
    posthog.capture("signed_out", { source_page: "dashboard" });
    posthog.reset();
    clearAccessTokenCookie();
    await insforge.auth.signOut();
    router.push("/login");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <div className="flex-1 max-w-[1200px] mx-auto w-full px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-semibold text-text-primary">
            Dashboard
          </h1>
          <button
            onClick={handleSignOut}
            className="px-4 py-2 border border-border text-text-secondary text-sm font-medium rounded-lg hover:bg-surface-secondary transition-colors"
          >
            Sign out
          </button>
        </div>

        {statsLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="bg-surface rounded-2xl border border-border p-6 shadow-sm animate-pulse"
              >
                <div className="h-4 w-24 bg-surface-secondary rounded" />
                <div className="h-8 w-16 bg-surface-secondary rounded mt-3" />
                <div className="h-3 w-20 bg-surface-secondary rounded mt-3" />
              </div>
            ))}
          </div>
        ) : (
          <StatsBar data={stats} />
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
          <div>
            {activityLoading ? (
              <div className="bg-surface rounded-2xl border border-border p-6 shadow-sm h-[340px] animate-pulse">
                <div className="h-5 w-32 bg-surface-secondary rounded mb-4" />
                <div className="space-y-4">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="flex items-start gap-3">
                      <div className="w-4 h-4 rounded-full bg-surface-secondary flex-shrink-0" />
                      <div>
                        <div className="h-4 w-48 bg-surface-secondary rounded" />
                        <div className="h-3 w-20 bg-surface-secondary rounded mt-1" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <RecentActivity activities={activities} />
            )}
          </div>
          <div>
            {chartsLoading ? (
              <div className="bg-surface rounded-2xl border border-border p-6 shadow-sm h-[340px] animate-pulse">
                <div className="h-5 w-40 bg-surface-secondary rounded mb-4" />
                <div className="h-64 bg-surface-secondary rounded" />
              </div>
            ) : (
              <ResearchActivityChart
                researchActivity={charts.researchActivity}
              />
            )}
          </div>
        </div>

        <div className="mt-4">
          {chartsLoading ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="bg-surface rounded-2xl border border-border p-6 shadow-sm animate-pulse">
                <div className="h-5 w-40 bg-surface-secondary rounded mb-4" />
                <div className="h-64 bg-surface-secondary rounded" />
              </div>
              <div className="bg-surface rounded-2xl border border-border p-6 shadow-sm animate-pulse">
                <div className="h-5 w-44 bg-surface-secondary rounded mb-4" />
                <div className="h-64 bg-surface-secondary rounded" />
              </div>
            </div>
          ) : (
            <AnalyticsCharts
              jobsOverTime={charts.jobsOverTime}
              matchDistribution={charts.matchDistribution}
            />
          )}
        </div>
      </div>
    </div>
  );
}
