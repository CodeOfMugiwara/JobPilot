import { NextRequest } from "next/server";
import { createInsforgeServer } from "@/lib/insforge-server";
import { createBrowserbaseClient } from "@/lib/browserbase";
import { Stagehand } from "@browserbasehq/stagehand";
import { deriveHomepageUrl, researchCompany } from "@/agent/research";
import type { ResearchProgress } from "@/agent/research";
import { getPostHogClient, shutdownPostHog } from "@/lib/posthog-server";

export async function POST(req: NextRequest) {
  let stagehand: Stagehand | null = null;

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      function sendEvent(event: string, data: unknown) {
        controller.enqueue(
          encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`),
        );
      }

      function sendProgress(progress: ResearchProgress) {
        sendEvent("progress", progress);
      }

      try {
        const { jobId } = await req.json();

        if (!jobId || typeof jobId !== "string") {
          sendEvent("error", { error: "Job ID is required" });
          controller.close();
          return;
        }

        // --- Auth ---
        const insforge = await createInsforgeServer();

        const {
          data: { user },
        } = await insforge.auth.getCurrentUser();

        if (!user) {
          sendEvent("error", { error: "Not authenticated" });
          controller.close();
          return;
        }

        // --- Load job ---
        sendProgress({ step: "browse_homepage", message: "Loading job details..." });
        const { data: job, error: jobError } = await insforge.database
          .from("jobs")
          .select("*")
          .eq("id", jobId)
          .eq("user_id", user.id)
          .single();

        if (jobError || !job) {
          sendEvent("error", { error: "Job not found" });
          controller.close();
          return;
        }

        // --- Load profile ---
        const { data: profile, error: profileError } = await insforge.database
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .single();

        if (profileError || !profile) {
          sendEvent("error", { error: "Could not load profile" });
          controller.close();
          return;
        }

        // --- Derive homepage URL ---
        sendProgress({ step: "browse_homepage", message: "Finding company homepage..." });
        const homepageUrl = await deriveHomepageUrl(job.source_url, job.company);

        // --- Browserbase session ---
        sendProgress({ step: "browse_homepage", message: "Launching browser session..." });
        const bb = createBrowserbaseClient();
        const session = await bb.sessions.create({
          projectId: process.env.BROWSERBASE_PROJECT_ID!,
          timeout: 120,
        });

        stagehand = new Stagehand({
          env: "BROWSERBASE",
          apiKey: process.env.BROWSERBASE_API_KEY!,
          projectId: process.env.BROWSERBASE_PROJECT_ID!,
          browserbaseSessionID: session.id,
          model: {
            modelName: "gpt-4o-mini",
            apiKey: process.env.OPENROUTER_API_KEY!,
            baseURL: "https://openrouter.ai/api/v1",
          },
          disablePino: true,
        });

        await stagehand.init();

        // --- Run research with progress callbacks ---
        const result = await researchCompany(
          stagehand,
          homepageUrl,
          {
            title: job.title,
            company: job.company,
            about_role: job.about_role,
            matched_skills: job.matched_skills || [],
            missing_skills: job.missing_skills || [],
          },
          profile,
          sendProgress,
        );

        // --- Save dossier to DB ---
        sendProgress({ step: "save", message: "Saving research to your profile..." } as ResearchProgress);
        if (result.success && result.data) {
          const { error: updateError } = await insforge.database
            .from("jobs")
            .update({ company_research: result.data })
            .eq("id", jobId)
            .eq("user_id", user.id);

          if (updateError) {
            console.error(
              "[api/agent/research] failed to save dossier:",
              updateError,
            );
          }
        }

        // --- PostHog event ---
        const posthog = getPostHogClient();
        posthog.capture({
          distinctId: user.id,
          event: "company_researched",
          properties: { jobId, company: job.company },
        });
        await shutdownPostHog();

        sendEvent("done", { success: true, data: result.data });
      } catch (error) {
        console.error("[api/agent/research]", error);
        sendEvent("error", {
          error: error instanceof Error ? error.message : "Failed to research company",
        });
      } finally {
        if (stagehand) {
          await stagehand.close();
        }
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
