"use server";

import { revalidatePath } from "next/cache";
import { createInsforgeServer } from "@/lib/insforge-server";
import { getPostHogClient } from "@/lib/posthog-server";
import type { Profile } from "@/types";

const REQUIRED_FIELDS = [
  "full_name",
  "email",
  "phone",
  "location",
  "current_title",
  "experience_level",
  "years_experience",
  "skills",
  "work_authorization",
] as const;

function isProfileComplete(profile: Partial<Profile>): boolean {
  for (const field of REQUIRED_FIELDS) {
    const value = profile[field];
    if (
      value === null ||
      value === undefined ||
      value === "" ||
      (Array.isArray(value) && value.length === 0)
    ) {
      return false;
    }
  }

  if (
    !profile.education?.degree ||
    !profile.education?.field ||
    !profile.education?.institution
  ) {
    return false;
  }

  return true;
}

export async function saveProfile(
  profile: Partial<Profile>,
): Promise<{ success: boolean; error?: string }> {
  try {
    const insforge = await createInsforgeServer();

    const { data: authData, error: authError } =
      await insforge.auth.getCurrentUser();

    if (authError || !authData?.user) {
      console.error("[actions/profile] auth error:", authError ?? "no user");
      return {
        success: false,
        error: "Not authenticated — please sign in again",
      };
    }

    const user = authData.user;

    const is_complete = isProfileComplete(profile);

    const { data: existing } = await insforge.database
      .from("profiles")
      .select("id")
      .eq("id", user.id)
      .maybeSingle();

    let dbError;

    if (existing) {
      const { error } = await insforge.database
        .from("profiles")
        .update({ ...profile, is_complete })
        .eq("id", user.id);
      dbError = error;
    } else {
      const { error } = await insforge.database
        .from("profiles")
        .insert({ ...profile, id: user.id, is_complete });
      dbError = error;
    }

    if (dbError) {
      console.error("[actions/profile] db error:", dbError);
      return { success: false, error: `Failed to save profile: ${dbError.message}` };
    }

    try {
      const posthog = getPostHogClient();
      posthog.capture({
        distinctId: user.id,
        event: "profile_saved",
        properties: { is_complete, completion_percentage: is_complete ? 100 : undefined },
      });
      if (is_complete && !existing) {
        posthog.capture({
          distinctId: user.id,
          event: "profile_completed",
        });
      }
      await posthog.shutdown();
    } catch {
      // PostHog is non-critical — don't let it break the save
    }

    revalidatePath("/profile");
    return { success: true };
  } catch (error) {
    console.error("[actions/profile]", error);
    return { success: false, error: "Failed to save profile" };
  }
}
