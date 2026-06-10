import posthog from "posthog-js";

let initialized = false;

export function getPostHogClient() {
  if (typeof window === "undefined") {
    return posthog;
  }

  if (!initialized && process.env.NEXT_PUBLIC_POSTHOG_KEY) {
    posthog.init(process.env.NEXT_PUBLIC_POSTHOG_KEY, {
      api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com",
      person_profiles: "identified_only",
      capture_pageview: false,
      capture_pageleave: true,
    });
    initialized = true;
  }

  return posthog;
}
