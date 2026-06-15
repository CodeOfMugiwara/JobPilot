"use client";

import { useState } from "react";

type SearchControlsProps = {
  onSearch: (jobTitle: string, location: string) => void;
  isSearching: boolean;
  searchMessage: string | null;
};

export function SearchControls({
  onSearch,
  isSearching,
  searchMessage,
}: SearchControlsProps) {
  const [jobTitle, setJobTitle] = useState("");
  const [location, setLocation] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (jobTitle.trim()) {
      onSearch(jobTitle.trim(), location.trim());
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-surface rounded-2xl border border-border p-6 shadow-sm">
      <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-4">
        <div>
          <label className="block text-xs font-medium text-text-secondary uppercase mb-1">
            Job Title
          </label>
          <div className="relative">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
            <input
              type="text"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              placeholder="Frontend Engineer"
              className="w-full pl-10 pr-3 py-2 bg-surface border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:ring-1 focus:ring-accent focus:border-accent"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-text-secondary uppercase mb-1">
            Location
          </label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Remote, New York..."
            className="w-full px-3 py-2 bg-surface border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:ring-1 focus:ring-accent focus:border-accent"
          />
        </div>

        <div className="flex items-end">
          <button
            type="submit"
            disabled={isSearching || !jobTitle.trim()}
            className="flex items-center gap-2 px-6 py-2 bg-accent text-accent-foreground text-sm font-medium rounded-lg hover:bg-accent-dark transition-colors disabled:opacity-50 whitespace-nowrap"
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
            {isSearching ? "Searching..." : "Find Jobs"}
          </button>
        </div>
      </div>

      {searchMessage && (
        <div className="mt-4 flex items-center gap-2 bg-success-lightest border border-success-light rounded-xl p-4 text-sm text-success-foreground">
          <span className="text-base">✨</span>
          {searchMessage}
        </div>
      )}
    </form>
  );
}
