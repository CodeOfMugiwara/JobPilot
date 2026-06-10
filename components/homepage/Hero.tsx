"use client";

import Link from "next/link";
import Image from "next/image";
import posthog from "posthog-js";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-accent-muted via-background to-background" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--color-accent-light)_0%,_transparent_60%)]" />

      <div className="relative mx-auto max-w-[1440px] px-6 pt-20 pb-16 text-center">
        <h1 className="mx-auto max-w-3xl text-[52px] leading-[1.1] font-bold tracking-tight text-text-primary">
          Job hunting is hard.
          <br />
          Your tools shouldn&apos;t be.
        </h1>

        <p className="mx-auto mt-6 max-w-xl text-lg text-text-secondary">
          Stop applying blind. JobPilot finds the jobs, researches the
          companies, and gives you everything you need to stand out.
        </p>

        <div className="mt-8 flex items-center justify-center gap-4">
          <Link
            href="/login"
            onClick={() => posthog.capture("hero_cta_clicked")}
            className="inline-flex items-center gap-2 rounded-md bg-accent px-6 py-3 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent-dark"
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
            onClick={() => posthog.capture("hero_secondary_cta_clicked")}
            className="inline-flex items-center rounded-md border border-border bg-surface px-6 py-3 text-sm font-medium text-text-primary transition-colors hover:bg-surface-secondary"
          >
            Find Your First Match
          </Link>
        </div>

        <div className="mx-auto mt-16 max-w-4xl">
          <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-lg">
            <Image
              src="/public/images/dashboard-demo.png"
              alt="JobPilot Dashboard Preview"
              width={1200}
              height={800}
              className="h-auto w-full"
              priority
            />
          </div>
        </div>
      </div>
    </section>
  );
}
