export type DashboardStats = {
  totalJobs: number;
  avgMatch: number;
  companiesResearched: number;
  thisWeekJobs: number;
  jobsTrend: number | null;
  matchTrend: number | null;
};

type Stat = {
  label: string;
  value: string;
  trend?: { value: string; label: string };
  subtitle?: string;
};

function buildStats(data: DashboardStats): Stat[] {
  return [
    {
      label: "Total Jobs Found",
      value: String(data.totalJobs),
      ...(data.jobsTrend != null && {
        trend: {
          value: `${data.jobsTrend > 0 ? "+" : ""}${data.jobsTrend}%`,
          label: "vs last week",
        },
      }),
    },
    {
      label: "Avg. Match Rate",
      value: `${data.avgMatch}%`,
      ...(data.matchTrend != null && {
        trend: {
          value: `${data.matchTrend > 0 ? "+" : ""}${data.matchTrend}%`,
          label: "vs last week",
        },
      }),
    },
    {
      label: "Companies Researched",
      value: String(data.companiesResearched),
      subtitle: "Total researched",
    },
    {
      label: "Jobs This Week",
      value: String(data.thisWeekJobs),
      subtitle: "New this week",
    },
  ];
}

export function StatsBar({ data }: { data: DashboardStats }) {
  const stats = buildStats(data);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="bg-surface rounded-2xl border border-border p-6 shadow-sm"
        >
          <p className="text-sm font-medium text-text-secondary">
            {stat.label}
          </p>
          <p className="text-[30px] font-semibold text-text-primary mt-1 leading-[36px]">
            {stat.value}
          </p>
          {stat.trend && (
            <div className="mt-2 flex items-center gap-2">
              <span className="inline-block px-2 py-0.5 text-xs font-medium rounded-sm bg-success-lightest text-success-darker">
                {stat.trend.value}
              </span>
              <span className="text-xs text-text-muted">
                {stat.trend.label}
              </span>
            </div>
          )}
          {stat.subtitle && (
            <p className="mt-2 text-xs text-text-muted">{stat.subtitle}</p>
          )}
        </div>
      ))}
    </div>
  );
}
