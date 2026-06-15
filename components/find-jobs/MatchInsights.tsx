"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Job } from "@/types";

type MatchInsightsProps = {
  jobs: Job[];
  onRecalculate: () => Promise<void>;
};

function getAverageScore(jobs: Job[]): number {
  const scores = jobs.map((j) => j.match_score ?? 0).filter((s) => s > 0);
  if (scores.length === 0) return 0;
  return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
}

function getTopMissingSkills(jobs: Job[], limit: number = 5): string[] {
  const skillCount = new Map<string, number>();

  for (const job of jobs) {
    for (const skill of job.missing_skills || []) {
      const normalized = skill.trim().toLowerCase();
      if (normalized) {
        skillCount.set(normalized, (skillCount.get(normalized) || 0) + 1);
      }
    }
  }

  return Array.from(skillCount.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([skill]) => skill.charAt(0).toUpperCase() + skill.slice(1));
}

function getScoreColor(score: number): string {
  if (score >= 80) return "text-success";
  if (score >= 60) return "text-info";
  return "text-warning";
}

export function MatchInsights({ jobs, onRecalculate }: MatchInsightsProps) {
  const router = useRouter();
  const [isRecalculating, setIsRecalculating] = useState(false);

  if (jobs.length === 0) return null;

  const avgScore = getAverageScore(jobs);
  const missingSkills = getTopMissingSkills(jobs);

  const handleRecalculate = async () => {
    setIsRecalculating(true);
    try {
      await onRecalculate();
    } finally {
      setIsRecalculating(false);
    }
  };

  return (
    <div className="bg-surface rounded-2xl border border-border p-6 shadow-sm">
      <div className="flex items-start justify-between gap-6">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-lg bg-accent-muted flex items-center justify-center">
              <svg
                className="w-4 h-4 text-accent"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M12 20V10" />
                <path d="M18 20V4" />
                <path d="M6 20v-4" />
              </svg>
            </div>
            <h3 className="text-sm font-semibold text-text-primary">
              Match Insights
            </h3>
          </div>

          <p className="text-sm text-text-secondary mb-3">
            Your average match score is{" "}
            <span className={`font-semibold ${getScoreColor(avgScore)}`}>
              {avgScore}%
            </span>
            {avgScore < 70 && missingSkills.length > 0 && (
              <> — your profile needs more relevant skills to match these roles.</>
            )}
            {avgScore >= 70 && avgScore < 85 && missingSkills.length > 0 && (
              <> — close! Adding these skills can push your score higher.</>
            )}
            {avgScore >= 85 && (
              <> — great job! Keep your profile updated for the best results.</>
            )}
          </p>

          {missingSkills.length > 0 && avgScore < 85 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {missingSkills.map((skill) => (
                <span
                  key={skill}
                  className="inline-block px-2.5 py-1 text-xs font-medium rounded-full bg-warning-muted text-warning"
                >
                  + {skill}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <button
            onClick={() => router.push("/profile")}
            className="flex items-center gap-2 px-4 py-2 bg-accent text-accent-foreground text-sm font-medium rounded-lg hover:bg-accent-dark transition-colors whitespace-nowrap"
          >
            <svg
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M12 20V10" />
              <path d="M18 20V4" />
              <path d="M6 20v-4" />
            </svg>
            Add Skills to Profile
          </button>

          <button
            onClick={handleRecalculate}
            disabled={isRecalculating}
            className="flex items-center justify-center gap-2 px-4 py-2 border border-border text-text-primary text-sm font-medium rounded-lg hover:bg-surface-secondary transition-colors disabled:opacity-50 whitespace-nowrap"
          >
            {isRecalculating ? (
              <>
                <div className="w-4 h-4 border-2 border-text-primary border-t-transparent rounded-full animate-spin" />
                Recalculating...
              </>
            ) : (
              <>
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                  <path d="M3 3v5h5" />
                  <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
                  <path d="M16 16h5v5" />
                </svg>
                Recalculate Scores
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
