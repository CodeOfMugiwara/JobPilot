"use client";

import { useEffect } from "react";
import { getPostHogClient } from "@/lib/posthog-client";

export function PostHogProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    getPostHogClient();
  }, []);

  return <>{children}</>;
}
