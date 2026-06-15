"use client";

import { useState, useRef, useEffect } from "react";
import type { Job } from "@/types";

type JobDescriptionProps = {
  job: Job;
};

const COLLAPSED_MAX_HEIGHT = 120;

export function JobDescription({ job }: JobDescriptionProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isClamped, setIsClamped] = useState(false);
  const contentRef = useRef<HTMLParagraphElement>(null);

  const description = job.about_role;

  useEffect(() => {
    if (contentRef.current) {
      setIsClamped(contentRef.current.scrollHeight > COLLAPSED_MAX_HEIGHT);
    }
  }, [description]);

  if (!description) return null;

  return (
    <div className="bg-surface rounded-2xl border border-border p-6 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-lg bg-surface-secondary flex items-center justify-center">
          <svg
            className="w-4 h-4 text-text-muted"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
          </svg>
        </div>
        <h2 className="text-base font-semibold text-text-primary">
          Job Description
        </h2>
      </div>
      <p
        ref={contentRef}
        className="text-sm leading-relaxed text-text-secondary whitespace-pre-line"
        style={!isExpanded ? { maxHeight: COLLAPSED_MAX_HEIGHT, overflow: "hidden" } : undefined}
      >
        {description}
      </p>
      {isClamped && (
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="mt-3 text-sm font-medium text-accent hover:text-accent-dark transition-colors"
        >
          {isExpanded ? "Show less" : "Show more"}
        </button>
      )}
    </div>
  );
}
