"use client";

import { insforge } from "@/lib/insforge-client";
import { getPostHogClient } from "@/lib/posthog-client";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";

export default function DashboardPage() {
  const router = useRouter();

  const handleSignOut = async () => {
    const posthog = getPostHogClient();
    posthog.capture("signed_out", { source_page: "dashboard" });
    posthog.reset();
    await insforge.auth.signOut();
    router.push("/login");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <div className="flex-1 max-w-[1440px] mx-auto w-full px-8 py-8">
        <div className="bg-surface rounded-2xl border border-border p-6 shadow-sm max-w-md">
          <h1 className="text-lg font-semibold text-text-primary mb-2">Dashboard</h1>
          <p className="text-sm text-text-secondary mb-4">
            Dashboard setup is next after the foundation auth flow is complete.
          </p>
          <button
            onClick={handleSignOut}
            className="px-4 py-2 border border-border text-text-primary text-sm font-medium rounded-lg hover:bg-surface-secondary transition-colors"
          >
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}
