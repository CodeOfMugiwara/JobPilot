import type { Job } from "@/types";

type JobHeaderProps = {
  job: Job;
};

function getScoreColor(score: number): string {
  if (score >= 80) return "text-success bg-success-lightest";
  if (score >= 60) return "text-info bg-info-light";
  return "text-warning bg-warning-muted";
}

export function JobHeader({ job }: JobHeaderProps) {
  return (
    <div className="bg-surface rounded-2xl border border-border p-6 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-surface-secondary flex items-center justify-center shrink-0">
            <svg
              className="w-5 h-5 text-text-muted"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <rect x="2" y="7" width="20" height="14" rx="2" />
              <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-semibold text-text-primary">
              {job.title}
            </h1>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-sm text-text-secondary">{job.company}</span>
              <span className="text-text-muted">·</span>
              {job.match_score !== null && (
                <span
                  className={`inline-block px-2 py-0.5 text-xs font-medium rounded-full ${getScoreColor(job.match_score)}`}
                >
                  {job.match_score}% Match Score
                </span>
              )}
            </div>
          </div>
        </div>

        {job.external_apply_url && (
          <a
            href={job.external_apply_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 border border-border text-text-primary text-sm font-medium rounded-lg hover:bg-surface-secondary transition-colors whitespace-nowrap shrink-0"
          >
            <svg
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
              <polyline points="15 3 21 3 21 9" />
              <line x1="10" y1="14" x2="21" y2="3" />
            </svg>
            View Job Post
          </a>
        )}
      </div>
    </div>
  );
}
