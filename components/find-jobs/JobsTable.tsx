"use client";

import type { Job } from "@/types";

type JobsTableProps = {
  jobs: Job[];
  onSelectJob: (jobId: string) => void;
  isLoading?: boolean;
};

function getScoreColor(score: number): string {
  if (score >= 80) return "bg-success";
  if (score >= 60) return "bg-info";
  return "bg-warning";
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffHours < 1) return "Just now";
  if (diffHours < 24) return `${diffHours} hours ago`;
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  return date.toLocaleDateString();
}

export function JobsTable({ jobs, onSelectJob, isLoading }: JobsTableProps) {
  if (jobs.length === 0 && !isLoading) {
    return (
      <div className="bg-surface rounded-2xl border border-border p-12 shadow-sm text-center">
        <p className="text-sm text-text-muted">No jobs found. Try a different search.</p>
      </div>
    );
  }

  return (
    <div className="bg-surface rounded-2xl border border-border shadow-sm overflow-hidden">
      {isLoading && (
        <div className="flex items-center justify-center py-8">
          <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" />
        </div>
      )}
      <table className={`w-full ${isLoading ? "opacity-50" : ""}`}>

        <thead>
          <tr className="border-b border-border">
            <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase">
              Company
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase">
              Role
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase">
              Match Score
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase">
              Salary Est.
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase">
              Source
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase">
              Date Found
            </th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => (
            <tr
              key={job.id}
              onClick={() => onSelectJob(job.id)}
              className="border-b border-border last:border-0 hover:bg-surface-secondary transition-colors cursor-pointer"
            >
              <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-surface-secondary flex items-center justify-center">
                    <svg
                      className="w-4 h-4 text-text-muted"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <rect x="2" y="7" width="20" height="14" rx="2" />
                      <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
                    </svg>
                  </div>
                  <span className="text-sm font-medium text-text-primary">
                    {job.company}
                  </span>
                </div>
              </td>
              <td className="px-6 py-4">
                <span className="text-sm text-text-primary">{job.title}</span>
              </td>
              <td className="px-6 py-4">
                {job.match_score !== null ? (
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-1 bg-border-light rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${getScoreColor(job.match_score)}`}
                        style={{ width: `${job.match_score}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium text-text-primary">
                      {job.match_score}%
                    </span>
                  </div>
                ) : (
                  <span className="text-sm text-text-muted">—</span>
                )}
              </td>
              <td className="px-6 py-4">
                <span className="text-sm text-text-secondary whitespace-nowrap">
                  {job.salary || "—"}
                </span>
              </td>
              <td className="px-6 py-4">
                <span className="inline-block px-2 py-0.5 text-xs font-medium rounded-full bg-accent-light text-accent">
                  {job.source === "search" ? "Search" : "URL"}
                </span>
              </td>
              <td className="px-6 py-4">
                <span className="text-sm text-text-secondary">
                  {formatDate(job.found_at)}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
