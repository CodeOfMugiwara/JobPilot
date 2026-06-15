import type { Job } from "@/types";

type SkillsComparisonProps = {
  job: Job;
};

export function SkillsComparison({ job }: SkillsComparisonProps) {
  const matched = job.matched_skills || [];
  const missing = job.missing_skills || [];

  if (matched.length === 0 && missing.length === 0) return null;

  return (
    <div className="bg-surface rounded-2xl border border-border p-6 shadow-sm">
      <h2 className="text-sm font-semibold text-text-primary uppercase tracking-wide mb-4">
        Required Skills vs Your Profile
      </h2>

      {matched.length > 0 && (
        <div className="mb-4">
          <p className="text-sm text-success mb-2">You have</p>
          <div className="flex flex-wrap gap-2">
            {matched.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-full bg-success-lightest text-success-foreground"
              >
                <svg
                  className="w-3 h-3"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {missing.length > 0 && (
        <div>
          <p className="text-sm text-text-muted mb-2">Gap skills</p>
          <div className="flex flex-wrap gap-2">
            {missing.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-full bg-error/10 text-error"
              >
                <svg
                  className="w-3 h-3"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
