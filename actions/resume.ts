"use server";

import { revalidatePath } from "next/cache";
import { createInsforgeServer } from "@/lib/insforge-server";

export async function uploadResume(
  file: File,
): Promise<{ success: boolean; url?: string; error?: string }> {
  try {
    const insforge = await createInsforgeServer();

    const {
      data: { user },
    } = await insforge.auth.getCurrentUser();

    if (!user) {
      return { success: false, error: "Not authenticated" };
    }

    const filePath = `${user.id}/resume.pdf`;

    await insforge.storage.from("resumes").remove(filePath);

    const { data, error: uploadError } = await insforge.storage
      .from("resumes")
      .upload(filePath, file);

    if (uploadError || !data) {
      console.error("[actions/resume]", uploadError);
      return { success: false, error: "Failed to upload resume" };
    }

    const { error: dbError } = await insforge.database
      .from("profiles")
      .update({ resume_pdf_url: data.url })
      .eq("id", user.id);

    if (dbError) {
      console.error("[actions/resume]", dbError);
      return { success: false, error: "Failed to save resume URL" };
    }

    revalidatePath("/profile");
    return { success: true, url: data.url };
  } catch (error) {
    console.error("[actions/resume]", error);
    return { success: false, error: "Failed to upload resume" };
  }
}
