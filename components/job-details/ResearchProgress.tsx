"use client";

import { useEffect, useState } from "react";

export type ResearchStep =
  | "derive_url"
  | "create_session"
  | "browse_homepage"
  | "extract_homepage"
  | "browse_subpages"
  | "extract_subpage"
  | "synthesize"
  | "save";

type StepDef = {
  id: ResearchStep;
  label: string;
  icon: React.ReactNode;
};

const STEPS: StepDef[] = [
  {
    id: "derive_url",
    label: "Finding homepage",
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" />
        <path d="M2 12h20" />
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      </svg>
    ),
  },
  {
    id: "create_session",
    label: "Launching browser",
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="2" y="3" width="20" height="14" rx="2" />
        <path d="M8 21h8" />
        <path d="M12 17v4" />
      </svg>
    ),
  },
  {
    id: "browse_homepage",
    label: "Browsing homepage",
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.35-4.35" />
      </svg>
    ),
  },
  {
    id: "extract_homepage",
    label: "Extracting information",
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
      </svg>
    ),
  },
  {
    id: "browse_subpages",
    label: "Visiting company pages",
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
        <polyline points="15 3 21 3 21 9" />
        <line x1="10" y1="14" x2="21" y2="3" />
      </svg>
    ),
  },
  {
    id: "extract_subpage",
    label: "Reading page content",
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      </svg>
    ),
  },
  {
    id: "synthesize",
    label: "Generating dossier",
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 2L2 7l10 5 10-5-10-5z" />
        <path d="M2 17l10 5 10-5" />
        <path d="M2 12l10 5 10-5" />
      </svg>
    ),
  },
  {
    id: "save",
    label: "Saving results",
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
        <polyline points="17 21 17 13 7 13 7 21" />
        <polyline points="7 3 7 8 15 8" />
      </svg>
    ),
  },
];

type ResearchProgressProps = {
  currentStep: string;
  message: string;
  detail?: string;
};

export function ResearchProgress({
  currentStep,
  message,
}: ResearchProgressProps) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const interval = setInterval(() => {
      setElapsed(Math.floor((Date.now() - start) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Find current step index
  const currentIdx = STEPS.findIndex((s) => s.id === currentStep);
  // If step not in our list (e.g. "auth", "load_job", "load_profile"), treat as pre-step
  const activeIdx = currentIdx >= 0 ? currentIdx : -1;

  const formatTime = (seconds: number) => {
    if (seconds < 60) return `${seconds}s`;
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}m ${s}s`;
  };

  return (
    <div className="py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center">
              <svg
                className="w-5 h-5 text-accent-foreground animate-pulse"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-accent rounded-full animate-ping" />
          </div>
          <div>
            <p className="text-sm font-semibold text-text-primary">
              Researching company...
            </p>
            <p className="text-xs text-text-muted">
              This usually takes 30–60 seconds
            </p>
          </div>
        </div>
        <span className="text-xs font-mono text-text-muted tabular-nums">
          {formatTime(elapsed)}
        </span>
      </div>

      {/* Steps */}
      <div className="space-y-1">
        {STEPS.map((step, idx) => {
          const isCompleted = idx < activeIdx;
          const isActive = idx === activeIdx;

          return (
            <div
              key={step.id}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors duration-300 ${
                isActive
                  ? "bg-accent-muted"
                  : isCompleted
                    ? "bg-surface-secondary"
                    : ""
              }`}
            >
              {/* Step indicator */}
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${
                  isCompleted
                    ? "bg-success text-white"
                    : isActive
                      ? "bg-accent text-accent-foreground"
                      : "bg-surface-secondary text-text-muted border border-border"
                }`}
              >
                {isCompleted ? (
                  <svg
                    className="w-3.5 h-3.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : isActive ? (
                  <div className="w-3.5 h-3.5 border-2 border-accent-foreground border-t-transparent rounded-full animate-spin" />
                ) : (
                  <span className="text-xs font-medium">{idx + 1}</span>
                )}
              </div>

              {/* Step content */}
              <div className="flex-1 min-w-0">
                <p
                  className={`text-sm font-medium ${
                    isCompleted
                      ? "text-text-secondary"
                      : isActive
                        ? "text-text-primary"
                        : "text-text-muted"
                  }`}
                >
                  {step.label}
                </p>
                {isActive && message && (
                  <p className="text-xs text-accent mt-0.5 animate-pulse">
                    {message}
                  </p>
                )}
              </div>

              {/* Status icon */}
              <div className="shrink-0">
                {isCompleted && (
                  <svg
                    className="w-4 h-4 text-success"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                )}
                {isActive && (
                  <div className="text-accent">{step.icon}</div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer hint */}
      <p className="text-xs text-text-muted mt-4 text-center">
        Browsing public pages, extracting insights, and building your dossier
      </p>
    </div>
  );
}
