import type { Job } from "@/types";

type AIMatchReasoningProps = {
  job: Job;
};

export function AIMatchReasoning({ job }: AIMatchReasoningProps) {
  if (!job.match_reason) return null;

  return (
    <div className="bg-surface rounded-2xl border border-border p-6 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-lg bg-accent-muted flex items-center justify-center">
          <svg
            className="w-4 h-4 text-accent"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M12 2L2 7l10 5 10-5-10-5z" />
            <path d="M2 17l10 5 10-5" />
            <path d="M2 12l10 5 10-5" />
          </svg>
        </div>
        <h2 className="text-sm font-semibold text-text-primary uppercase tracking-wide">
          AI Match Reasoning
        </h2>
      </div>
      <p className="text-sm leading-relaxed text-text-secondary">
        {job.match_reason}
      </p>
    </div>
  );
}
