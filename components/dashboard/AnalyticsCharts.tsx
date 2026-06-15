"use client";

import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export type ChartDay = { day: string; count: number };
export type MatchBucket = { range: string; count: number };

export interface ChartsData {
  jobsOverTime: ChartDay[];
  matchDistribution: MatchBucket[];
  researchActivity: ChartDay[];
}

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface border border-border rounded-lg px-3 py-2 shadow-sm">
      <p className="text-xs font-medium text-text-primary">{label}</p>
      <p className="text-xs text-text-secondary">{payload[0].value}</p>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="h-64 flex items-center justify-center">
      <p className="text-sm text-text-secondary">{message}</p>
    </div>
  );
}

function hasData(data: ChartDay[]): boolean {
  return data.some((d) => d.count > 0);
}

function hasMatchData(data: MatchBucket[]): boolean {
  return data.some((d) => d.count > 0);
}

export function AnalyticsCharts({
  jobsOverTime,
  matchDistribution,
}: {
  jobsOverTime: ChartDay[];
  matchDistribution: MatchBucket[];
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="bg-surface rounded-2xl border border-border p-6 shadow-sm">
        <h2 className="text-base font-semibold text-text-primary mb-4">
          Jobs Found Over Time
        </h2>
        {hasData(jobsOverTime) ? (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={jobsOverTime}>
                <defs>
                  <linearGradient
                    id="jobsGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor="#7C5CFC"
                      stopOpacity={0.2}
                    />
                    <stop
                      offset="95%"
                      stopColor="#7C5CFC"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#E7EAF3"
                  vertical={false}
                />
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 12, fill: "#9CA3AF" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: "#9CA3AF" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<ChartTooltip />} />
                <Area
                  type="monotone"
                  dataKey="count"
                  stroke="#7C5CFC"
                  strokeWidth={3}
                  fill="url(#jobsGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <EmptyState message="No jobs found yet. Start searching to see your trends." />
        )}
      </div>

      <div className="bg-surface rounded-2xl border border-border p-6 shadow-sm">
        <h2 className="text-base font-semibold text-text-primary mb-4">
          Match Score Distribution
        </h2>
        {hasMatchData(matchDistribution) ? (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={matchDistribution}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#E7EAF3"
                  vertical={false}
                />
                <XAxis
                  dataKey="range"
                  tick={{ fontSize: 12, fill: "#9CA3AF" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: "#9CA3AF" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<ChartTooltip />} />
                <Bar
                  dataKey="count"
                  fill="#10B981"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <EmptyState message="No match scores yet. Jobs will appear here once found." />
        )}
      </div>
    </div>
  );
}

export function ResearchActivityChart({
  researchActivity,
}: {
  researchActivity: ChartDay[];
}) {
  return (
    <div className="bg-surface rounded-2xl border border-border p-6 shadow-sm">
      <h2 className="text-base font-semibold text-text-primary mb-4">
        Company Research Activity
      </h2>
      {hasData(researchActivity) ? (
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={researchActivity}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#E7EAF3"
                vertical={false}
              />
              <XAxis
                dataKey="day"
                tick={{ fontSize: 12, fill: "#9CA3AF" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12, fill: "#9CA3AF" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<ChartTooltip />} />
              <Bar
                dataKey="count"
                fill="#61A8FF"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <EmptyState message="No research yet. Research a company from a job listing." />
      )}
    </div>
  );
}
