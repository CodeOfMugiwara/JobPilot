<wizard-report>
# PostHog post-wizard report

The wizard has completed a deep integration of PostHog analytics into JobPilot. The core infrastructure (client-side SDK init via `instrumentation-client.ts`, server-side client in `lib/posthog-server.ts`, and reverse proxy rewrites in `next.config.ts`) was already in place. This run added 7 new instrumented events, ensured `posthog.identify` is called on every page load for authenticated users, and wired PostHog into all remaining critical server-side actions (resume upload/extract/generate, job rescoring, and profile saves).

| Event | Description | File |
|-------|-------------|------|
| `job_viewed` | User clicks to view a specific job listing | `app/find-jobs/page.tsx` |
| `job_applied` | User clicks Apply Now to apply externally | `app/find-jobs/[id]/page.tsx` |
| `jobs_rescored` | User triggers AI match score recalculation | `app/api/agent/rescore/route.tsx` |
| `resume_uploaded` | User uploads a resume PDF | `actions/resume.ts` |
| `resume_extracted` | User extracts profile data from uploaded resume | `app/api/resume/extract/route.ts` |
| `resume_generated` | User downloads an AI-generated resume PDF | `app/api/resume/generate/route.tsx` |
| `profile_saved` | User saves updated profile information | `actions/profile.ts` |
| `posthog.identify` (on load) | Re-identifies authenticated user on every page load | `components/layout/Navbar.tsx` |

Previously instrumented events that were already present: `login_started`, `login_completed`, `login_failed`, `job_search_started`, `job_found`, `company_researched`, `profile_completed`, `signed_out`, `nav_cta_clicked`.

## Next steps

We've built a dashboard and 5 insights to track user behavior across the key conversion paths:

- [Analytics basics (wizard) — Dashboard](https://us.posthog.com/project/462642/dashboard/1829802)
- [Job Application Funnel (wizard)](https://us.posthog.com/project/462642/insights/KRB68tJJ) — login → job viewed → applied
- [Job Searches Over Time (wizard)](https://us.posthog.com/project/462642/insights/qzhBzXKR)
- [Resume Activity (wizard)](https://us.posthog.com/project/462642/insights/2elksH5f) — uploads, extractions, and generations
- [Profile Saves & Completions (wizard)](https://us.posthog.com/project/462642/insights/lpDIaYnO)
- [Sign-Ins Over Time (wizard)](https://us.posthog.com/project/462642/insights/tKZRyZ6t)

## Verify before merging

- [ ] Run a full production build (the wizard only verified the files it touched) and fix any lint or type errors introduced by the generated code.
- [ ] Run the test suite — call sites that were rewritten or instrumented may need updated mocks or fixtures.
- [ ] Add `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` and `NEXT_PUBLIC_POSTHOG_HOST` to `.env.example` (or any bootstrap scripts) so collaborators know what to set.
- [ ] Wire source-map upload (`posthog-cli sourcemap` or your bundler's upload step) into CI so production stack traces de-minify in PostHog Error Tracking.
- [ ] Confirm the returning-visitor path calls `identify` correctly — the Navbar now calls `posthog.identify` on every authenticated page load; verify it works after a browser refresh.

### Agent skill

We've left an agent skill folder in your project at `.claude/skills/integration-nextjs-app-router/`. You can use this context for further agent development when using Claude Code. This will help ensure the model provides the most up-to-date approaches for integrating PostHog.

</wizard-report>
