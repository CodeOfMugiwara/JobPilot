"use client";

import Link from "next/link";
import posthog from "posthog-js";

export function BottomCTA() {
  return (
    <section className="relative overflow-hidden py-24">
      <div className="absolute inset-0 bg-gradient-to-br from-accent via-accent-dark to-accent" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(255,255,255,0.15)_0%,_transparent_70%)]" />

      <div className="relative mx-auto max-w-[1440px] px-6 text-center">
        <h2 className="mx-auto max-w-2xl text-3xl font-bold leading-tight text-white">
          Your next job search can feel a
          <br />
          lot less overwhelming
        </h2>

        <p className="mx-auto mt-4 max-w-lg text-base text-white/80">
          Set up your profile, upload your resume, and start finding matches in
          minutes.
        </p>

        <div className="mt-8 flex items-center justify-center gap-4">
          <Link
            href="/login"
            onClick={() => posthog.capture("bottom_cta_clicked", { button: "get_started" })}
            className="inline-flex items-center gap-2 rounded-md bg-white px-6 py-3 text-sm font-medium text-accent transition-colors hover:bg-white/90"
          >
            Get Started
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>
          <Link
            href="/find-jobs"
            onClick={() => posthog.capture("bottom_cta_clicked", { button: "find_first_match" })}
            className="inline-flex items-center rounded-md border border-white/30 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-white/10"
          >
            Find Your First Match
          </Link>
        </div>
      </div>
    </section>
  );
}
