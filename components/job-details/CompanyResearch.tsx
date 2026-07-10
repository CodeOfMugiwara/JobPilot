"use client";

import { useState } from "react";
import type { Job, CompanyResearch as CompanyResearchType } from "@/types";
import {
  ResearchProgress,
  type ResearchStep,
} from "./ResearchProgress";

type CompanyResearchProps = {
  job: Job;
};

export function CompanyResearch({ job }: CompanyResearchProps) {
  const [isResearching, setIsResearching] = useState(false);
  const [research, setResearch] = useState<CompanyResearchType | null>(
    job.company_research,
  );
  const [progress, setProgress] = useState({
    step: "derive_url" as ResearchStep | string,
    message: "",
    detail: "",
  });
  const [error, setError] = useState<string | null>(null);

  const handleResearch = async () => {
    setIsResearching(true);
    setError(null);
    setProgress({ step: "derive_url", message: "Starting research...", detail: "" });

    try {
      const res = await fetch("/api/agent/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId: job.id }),
      });

      const reader = res.body?.getReader();
      if (!reader) return;

      const decoder = new TextDecoder();
      let buffer = "";
      let currentEventType = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("event: ")) {
            currentEventType = line.slice(7).trim();
          } else if (line.startsWith("data: ")) {
            const rawData = line.slice(6);
            try {
              const data = JSON.parse(rawData);

              if (currentEventType === "progress") {
                setProgress({
                  step: data.step || progress.step,
                  message: data.message || "",
                  detail: data.detail || "",
                });
              } else if (currentEventType === "done") {
                if (data.success && data.data) {
                  setResearch(data.data);
                }
              } else if (currentEventType === "error") {
                setError(data.error || "Research failed");
              }
            } catch {
              // Skip malformed data
            }
            currentEventType = "";
          }
        }
      }
    } catch (err) {
      console.error("[company-research]", err);
      setError("Failed to connect to research service");
    } finally {
      setIsResearching(false);
    }
  };

  return (
    <div className="bg-surface rounded-2xl border border-border p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-surface-secondary flex items-center justify-center">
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
          <h2 className="text-base font-semibold text-text-primary">
            Company Research
          </h2>
        </div>

        {!research && !isResearching && (
          <button
            onClick={handleResearch}
            className="flex items-center gap-2 px-4 py-2 bg-accent text-accent-foreground text-sm font-medium rounded-lg hover:bg-accent-dark transition-colors"
          >
            <svg
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
            Research Company
          </button>
        )}
      </div>

      {/* Empty state */}
      {!research && !isResearching && !error && (
        <div className="py-12 text-center">
          <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-surface-secondary flex items-center justify-center">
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
          <p className="text-sm font-medium text-text-primary mb-1">
            No research yet
          </p>
          <p className="text-sm text-text-muted max-w-sm mx-auto">
            Click &ldquo;Research Company&rdquo; to let the AI browse{" "}
            {job.company}&apos;s public pages and build a dossier.
          </p>
        </div>
      )}

      {/* Progress card */}
      {isResearching && (
        <ResearchProgress
          currentStep={progress.step}
          message={progress.message}
          detail={progress.detail}
        />
      )}

      {/* Error state */}
      {error && !isResearching && (
        <div className="py-8 text-center">
          <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-error/10 flex items-center justify-center">
            <svg
              className="w-5 h-5 text-error"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="15" y1="9" x2="9" y2="15" />
              <line x1="9" y1="9" x2="15" y2="15" />
            </svg>
          </div>
          <p className="text-sm font-medium text-text-primary mb-1">
            Research failed
          </p>
          <p className="text-sm text-text-muted mb-4">{error}</p>
          <button
            onClick={handleResearch}
            className="text-sm font-medium text-accent hover:text-accent-dark transition-colors"
          >
            Try again
          </button>
        </div>
      )}

      {/* Results */}
      {research && (
        <div className="space-y-7">
          {research.companyOverview && (
            <div>
              <h3 className="text-sm font-semibold text-text-primary mb-3">
                Company Overview
              </h3>
              <p className="text-sm leading-relaxed text-text-secondary">
                {research.companyOverview}
              </p>
            </div>
          )}

          {research.techStack && research.techStack.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-text-primary mb-3">
                Tech Stack
              </h3>
              <div className="flex flex-wrap gap-2">
                {research.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="inline-block px-3 py-1.5 text-xs font-medium rounded-full bg-accent-light text-accent"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}

          {research.culture && research.culture.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-text-primary mb-3">
                Culture
              </h3>
              <ul className="space-y-2.5">
                {research.culture.map((item) => (
                  <li
                    key={item}
                    className="text-sm text-text-secondary flex items-start gap-3"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-accent mt-2 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {research.whyThisRole && (
            <div>
              <h3 className="text-sm font-semibold text-text-primary mb-3">
                Why This Role
              </h3>
              <p className="text-sm leading-relaxed text-text-secondary">
                {research.whyThisRole}
              </p>
            </div>
          )}

          {research.yourEdge && research.yourEdge.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-text-primary mb-3">
                Your Edge
              </h3>
              <ul className="space-y-2.5">
                {research.yourEdge.map((item) => (
                  <li
                    key={item}
                    className="text-sm text-text-secondary flex items-start gap-3"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-success mt-2 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {research.gapsToAddress && research.gapsToAddress.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-text-primary mb-3">
                Gaps to Address
              </h3>
              <ul className="space-y-2.5">
                {research.gapsToAddress.map((item) => (
                  <li
                    key={item}
                    className="text-sm text-text-secondary flex items-start gap-3"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-warning mt-2 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {research.smartQuestions && research.smartQuestions.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-text-primary mb-3">
                Smart Questions
              </h3>
              <ul className="space-y-2.5">
                {research.smartQuestions.map((item) => (
                  <li
                    key={item}
                    className="text-sm text-text-secondary flex items-start gap-3"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-info mt-2 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {research.interviewPrep && research.interviewPrep.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-text-primary mb-3">
                Interview Prep
              </h3>
              <ul className="space-y-2.5">
                {research.interviewPrep.map((item) => (
                  <li
                    key={item}
                    className="text-sm text-text-secondary flex items-start gap-3"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-accent mt-2 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {research.sources && research.sources.length > 0 && (
            <div className="pt-4 border-t border-border">
              <p className="text-xs text-text-muted">
                Sources: {research.sources.join(", ")}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
