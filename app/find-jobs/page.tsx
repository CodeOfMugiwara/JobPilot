"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { insforge } from "@/lib/insforge-client";
import { setAccessTokenCookie } from "@/lib/auth-cookie";
import posthog from "posthog-js";
import { Navbar } from "@/components/layout/Navbar";
import { SearchControls } from "@/components/find-jobs/SearchControls";
import { JobFilters } from "@/components/find-jobs/JobFilters";
import { JobsTable } from "@/components/find-jobs/JobsTable";
import { JobsPagination } from "@/components/find-jobs/JobsPagination";
import { MatchInsights } from "@/components/find-jobs/MatchInsights";
import type { Job } from "@/types";

const RESULTS_PER_PAGE = 20;

type FetchResult = {
  jobs: Job[];
  total: number;
  totalPages: number;
};

export default function FindJobsPage() {
  const router = useRouter();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const [searchMessage, setSearchMessage] = useState<string | null>(null);
  const [filterText, setFilterText] = useState("");
  const [matchFilter, setMatchFilter] = useState("all");
  const [sortField, setSortField] = useState("found_at");
  const [sortOrder, setSortOrder] = useState("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const fetchIdRef = useRef(0);

  const fetchJobs = useCallback(
    async (page: number, search: string, match: string, sort: string, order: string): Promise<FetchResult> => {
      const fetchId = ++fetchIdRef.current;

      try {
        const {
          data: { user },
        } = await insforge.auth.getCurrentUser();

        if (!user) {
          router.push("/login");
          return { jobs: [], total: 0, totalPages: 0 };
        }

        const headers = insforge.getHttpClient().getHeaders();
        const authHeader = headers["Authorization"];
        if (authHeader) {
          setAccessTokenCookie(authHeader.replace("Bearer ", ""));
        }

        const params = new URLSearchParams({
          page: String(page),
          limit: String(RESULTS_PER_PAGE),
          match,
          sort,
          order,
        });
        if (search) params.set("search", search);

        const res = await fetch(`/api/jobs?${params.toString()}`);
        const result = await res.json();

        if (fetchId !== fetchIdRef.current) {
          return { jobs: [], total: 0, totalPages: 0 };
        }

        if (result.success && result.data) {
          return {
            jobs: result.data.jobs,
            total: result.data.total,
            totalPages: result.data.totalPages,
          };
        }
      } catch (error) {
        if (fetchId !== fetchIdRef.current) {
          return { jobs: [], total: 0, totalPages: 0 };
        }
        console.error("[find-jobs/fetch]", error);
      }

      return { jobs: [], total: 0, totalPages: 0 };
    },
    [router],
  );

  useEffect(() => {
    let cancelled = false;
    fetchJobs(currentPage, filterText, matchFilter, sortField, sortOrder).then((result) => {
      if (!cancelled) {
        setJobs(result.jobs);
        setTotalResults(result.total);
        setTotalPages(result.totalPages);
        setIsLoading(false);
      }
    });
    return () => { cancelled = true; };
  }, [currentPage, filterText, matchFilter, sortField, sortOrder, fetchJobs]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setCurrentPage(1);
    }, 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [filterText]);

  const handleFilterChange = (value: string) => {
    setFilterText(value);
  };

  const handleMatchFilterChange = (value: string) => {
    setMatchFilter(value);
    setCurrentPage(1);
  };

  const handleSortChange = (field: string, order: string) => {
    setSortField(field);
    setSortOrder(order);
    setCurrentPage(1);
  };

  const handleSearch = async (jobTitle: string, location: string) => {
    setIsSearching(true);
    setSearchMessage(null);

    try {
      const response = await fetch("/api/agent/find", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobTitle, location }),
      });

      const result = await response.json();

      if (result.success && result.data) {
        setSearchMessage(result.data.message);
        setCurrentPage(1);
        const updated = await fetchJobs(1, filterText, matchFilter, sortField, sortOrder);
        setJobs(updated.jobs);
        setTotalResults(updated.total);
        setTotalPages(updated.totalPages);
      } else {
        setSearchMessage(result.error || "Search failed. Please try again.");
      }
    } catch {
      setSearchMessage("Search failed. Please try again.");
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectJob = (jobId: string) => {
    const job = jobs.find((j) => j.id === jobId);
    posthog.capture("job_viewed", {
      job_id: jobId,
      job_title: job?.title,
      company: job?.company,
      match_score: job?.match_score,
    });
    router.push(`/find-jobs/${jobId}`);
  };

  const handleRecalculate = async () => {
    try {
      const response = await fetch("/api/agent/rescore", {
        method: "POST",
      });

      const result = await response.json();

      if (result.success) {
        const updated = await fetchJobs(currentPage, filterText, matchFilter, sortField, sortOrder);
        setJobs(updated.jobs);
        setTotalResults(updated.total);
        setTotalPages(updated.totalPages);
      }
    } catch {
      console.error("[find-jobs/recalculate]");
    }
  };

  if (isLoading && jobs.length === 0) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <div className="flex-1 max-w-[1200px] mx-auto w-full px-8 py-8 space-y-6">
        <SearchControls
          onSearch={handleSearch}
          isSearching={isSearching}
          searchMessage={searchMessage}
        />

        {totalResults > 0 && <MatchInsights jobs={jobs} onRecalculate={handleRecalculate} />}

        {totalResults > 0 && (
          <>
            <JobFilters
              filterText={filterText}
              onFilterTextChange={handleFilterChange}
              matchFilter={matchFilter}
              onMatchFilterChange={handleMatchFilterChange}
              sortField={sortField}
              sortOrder={sortOrder}
              onSortChange={handleSortChange}
            />

            <JobsTable
              jobs={jobs}
              onSelectJob={handleSelectJob}
              isLoading={isLoading}
            />

            <JobsPagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalResults={totalResults}
              resultsPerPage={RESULTS_PER_PAGE}
              onPageChange={setCurrentPage}
            />
          </>
        )}

        {totalResults === 0 && !isSearching && (
          <div className="bg-surface rounded-2xl border border-border p-12 shadow-sm text-center">
            <p className="text-sm text-text-muted">
              No jobs found yet. Search for a job title to get started.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
