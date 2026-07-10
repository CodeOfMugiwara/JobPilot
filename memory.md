# Project Memory

> **CRITICAL RULE: NEVER overwrite this file. Always APPEND or UPDATE in place.**
> When saving memory, read the existing content, then use edit operations to update the
> "Current Status" section and append new session entries. Never use the write tool to
> replace the entire file — this destroys history.

## Current Status

**Phase:** 5 — Dashboard (ALL FEATURES COMPLETE)
**Last completed:** Netlify Production Fixes (PostHog rewrites, capture_exceptions)
**Next:** All 17 features complete. App deployed to Netlify. PostHog analytics and login working in production.

---

## Session History

### Phase 1.01 — Homepage (Complete)

**What was built:**
- `components/layout/Navbar.tsx` — Sticky header with logo, nav links (Dashboard, Find Jobs, Profile), "Start for free" CTA
- `components/layout/Footer.tsx` — Minimal footer with logo and links (Dashboard, Privacy Policy, Terms & Condition)
- `components/homepage/Hero.tsx` — Gradient hero section with headline, subtext, two CTAs, dashboard preview image
- `components/homepage/Features.tsx` — 2-column grid: "Manage Your Job Search With Ease" text + jobs list image
- `components/homepage/AgentLog.tsx` — 2-column grid: agent log image + "Apply With More Confidence, Every Time" text
- `components/homepage/Testimonial.tsx` — Testimonial quote with avatar (Tom Wilson, Junior Developer)
- `components/homepage/BottomCTA.tsx` — Purple gradient CTA section with two buttons
- `app/page.tsx` — Composes all homepage sections (Navbar, Hero, Features, AgentLog, Testimonial, BottomCTA, Footer)

**Decisions made:**
- Public images are nested at `public/public/images/` — referenced as `/public/images/` in Next.js Image src (double-public path)
- Homepage is purely static mock data — no auth checks or dynamic logic (deferred to Feature 02 Auth)
- Layout already had Inter font and `@theme` tokens pre-configured in `globals.css` — no changes needed
- All components use Server Components (no `"use client"` needed for homepage)

**Problems solved:**
- No issues encountered — clean build and lint on first pass

---

### Phase 1.02 — Auth (Complete)

**What was built:**
- `lib/insforge-client.ts` — Browser client for InsForge SDK
- `lib/insforge-server.ts` — Server client for InsForge SDK
- `app/(auth)/login/page.tsx` — Login page with Google and GitHub OAuth buttons
- `app/(auth)/callback/page.tsx` — OAuth callback handler
- `proxy.ts` — Route protection for /dashboard, /profile, /find-jobs (Next.js 16 proxy convention)
- `.env.local` — InsForge credentials (URL + anon key)

**Decisions made:**
- Used route group `(auth)` for login and callback pages — keeps URL clean (/login, /callback)
- Proxy checks for `insforge_refresh_token` cookie to determine auth state
- OAuth buttons use client-side SDK calls with auto-redirect
- Login page follows UI tokens — uses bg-surface, border-border, bg-accent, text-accent-foreground
- Google button uses official Google SVG logo, GitHub button uses dark theme (bg-overlay)
- Used Next.js 16 `proxy.ts` convention instead of deprecated `middleware.ts`

**Problems solved:**
- Next.js 16 renames middleware to proxy — migrated to proxy.ts with `export function proxy()`
- Route group `(auth)` doesn't add to URL path — adjusted proxy matcher accordingly

---

### Phase 1.03 — PostHog Initialization (Complete)

**What was built:**
- `instrumentation-client.ts` — PostHog browser client initialized via Next.js 15.3+ instrumentation pattern
- `lib/posthog-server.ts` — Server-side PostHog client for Server Actions and API routes
- `next.config.ts` — Reverse proxy rewrites for PostHog (`/ingest/*` → PostHog servers)
- `.env.local` — PostHog credentials (`NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN`, `NEXT_PUBLIC_POSTHOG_HOST`)

**PostHog events tracked:**
- Auth: `login_started`, `login_completed`, `login_failed`, `signed_out`
- Marketing: `hero_cta_clicked`, `hero_secondary_cta_clicked`, `bottom_cta_clicked`, `nav_cta_clicked`
- Profile: `profile_completed` (fired server-side in saveProfile when profile becomes complete)

**User identification:**
- `posthog.identify()` called in `app/(auth)/callback/page.tsx` after successful OAuth
- `posthog.reset()` called on sign-out from dashboard and find-jobs pages

**Decisions made:**
- Used `instrumentation-client.ts` (Next.js 15.3+ recommended approach) — no PostHogProvider needed
- Reverse proxy via `/ingest` path avoids ad blockers
- Server client uses `flushAt: 1` and `flushInterval: 0` for immediate delivery

---

### Phase 1.04 — Database Schema (Complete)

**What was built:**
- `profiles` table — 24 columns, PK references auth.users(id)
- `agent_runs` table — 8 columns, FK to profiles
- `jobs` table — 24 columns, FKs to profiles and agent_runs
- `agent_logs` table — 7 columns, FKs to profiles, agent_runs, and jobs
- `resumes` storage bucket — private, authenticated access only

**Decisions made:**
- All tables use `auth.uid()` for RLS — InsForge standard for current user ID
- Foreign keys use `ON DELETE CASCADE` for user data, `ON DELETE SET NULL` for optional references
- UUIDs generated via `gen_random_uuid()` — native Postgres, no app-level logic
- RLS policies on all four tables — SELECT, INSERT, UPDATE, DELETE filtered by user_id = auth.uid()

---

### Phase 2.05 — Profile Page — Full UI (Complete)

**What was built:**
- `components/profile/CompletionIndicator.tsx` — SVG progress ring with missing field tags
- `components/profile/ResumeUpload.tsx` — Drag-and-drop upload area with Select Resume button
- `components/profile/ProfileForm.tsx` — Full profile form with Personal Info, Professional Info, Work Experience, Education, Job Preferences sections
- `app/profile/page.tsx` — Profile page composing all profile components with save, upload, and generate handlers

**Decisions made:**
- Completion percentage calculated from required fields: full_name, email, phone, location, current_title, experience_level, years_experience, skills, work_authorization, education
- Missing field tags use warning color (orange) to indicate attention needed
- Resume upload to InsForge Storage at `resumes/{user_id}/resume.pdf` with upsert: true
- Profile form uses controlled state with `useState` — saves to DB on submit via `insforge.from("profiles").upsert()`
- Work Experience limited to 3 roles max
- Skills and Industries use tag input with Enter key or Add button
- All components follow ui-tokens.md — no hardcoded hex or raw Tailwind colors

**Problems solved:**
- Added `--color-warning-muted` token to globals.css for warning tag backgrounds
- Fixed CompletionIndicator tags to use warning color instead of accent color
- Added "Select Resume" button inside upload area to match design
- Fixed Professional Info layout — Job Title spans full width, Experience Level and Years of Experience side by side
- **CompletionIndicator banner fix (Jun 11):** When profile reaches 100%, banner now shows green "Profile complete!" state for 3 seconds then hides. Fixed bug where timer didn't start on initial page load with already-complete profile by adding `isInitialMount` ref check. Uses `effectiveHidden` derived state pattern — `percentage < 100 ? false : hidden` — so banner reappears if user edits profile below 100%.

---

### Phase 2.06 — Profile Save Logic (Session: Jun 07 2026, FIXED Jun 11 2026)

**What was built:**
- `actions/profile.ts` — Server Action `saveProfile`: upserts profile to DB, calculates `is_complete`, fires `profile_completed` PostHog event on first completion, calls `revalidatePath("/profile")`
- `actions/resume.ts` — Server Action `uploadResume`: deletes existing resume, uploads new one to InsForge Storage, saves URL to profiles table
- `app/profile/page.tsx` — Updated to call Server Actions instead of direct client-side DB writes. Added `saveError` and `saveSuccess` state with banners (green success auto-dismisses after 3s, red error persists). Removed `posthog` client import.
- `components/profile/ProfileForm.tsx` — `onSave` prop type changed from `() => void` to `() => Promise<void>`. `handleSubmit` now `await`s `onSave` and wraps in try-catch.
- `lib/insforge-server.ts` — Server client that reads `jp_access_token` cookie for auth.
- `lib/auth-cookie.ts` — (NEW) Utility to store/clear `jp_access_token` cookie on app domain.

**Decisions made:**
- All DB writes moved from client to Server Actions — architecture rule: "All InsForge server-side writes use `createInsforgeServer()`"
- `is_complete` boolean persisted to DB; completion percentage remains client-side only (derived value)
- `profile_completed` PostHog event fires server-side only when profile transitions from incomplete to complete
- Resume upload deletes existing file first then uploads — avoids SDK auto-rename creating orphaned files
- PostHog capture in Server Action wrapped in its own try-catch — network failures (502 errors) never break the save flow
- `handleSave` no longer has `if (!profile?.id) return;` guard — the Server Action uses `user.id` from the auth session, not the client-provided ID
- PostHog server capture now includes `await posthog.shutdown()` to ensure events are sent

**Problems solved:**
- InsForge SDK uses `getCurrentUser()` not `getUser()` for auth
- TypeScript strict mode requires null check on upload response data — added `!data` guard
- `onSave` prop type was `void` instead of `Promise<void>` — `handleSubmit` was fire-and-forget, silently swallowing async errors
- `handleSave` had `if (!profile?.id) return;` which returned silently with zero UI feedback — removed
- **CRITICAL FIX (Jun 11):** Server-side auth was broken because InsForge SDK stores httpOnly cookies (`insforge_access_token`, `insforge_refresh_token`) on the **backend domain** (`*.insforge.app`), NOT on the app's domain. The server never received these cookies. Fixed by storing access token in a regular `jp_access_token` cookie on the app's domain after OAuth completes and on page loads.

---

## Current state

**Profile save works end-to-end.** Server Actions use explicit select-then-update/insert (not upsert) — error messages include DB details for debugging.

**AI Profile Extraction is working.** User uploads resume, clicks "Extract from Resume", GPT-4o-mini via OpenRouter parses PDF and fills form fields. Form remounts via `key` prop to pick up extracted data.

**Resume PDF Generation is working.** User clicks "Generate Resume from Profile", GPT-4o-mini generates professional content (summary, polished bullets, skills), @react-pdf/renderer renders a clean single-page A4 PDF, downloaded directly to client as binary response. PDF is also saved to InsForge Storage at `resumes/{user_id}/resume.pdf` and URL saved to `profiles.resume_pdf_url`.

**CompletionIndicator simplified.** Shows "needs attention" banner when percentage < 100, disappears immediately when >= 100. No timer, no dismiss button, no state management.

**Clear Profile button added.** Resets all profile fields to empty/null (keeps email), saves to DB, form remounts with blank data.

**Find Jobs page works end-to-end.** Search triggers Adzuna API call via POST `/api/agent/find`, GPT-4o-mini scores each job, results saved to DB. Server-side filtering, sorting, and pagination via `/api/jobs`. Job description has show-more toggle for long text.

**Job Details page works end-to-end.** Full page at `/find-jobs/[id]` with job header, info cards, AI match reasoning, skills comparison, job description, company research (empty state with Research Company button), and Apply Now button. All wired to real DB data.

**Company Research Agent works end-to-end.** User clicks "Research Company" on job details page → Browserbase session opens → Stagehand browses company homepage + up to 3 sub-pages → GPT-4o synthesizes 9-field dossier → saved to `jobs.company_research` JSONB column → persists across page loads. Falls back to job+profile-only synthesis if browser research fails.

**Jobs table has `salary_max` integer column.** Added for server-side salary sorting. Adzuna `salary_max` (float) is rounded to integer before insert.

**Dashboard page is built and partially wired.** StatsBar shows real DB data (total jobs, avg match rate, companies researched, jobs this week with week-over-week trends). RecentActivity shows real agent_runs and company research entries with relative timestamps. Charts (Jobs Found Over Time, Match Score Distribution, Company Research Activity) still use mock data — Feature 17 will wire them to PostHog.

---

### Phase 2.08 — Resume PDF Generation from Profile (Complete)

**What was built:**
- `app/api/resume/generate/route.tsx` — POST endpoint: reads profile from DB, sends to GPT-4o-mini for professional resume content, renders via @react-pdf/renderer into PDF buffer, returns as binary response
- `lib/openai.ts` — reused from Feature 07 (OpenAI SDK configured for OpenRouter)

**Decisions made:**
- GPT-4o-mini generates full resume content (summary, polished work bullets, education, skills) — not just polish
- PDF layout: clean single-page A4, Helvetica font, name centered at top, sections separated by horizontal rules
- **PDF returned as binary response** — not uploaded to InsForge Storage. Storage is private and requires auth headers; client-side fetch to storage URL returns a 153-byte error page instead of the PDF.
- Auto-downloads after generation via `response.blob()` → `URL.createObjectURL()` → `<a>.click()`

**Problems solved:**
- `@react-pdf/renderer` `renderToBuffer` expects `React.ReactElement<DocumentProps>` — created a function returning Document JSX, not a React component
- InsForge SDK `upload()` only takes 2 args (path, file) — no options parameter, no upsert support
- **CRITICAL FIX:** InsForge Storage `getPublicUrl()` returns a URL that requires auth. Client-side `fetch(url)` gets a 153-byte error page. Fixed by returning PDF buffer directly from the POST endpoint instead of uploading to storage.
- Node.js Buffer not assignable to `BodyInit` — converted via `pdfBuffer.buffer.slice()` to ArrayBuffer
- ESLint react-hooks/error-boundaries rule fires on JSX in try/catch — used function returning JSX instead of inline JSX
- Route file needed `.tsx` extension for JSX support

**Files changed:**
- `app/api/resume/generate/route.tsx` — new file
- `app/profile/page.tsx` — updated `handleGenerateResume` to consume binary response directly
- `package.json` — added @react-pdf/renderer
- `context/library-docs.md` — updated react-pdf section with correct SDK patterns
- `context/progress-tracker.md` — marked Feature 08 complete

---

### Phase 2.08.1 — Save Generated Resume to Storage (Complete)

**What was built:**
- `app/api/resume/generate/route.tsx` — Modified: after rendering PDF buffer, uploads to InsForge Storage at `resumes/{user_id}/resume.pdf`, saves public URL to `profiles.resume_pdf_url`. Storage upload is best-effort — if it fails, PDF still downloads to client.

**Decisions made:**
- Upload happens server-side in the API route — atomic, one request handles generate + upload + save
- Storage upload wrapped in try-catch — download is primary goal, storage is best-effort
- Existing `uploadResume` action already handles manual uploads with same storage path — generated resumes overwrite manual ones (same `resumes/{user_id}/resume.pdf` path)
- Client-side flow unchanged — still receives binary PDF for immediate download

**Problems solved:**
- No new problems — pattern already proven in Feature 06 (uploadResume action)

**Files changed:**
- `app/api/resume/generate/route.tsx` — added storage upload after renderToBuffer
- `context/progress-tracker.md` — marked Feature 8.1 complete

---

### Phase 3.09 — Find Jobs Page — Full UI (Complete)

**What was built:**
- `components/find-jobs/SearchControls.tsx` — Search form with Job Title input (search icon), Location input, and Find Jobs button. Shows success message after search.
- `components/find-jobs/JobFilters.tsx` — Filter bar with text filter (company/role), match filter dropdown (All/Strong/Moderate), and score sort dropdown.
- `components/find-jobs/JobsTable.tsx` — Data table with Company, Role, Match Score (bar + %), Salary Est., Date Found columns. Building icon for company. Clickable rows. Empty state.
- `components/find-jobs/JobsPagination.tsx` — Pagination with "Showing X to Y of Z results" text and page buttons (Previous, 1, 2, 3, ..., N, Next).
- `app/find-jobs/page.tsx` — Full page composing all components with mock data (Vercel, Stripe, Linear, Notion, OpenAI, Figma). Filter/sort/pagination logic. Mock search with 1.5s delay.

**Decisions made:**
- No icon library — used inline SVGs for search and building icons
- Mock data matches design exactly (6 companies, scores 72-96%, salaries $130k-$280k)
- Search is simulated with setTimeout — real Adzuna integration in Feature 10
- Filter/sort/pagination all client-side — no API calls needed for mock data
- Job type uses Job type from types/index.ts — ready for real data

**Problems solved:**
- No icon library installed — used inline SVGs to avoid adding dependency
- Page initializes with MOCK_JOBS visible by default (not empty) — matches design which shows results immediately
- Search message "Found X jobs and saved Y strong matches." only appears after user clicks Find Jobs — not static by default

**Files changed:**
- `components/find-jobs/SearchControls.tsx` — new file
- `components/find-jobs/JobFilters.tsx` — new file
- `components/find-jobs/JobsTable.tsx` — new file
- `components/find-jobs/JobsPagination.tsx` — new file
- `app/find-jobs/page.tsx` — replaced placeholder with full implementation
- `context/progress-tracker.md` — marked Feature 09 complete

---

### Phase 3.10 — Adzuna Job Discovery (Complete)

**What was built:**
- `lib/utils.ts` — `MATCH_THRESHOLD = 70` constant
- `lib/adzuna.ts` — `searchJobs(jobTitle, location, country)` function calling Adzuna API. `detectCountry(location)` helper for basic country detection from location text.
- `agent/matcher.ts` — `scoreJob(jobTitle, jobDescription, jobCompany, profile)` function calling GPT-4o-mini for structured match scoring. Returns `{ matchScore, matchReason, matchedSkills, missingSkills }`.
- `app/api/agent/find/route.tsx` — POST endpoint: validates input, gets user profile, calls Adzuna, scores each job via GPT-4o-mini, creates agent_run record, saves jobs to DB, fires PostHog events (`job_search_started`, `job_found`).
- `app/find-jobs/page.tsx` — Removed MOCK_JOBS. Fetches existing jobs from DB on mount. Wired search button to POST `/api/agent/find`. Re-fetches jobs after search. Loading state and empty state.

**Decisions made:**
- Scoring in `agent/matcher.ts` — standalone function, called per-job from API route
- Score all 10 Adzuna results individually via GPT-4o-mini
- Page loads existing jobs from DB on mount, re-fetches after each search
- Country detection via basic regex matching from location text, defaults to `us`

**Problems solved:**
- `react-hooks/set-state-in-effect` lint error — restructured `fetchJobs` to return data instead of calling setState directly, effect calls `.then()` to set state
- Unused `matchedCount` variable in API route — removed

**Files changed:**
- `lib/utils.ts` — new file
- `lib/adzuna.ts` — new file
- `agent/matcher.ts` — new file
- `app/api/agent/find/route.tsx` — new file
- `app/find-jobs/page.tsx` — replaced mock data with real DB fetch + API integration
- `context/progress-tracker.md` — marked Feature 10 complete

---

### Phase 3.10+ — Filter/Sort Refinements & Bug Fixes (Session: Jun 14 2026)

**What was built:**
- `components/find-jobs/JobsTable.tsx` — Added "Source" column with purple "Search" badge for search results and "URL" badge for URL-sourced jobs
- `components/find-jobs/JobFilters.tsx` — Restructured two dropdowns: Match Score (All Matches, Strong 80%+, Moderate 60-79%, Highest Score, Lowest Score) and Salary (Highest Salary, Lowest Salary)
- `app/find-jobs/page.tsx` — Added `parseSalary()` helper for salary string comparison, updated sort logic to handle both dropdowns independently

**Decisions made:**
- Match Score dropdown combines filtering (Strong/Moderate) and sorting (Highest/Lowest Score) in one dropdown
- Salary dropdown is separate — dedicated for salary sorting only
- Salary parsing extracts first `$XXk` value from salary string for numeric comparison

**Problems solved:**
- **PostHog import error:** `createPostHogServer` doesn't exist in `lib/posthog-server.ts` — exports are `getPostHogClient` and `shutdownPostHog`. Fixed import and usage in `app/api/agent/find/route.tsx`.

**Files changed:**
- `components/find-jobs/JobsTable.tsx` — added Source column
- `components/find-jobs/JobFilters.tsx` — restructured dropdowns
- `app/find-jobs/page.tsx` — added parseSalary, updated sort logic
- `app/api/agent/find/route.tsx` — fixed PostHog import

---

### Phase 3.10.1 — Match Score Improvement Guide (Complete)

**What was built:**
- `components/find-jobs/MatchInsights.tsx` — New component showing match insights after job search results. Displays average match score, top missing skills as warning tags, and "Add Skills to Profile" button linking to `/profile`.
- `app/find-jobs/page.tsx` — Added MatchInsights component below SearchControls, visible when `jobs.length > 0`.

**Decisions made:**
- Component appears automatically after search results — no click required
- Analyzes `missing_skills` from all jobs, counts frequency, shows top 5
- Score colors: green >= 80%, blue >= 60%, orange < 60%
- Missing skills shown as warning-colored tags with "+" prefix
- Button navigates to `/profile` where user can add skills
- Guidance threshold raised from 80% to 85% — scores plateau around 80%, so guidance shows until 85%
- Tiered messaging: <70% "needs more skills", 70-85% "close! adding these helps", >=85% "great job"

**Files changed:**
- `components/find-jobs/MatchInsights.tsx` — new file
- `app/find-jobs/page.tsx` — added MatchInsights import and usage
- `context/progress-tracker.md` — marked Feature 10.1 complete

---

### Phase 5.16 — Recent Activity — Real Data (Complete, Session: Jun 15 2026)

**What was built:**
- `app/api/dashboard/activity/route.ts` — GET endpoint: queries agent_runs (completed searches) and jobs (company_research populated) in parallel, merges by timestamp descending, takes top 8. Formats into human readable strings with relative time ("Found 8 jobs for Frontend Engineer — 10 mins ago").
- `components/dashboard/RecentActivity.tsx` — Refactored from mock data to props-driven. Exports `ActivityEntry` type. Accepts `activities: ActivityEntry[]` prop. Shows empty state when no activity. Green dots for search, blue dots for research.
- `app/dashboard/page.tsx` — Fetches stats and activity in parallel via `Promise.all`. Shows skeleton loading for both sections. Passes real data to both StatsBar and RecentActivity.

**Decisions made:**
- Parallel fetches: stats and activity loaded via `Promise.all` in single effect — faster than sequential
- `timeAgo` helper computes relative timestamps (Just now, X mins ago, X hours ago, Yesterday, X days ago, X weeks ago)
- Agent runs filtered to `status: "completed"` only — no partial/failed runs shown
- Jobs with `company_research IS NOT NULL` used as research activity indicators
- Top 8 entries after merge — covers recent activity without overwhelming the UI
- Empty state shown when no activity exists yet

**Problems solved:**
- No issues — clean lint and typecheck on first pass

---

### Phase 5.15 — Stats Bar — Real Data (Complete, Session: Jun 15 2026)

**What was built:**
- `app/api/dashboard/stats/route.ts` — GET endpoint: fetches all jobs for current user, computes totalJobs (COUNT), avgMatch (AVG of match_score), companiesResearched (COUNT where company_research IS NOT NULL), thisWeekJobs (COUNT in last 7 days), jobsTrend (% change vs last week), matchTrend (% change vs last week).
- `components/dashboard/StatsBar.tsx` — Refactored from mock data to props-driven. Exports `DashboardStats` type. Accepts `data: DashboardStats` prop and renders 4 stat cards with computed trends.
- `app/dashboard/page.tsx` — Fetches stats from `/api/dashboard/stats` on mount. Shows skeleton loading pulse animation while loading. Passes real data to StatsBar. Redirects to /login if no user.

**Decisions made:**
- Single DB query fetches all jobs with `match_score, company_research, found_at` — stats computed from result set locally (avoids 4 separate queries)
- Trends computed by comparing this week vs last week data from same result set
- Skeleton loading state matches StatsBar card dimensions with `animate-pulse`
- No trend shown when both periods have 0 (returns null)
- `DashboardStats` type exported from StatsBar for reuse in page

**Problems solved:**
- No issues — clean lint and typecheck on first pass

---

### Phase 5.14 — Dashboard Page — Full UI (Complete, Session: Jun 15 2026)

**What was built:**
- `components/dashboard/StatsBar.tsx` — 4-column grid of stat cards: Total Jobs Found (284, +12%), Avg. Match Rate (82%, +3%), Companies Researched (35), Jobs This Week (28). Trend badges use green bg-success-lightest.
- `components/dashboard/RecentActivity.tsx` — 5 activity entries with colored dots (green for search, blue for research), timestamps. Vertical list with space-y-4 gap.
- `components/dashboard/AnalyticsCharts.tsx` — 3-column grid with 2 chart cards: Jobs Found Over Time (recharts AreaChart, purple stroke, gradient fill) spanning 2 cols, and Match Score Distribution (recharts BarChart, green fill) spanning 1 col. Also exports ResearchActivityChart (blue bar chart) used in the middle row.
- `app/dashboard/page.tsx` — Full page composing all components. Grid layout: StatsBar top, then 2-col row (RecentActivity 3/5 + ResearchActivityChart 2/5), then AnalyticsCharts bottom. Sign out button in header.
- `package.json` — Added recharts dependency.

**Decisions made:**
- Used recharts (not CSS bars) for all three charts — matches design exactly with proper AreaChart, BarChart, CartesianGrid, tooltips
- Dashboard layout uses lg:grid-cols-5 for middle row (3:2 split between RecentActivity and ResearchActivityChart)
- All data is mock — real data wiring in Features 15, 16, 17
- ResearchActivityChart and AnalyticsCharts share same file and ChartTooltip component
- Activity dot colors: search = green (success-light/success-alt), research = blue (info-light/info)

**Problems solved:**
- No issues — clean lint and typecheck on first pass

---

### Phase 3.10.2 — Recalculate Match Scores (Complete)

**What was built:**
- `app/api/agent/rescore/route.tsx` — POST endpoint: re-scores all user's jobs against current profile. No Adzuna API call — just re-runs GPT-4o-mini scoring on existing jobs.
- `components/find-jobs/MatchInsights.tsx` — Added "Recalculate Scores" button with loading spinner. Accepts `onRecalculate` callback prop.
- `app/find-jobs/page.tsx` — Added `handleRecalculate` function that calls `/api/agent/rescore` then re-fetches jobs from DB.

**Decisions made:**
- Re-scoring only (no Adzuna call) — saves API costs by not re-fetching job listings
- Button placed below "Add Skills to Profile" — natural two-step flow: add skills → recalculate
- After recalculation, jobs re-fetched from DB to show updated scores and insights

**Files changed:**
- `app/api/agent/rescore/route.tsx` — new file
- `components/find-jobs/MatchInsights.tsx` — added onRecalculate prop and button with loading spinner
- `app/find-jobs/page.tsx` — added handleRecalculate handler
- `context/progress-tracker.md` — marked Feature 10.2 complete

**Problems solved:**
- MatchInsights threshold raised from 80% to 85% — scores plateau around 80%, so guidance shows until 85%
- Tiered messaging: <70% "needs more skills", 70-85% "close! adding these helps", >=85% "great job"

---

## Next session starts with

1. All 17 features complete. Deployed to Netlify at `https://jobbpilot.netlify.app`. Login works. PostHog analytics working (fixed with netlify.toml rewrites). All features functional in production.

## Open questions

- None — all features complete and deployed.

---

### Phase 5.17 — Analytics Charts — Real Data + Dashboard Fixes (Complete, Session: Jun 15 2026)

**What was built:**
- `app/api/dashboard/charts/route.ts` — GET endpoint: queries InsForge `jobs` table for three datasets: Jobs Found Over Time (last 30 days grouped by day), Match Score Distribution (bucketed into 5 ranges), Company Research Activity (last 7 days grouped by day).
- `components/dashboard/AnalyticsCharts.tsx` — Refactored from hardcoded mock data to props-driven. Accepts `jobsOverTime`, `matchDistribution`, `researchActivity` props. Added empty state for each chart when no data exists. Exports `ChartDay`, `MatchBucket`, `ChartsData` types.
- `app/dashboard/page.tsx` — Fetches all three data sources (stats, activity, charts) in parallel via `Promise.all`. Removed blocking `getCurrentUser()` call that caused slow loading. Passes real data to all chart components. Added loading skeletons for charts row.
- `components/layout/Navbar.tsx` — Added auth state detection (`useEffect` + `getCurrentUser()`). When logged in: shows purple "Sign out" button with logout icon (`bg-accent text-accent-foreground`). When not logged in: shows original "Start for free" link.
- `components/find-jobs/JobsTable.tsx` — Added `whitespace-nowrap` to salary cell to prevent `$130k - $130k` from wrapping to two lines.
- `app/api/dashboard/activity/route.ts` — Fixed: removed references to non-existent `updated_at` column on `jobs` table. Now uses `found_at` for both ordering and timestamps. Query also returns `started_at` as fallback for agent_runs timestamp.
- `components/dashboard/RecentActivity.tsx` — Removed fixed `h-[340px]` height. Cards now size naturally.
- `components/dashboard/AnalyticsCharts.tsx` (ResearchActivityChart) — Removed fixed `h-[340px]` height. Chart uses `h-64` inner container.
- `components/dashboard/StatsBar.tsx` — Reverted `flex flex-col justify-between` back to plain card (was unnecessary).

**Decisions made:**
- Charts query InsForge DB directly instead of PostHog API — posthog-node v5.36.8 has no `query()` method, and PostHog Query API requires a Personal API Key (not the project token). All data already exists in the `jobs` table.
- Dashboard layout redesigned to 2-column equal split: Recent Activity (50%) | Company Research Activity (50%), Jobs Found Over Time (50%) | Match Score Distribution (50%). Matches reference design.
- Sign out button uses `bg-accent` (same purple as JobPilot logo) for visual consistency.
- Dashboard no longer blocks on client-side `getCurrentUser()` — API routes handle auth server-side. This fixed the slow loading / no data issue.

**Problems solved:**
- **Dashboard slow loading / no data:** Root cause was `getCurrentUser()` call blocking all API fetches. Removed it — API routes handle auth via cookies.
- **Recent activity not showing research entries:** Root cause was `jobs.updated_at` column doesn't exist. The query failed silently. Fixed by using `found_at` instead.
- **Salary wrapping to two lines:** Added `whitespace-nowrap` to salary cell.
- **Dashboard layout messy:** Changed from `lg:grid-cols-5` (3+2 split) and `lg:grid-cols-3` (2+1 split) to `lg:grid-cols-2` (equal 50/50 split).
- **Sign out button color:** Changed from `border border-border text-text-secondary` to `bg-accent text-accent-foreground` to match logo purple.

**Files changed:**
- `app/api/dashboard/charts/route.ts` — new file
- `app/api/dashboard/activity/route.ts` — fixed `updated_at` reference
- `app/dashboard/page.tsx` — removed getCurrentUser block, added charts fetch, redesigned grid layout
- `components/layout/Navbar.tsx` — added auth state + sign out button
- `components/dashboard/AnalyticsCharts.tsx` — props-driven, equal 2-col grid, removed fixed heights
- `components/dashboard/RecentActivity.tsx` — removed fixed height
- `components/dashboard/StatsBar.tsx` — reverted unnecessary flex
- `components/find-jobs/JobsTable.tsx` — added whitespace-nowrap to salary

---

### Phase 3.11 — Server-Side Filter + Sort + Pagination (Complete)

**What was built:**
- `app/api/jobs/route.ts` — GET endpoint with server-side filtering (search via `ilike` on company/title), match score ranges, sorting (found_at, match_score, salary_max), and pagination (range query). Returns `{ jobs, total, page, totalPages }`.
- `app/find-jobs/page.tsx` — Refactored from client-side to server-side filtering. Fetches from `/api/jobs` with query params. Debounced text search (300ms). Page resets to 1 on filter/sort change. `fetchJobs` returns data instead of calling setState (lint-safe pattern).
- `components/find-jobs/JobFilters.tsx` — Replaced `scoreFilter`/`onScoreFilterChange` with `sortField`/`sortOrder`/`onSortChange`. Dropdown options: Newest, Oldest, Highest Score, Lowest Score, Highest Salary, Lowest Salary.
- `components/find-jobs/JobsTable.tsx` — Added optional `isLoading` prop with spinner overlay.
- `context/progress-tracker.md` — Marked Feature 11 complete.

**Decisions made:**
- Server-side filtering via PostgREST query builder (`.eq()`, `.gte()`, `.lt()`, `.or()`, `.ilike()`, `.order()`, `.range()`)
- Salary sort uses new `salary_max` integer column (not string parsing)
- Pagination changed from 6 to 20 results per page
- Stale fetch results discarded via `fetchIdRef`

**Problems solved:**
- `react-hooks/set-state-in-effect` lint error — restructured `fetchJobs` to return data, effect calls `.then()` to set state

---

### Phase 3.12 — Salary Sort + DB Fix (Complete)

**What was built:**
- DB: Added `salary_max` integer column to `jobs` table with index
- `app/api/agent/find/route.tsx` — Stores `job.salary_max` (raw Adzuna number) alongside formatted salary string
- `app/api/jobs/route.ts` — Sort by `salary_max` column
- `components/find-jobs/JobFilters.tsx` — Added "Highest Salary" and "Lowest Salary" sort options
- `types/index.ts` — Added `salary_max: number | null` to `Job` type

**Problems solved:**
- **`job_type` check constraint violation:** Adzuna returns `contract_type` values like `permanent` that violate the `jobs_job_type_check` constraint (only allows `fulltime`/`parttime`/`contract`). Fixed by validating and falling back to `fulltime`.
- **`salary_max` float→integer:** Adzuna returns `60054.28` but column is integer. Fixed by rounding with `Math.round()` before insert.
- Both caused silent insert failures — `savedCount` stayed at 0 despite jobs being scored. Postgres logs revealed the actual errors.

---

### Phase 4.12 — Job Details Page — Full UI (Complete)

**What was built:**
- `components/job-details/JobHeader.tsx` — Company logo placeholder, job title, company name, match score badge (color-coded), "View Job Post" button with external link icon
- `components/job-details/JobInfoCards.tsx` — 4-column responsive grid: Salary Est. (green $), Location (blue pin), Job Type (purple building), Date Found (gray calendar). Truncation for long values.
- `components/job-details/AIMatchReasoning.tsx` — Purple sparkle icon, uppercase heading, match reason paragraph. Returns null if no reason.
- `components/job-details/SkillsComparison.tsx` — "You have" green check badges + "Gap skills" red X badges. Returns null if no skills.
- `components/job-details/JobDescription.tsx` — Document icon, heading, description with show-more toggle (collapses at 120px, button to expand). Returns null if no description.
- `components/job-details/CompanyResearch.tsx` — Client component. Empty state with "Research Company" button → calls `/api/agent/research`. Populated state renders all 9 dossier fields (overview, tech stack, culture, why this role, your edge, gaps, questions, interview prep, sources). Loading spinner during research.
- `app/find-jobs/[id]/page.tsx` — Fetches job by ID from DB (scoped to user), composes all sections. Back to Jobs link, full-width "Apply Now" button at bottom. Redirects to /find-jobs if job not found.
- `context/progress-tracker.md` — Phase 4 started, Feature 12 complete
- `context/ui-registry.md` — All 7 new components documented with exact classes

**Decisions made:**
- Page max-width narrowed to 900px (vs 1440px for list pages) — detail pages read better at narrower width
- **All pages max-width reduced to 1200px** (from 1440px) — creates ~120px breathing room on each side at 1440px viewport. All pages + Navbar aligned to same max-width.
- CompanyResearch is the only client component with state (research data + loading)
- JobDescription uses show-more pattern (maxHeight 120px + button) instead of truncation
- All components follow Card baseline pattern (`bg-surface rounded-2xl border border-border p-6 shadow-sm`)

**Problems solved:**
- `react-hooks/set-state-in-effect` lint error on page — restructured `fetchJob` to return data, effect calls `.then()` to set state
- Job description cutoff — added show-more/less toggle for long descriptions

---

### Phase 4.13 — Company Research Agent (Complete)

**What was built:**
- `lib/browserbase.ts` — Browserbase client wrapper (factory function)
- `agent/research.ts` — Core research logic with 4 functions: `deriveHomepageUrl` (follows Adzuna redirects, strips subdomains), `extractHomepageData` (Stagehand extract with Zod schema), `extractSubPages` (max 3 sub-page visits), `synthesizeDossier` (GPT-4o synthesis via OpenRouter). Exported `researchCompany` orchestrator.
- `app/api/agent/research/route.ts` — POST endpoint: auth → load job → load profile → derive homepage URL → create Browserbase session → init Stagehand (gpt-4o-mini via OpenRouter) → run research → save dossier to `jobs.company_research` → fire PostHog `company_researched` event. `stagehand.close()` in finally block.
- `package.json` — Added `@browserbasehq/sdk` and `@browserbasehq/stagehand` dependencies

**Decisions made:**
- Stagehand uses OpenRouter API key with `gpt-4o-mini` model (no separate OpenAI key needed)
- GPT-4o synthesis uses full `gpt-4o` model for quality (via OpenRouter)
- Homepage URL derived from Adzuna redirect_url via `fetch(redirect_url, { redirect: "follow" })`, then strip subdomain
- If homepage extraction returns empty (wrong site/parked domain), skip browser research and synthesize from job+profile only
- Sub-page priority: about > engineering > product > blog > team > careers > other
- `stagehand.close()` always in finally block — never leave Browserbase sessions open
- CompanyResearch UI was already built in Feature 12 — this feature only adds the backend

**Problems solved:**
- No new problems — clean build and lint on first pass

**Files changed:**
- `lib/browserbase.ts` — new file
- `agent/research.ts` — new file
- `app/api/agent/research/route.ts` — new file
- `package.json` — added @browserbasehq/sdk, @browserbasehq/stagehand
- `context/progress-tracker.md` — marked Feature 13 complete

---

### Phase 4.13.1 — Company Research Progress Card (Complete, Session: Jun 15 2026)

**What was built:**
- `components/job-details/ResearchProgress.tsx` — Multi-step progress card with 8 steps: Finding homepage → Launching browser → Browsing homepage → Extracting information → Visiting company pages → Reading page content → Generating dossier → Saving results. Each step shows completed (green check), active (purple spinner + label), or pending (numbered). Includes elapsed time counter.
- `agent/research.ts` — Added `ResearchProgress` type and `onProgress` callback parameter to `researchCompany` and `extractSubPages`. Progress events emitted at each pipeline step.
- `app/api/agent/research/route.ts` — Refactored to use Server-Sent Events (SSE). Streams `progress`, `done`, and `error` events to the client in real time. Replaced single JSON response with `ReadableStream`.
- `components/job-details/CompanyResearch.tsx` — Consumes SSE stream via `ReadableStream` reader. Parses `event:` and `data:` lines. Renders `ResearchProgress` during research, error state with retry on failure.

**Decisions made:**
- SSE (Server-Sent Events) over polling — natural fit for unidirectional server→client streaming, no extra dependencies
- 8-step progress card matching the actual pipeline stages — gives user visibility into what's happening
- Elapsed time counter using client-side `setInterval` — simple and accurate
- Error state includes "Try again" button that re-runs the full research
- Progress callback pattern (`onProgress`) keeps `agent/research.ts` decoupled from transport layer

**Problems solved:**
- SSE parsing initially used incorrect lookahead pattern — rewrote to use `currentEventType` state variable for proper event/data line pairing
- `ResearchProgress` type was missing `"save"` step — added to match API route emissions
- Unused `isPending` variable — removed to satisfy linter

---

### Phase 5.17.1 — Company Research Formatting + Google Login Fix (Complete, Session: Jul 11 2026)

**What was built:**
- `components/job-details/CompanyResearch.tsx` — Improved formatting: bullet points now use colored dots (purple for Culture, green for Your Edge, orange for Gaps, blue for Smart Questions) instead of text characters. Better spacing between sections (space-y-7), larger gap between bullet items (space-y-2.5), improved heading margins (mb-3). Tech stack badges use larger padding. Sources section has more padding before border.
- `agent/research.ts` — Enhanced GPT prompt with specific formatting instructions: each array field must contain clear, standalone bullet points starting with action verbs. Added concrete examples for culture ("Innovation-driven"), gaps ("Lack of strong business acumen; frame your experience..."), and questions (referencing specific company details). JSON schema now includes descriptive comments for each field.
- `.env.local` — Fixed `NEXT_PUBLIC_INSFORGE_URL` from API key (`ik_a6ecf3319785798e007e37c7bb408ef7`) to actual URL (`https://6mmemwn5.ap-southeast.insforge.app`). This was causing Google OAuth to fail silently.
- `app/(auth)/login/page.tsx` — Added error handling to `handleOAuth`: checks SDK return value for errors, logs failed login to PostHog, and resets loading state on failure.

**Decisions made:**
- Bullet points use colored dots (`w-1.5 h-1.5 rounded-full`) instead of text characters for cleaner visual appearance
- Each section has consistent spacing (space-y-7 between sections, space-y-2.5 between items)
- GPT prompt now explicitly requires bullet points to start with action verbs and be standalone items
- Google login fix: environment variable was swapped — `NEXT_PUBLIC_INSFORGE_URL` had the API key instead of the URL

**Problems solved:**
- **Google login stuck on loading:** Root cause was `NEXT_PUBLIC_INSFORGE_URL` containing an API key instead of a URL. InsForge SDK uses this as `baseUrl` and builds OAuth URLs via `new URL(path, baseUrl)`, which throws "Invalid URL". The SDK catches this and returns `{ data: {}, error }`, but the login page never checked for errors. Fixed by updating env var and adding error handling.
- **Company research formatting:** Updated component styling to match desired design with colored bullet dots and better spacing.

**Files changed:**
- `components/job-details/CompanyResearch.tsx` — improved formatting
- `agent/research.ts` — enhanced GPT prompt
- `.env.local` — fixed NEXT_PUBLIC_INSFORGE_URL
- `app/(auth)/login/page.tsx` — added error handling

---

### Phase 5.17.2 — Netlify Production Fixes (Complete, Session: Jul 11 2026)

**What was built:**
- `netlify.toml` — New file. Netlify build configuration with PostHog redirect rules. Three `[[redirects]]` sections proxy `/ingest/static/*`, `/ingest/array/*`, and `/ingest/*` to PostHog's servers. Netlify does not run Next.js `rewrites()` from `next.config.ts`, so these redirects are required for PostHog analytics to work in production.
- `instrumentation-client.ts` — Changed `capture_exceptions: true` to `capture_exceptions: false`. Added `typeof window !== "undefined"` guard and null check on PostHog token. Prevents PostHog from intercepting unhandled exceptions and potentially breaking the app when its own analytics requests fail.

**Decisions made:**
- PostHog rewrites go in `netlify.toml` because Netlify ignores Next.js `rewrites()` config
- `capture_exceptions` disabled because PostHog's own 400 errors (before rewrites deploy) could cascade into app failures
- PostHog init wrapped in browser check and token null check for safety

**Problems solved:**
- **PostHog 400 errors in production:** Every `posthog.capture()` call (24 total across the app) returned 400 because Netlify doesn't apply Next.js `rewrites()`. Fixed with `netlify.toml` redirect rules.
- **Potential app breakage from PostHog:** With `capture_exceptions: true`, PostHog intercepts unhandled exceptions. When PostHog itself fails (400), this could cause unexpected behavior. Disabled it.

**Files changed:**
- `netlify.toml` — new file (Netlify build + PostHog redirects)
- `instrumentation-client.ts` — disabled capture_exceptions, added safety checks
