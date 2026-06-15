"use client";

import { insforge } from "@/lib/insforge-client";
import { setAccessTokenCookie } from "@/lib/auth-cookie";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import posthog from "posthog-js";

function CallbackHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleCallback = async () => {
      const insforgeError = searchParams.get("insforge_error");
      const authStatus = searchParams.get("insforge_status");

      if (insforgeError) {
        posthog.capture("login_failed", { reason: insforgeError });
        setError(insforgeError);
        return;
      }

      if (authStatus === "error") {
        posthog.capture("login_failed", { reason: "oauth_error" });
        setError("Authentication failed. Please try again.");
        return;
      }

      let attempts = 0;
      const maxAttempts = 10;

      while (attempts < maxAttempts) {
        try {
          const { data } = await insforge.auth.getCurrentUser();
          if (data?.user) {
            const headers = insforge.getHttpClient().getHeaders();
            const authHeader = headers["Authorization"];
            if (authHeader) {
              setAccessTokenCookie(authHeader.replace("Bearer ", ""));
            }
            posthog.identify(data.user.id, {
              email: data.user.email,
            });
            posthog.capture("login_completed");
            await new Promise((resolve) => setTimeout(resolve, 500));
            router.push("/dashboard");
            return;
          }
        } catch {
          // Retry
        }
        attempts++;
        if (attempts < maxAttempts) {
          await new Promise((resolve) => setTimeout(resolve, 1000));
        }
      }

      posthog.capture("login_failed", { reason: "timeout" });
      setError("Authentication timed out. Please try again.");
    };

    handleCallback();
  }, [router, searchParams]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-full max-w-md p-8 bg-surface rounded-2xl border border-border shadow-sm text-center">
          <h2 className="text-lg font-semibold text-text-primary mb-2">Authentication Failed</h2>
          <p className="text-sm text-text-secondary mb-6">{error}</p>
          <button onClick={() => router.push("/login")} className="px-4 py-2 bg-accent text-accent-foreground text-sm font-medium rounded-lg hover:bg-accent-dark transition-colors">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-text-secondary">Completing sign in...</p>
      </div>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-background"><div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-4" /></div>}>
      <CallbackHandler />
    </Suspense>
  );
}
