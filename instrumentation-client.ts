import posthog from "posthog-js";

const posthogKey = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;

if (posthogKey && typeof window !== "undefined") {
  posthog.init(posthogKey, {
    api_host: "/ingest",
    ui_host: "https://us.posthog.com",
    defaults: "2026-01-30",
    capture_exceptions: false,
    loaded: function (ph) {
      if (process.env.NODE_ENV === "development") ph.debug();
    },
  });
}
