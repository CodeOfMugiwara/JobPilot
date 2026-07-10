"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import { insforge } from "@/lib/insforge-client";
import { setAccessTokenCookie } from "@/lib/auth-cookie";
import posthog from "posthog-js";
import { Navbar } from "@/components/layout/Navbar";
import { JobHeader } from "@/components/job-details/JobHeader";
import { JobInfoCards } from "@/components/job-details/JobInfoCards";
import { AIMatchReasoning } from "@/components/job-details/AIMatchReasoning";
import { SkillsComparison } from "@/components/job-details/SkillsComparison";
import { JobDescription } from "@/components/job-details/JobDescription";
import { CompanyResearch } from "@/components/job-details/CompanyResearch";
import type { Job } from "@/types";

export default function JobDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const jobId = params.id as string;

  const [job, setJob] = useState<Job | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchJob = useCallback(async (): Promise<Job | null> => {
    try {
      const {
        data: { user },
      } = await insforge.auth.getCurrentUser();

      if (!user) {
        router.push("/login");
        return null;
      }

      const headers = insforge.getHttpClient().getHeaders();
      const authHeader = headers["Authorization"];
      if (authHeader) {
        setAccessTokenCookie(authHeader.replace("Bearer ", ""));
      }

      const { data, error } = await insforge.database
        .from("jobs")
        .select("*")
        .eq("id", jobId)
        .eq("user_id", user.id)
        .single();

      if (error || !data) {
        router.push("/find-jobs");
        return null;
      }

      return data;
    } catch (error) {
      console.error("[job-details/fetch]", error);
      router.push("/find-jobs");
      return null;
    }
  }, [jobId, router]);

  useEffect(() => {
    let cancelled = false;
    fetchJob().then((data) => {
      if (!cancelled) {
        setJob(data);
        setIsLoading(false);
      }
    });
    return () => { cancelled = true; };
  }, [fetchJob]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (!job) return null;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <div className="flex-1 max-w-[900px] mx-auto w-full px-8 py-8 space-y-6">
        <button
          onClick={() => router.push("/find-jobs")}
          className="flex items-center gap-1.5 text-sm font-medium text-text-secondary hover:text-text-primary transition-colors"
        >
          <svg
            className="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Back to Jobs
        </button>

        <JobHeader job={job} />
        <JobInfoCards job={job} />
        <AIMatchReasoning job={job} />
        <SkillsComparison job={job} />
        <JobDescription job={job} />
        <CompanyResearch job={job} />

        {job.external_apply_url && (
          <a
            href={job.external_apply_url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              posthog.capture("job_applied", {
                job_id: job.id,
                job_title: job.title,
                company: job.company,
                match_score: job.match_score,
              })
            }
            className="block w-full py-3 bg-accent text-accent-foreground text-sm font-medium rounded-lg hover:bg-accent-dark transition-colors text-center"
          >
            Apply Now at {job.company}
          </a>
        )}
      </div>
    </div>
  );
}
