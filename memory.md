# Project Memory

## Current Status

**Phase:** 1 — Foundation
**Last completed:** Auth Simplified (placeholder pages)
**Next:** 03 PostHog Initialization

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

### Protected Pages UI — Mock Data (Complete)

**What was built:**

Dashboard:
- `components/dashboard/StatsBar.tsx` — Four stat cards (Total Jobs, Avg Match, Companies Researched, Cover Letters)
- `components/dashboard/RecentActivity.tsx` — Activity list with colored dots and timestamps
- `components/dashboard/AnalyticsCharts.tsx` — Three mock charts (Jobs Over Time, Match Distribution, Resume Activity)
- `app/dashboard/page.tsx` — Dashboard page composing all dashboard components

Profile:
- `components/profile/CompletionIndicator.tsx` — Completion percentage ring with missing field tags
- `components/profile/ResumeUpload.tsx` — Drag-and-drop upload area with PDF only note
- `components/profile/ProfileForm.tsx` — Full profile form with Personal Info, Professional Info, Job Preferences sections
- `app/profile/page.tsx` — Profile page composing all profile components

Find Jobs:
- `components/find-jobs/SearchControls.tsx` — Job title and location inputs with Find Jobs button
- `components/find-jobs/JobFilters.tsx` — Filter bar with text search and dropdowns
- `components/find-jobs/JobsTable.tsx` — Jobs table with Company, Role, Match Score bar, Salary, Source badge, Date
- `components/find-jobs/JobsPagination.tsx` — Pagination with Previous/Next and page numbers
- `app/find-jobs/page.tsx` — Find Jobs page composing all find-jobs components

**Decisions made:**
- All pages use mock data — no DB logic yet (deferred to Features 05, 09, 14)
- Dashboard charts use simple CSS bars (not recharts yet) — will wire real charts in Feature 17
- Profile form shows mock data for John Doe with skills: React, TypeScript, Next.js
- Jobs table shows 6 mock jobs with match scores 65-92%
- Match score bar colors: 80%+ green, 60-79% blue, <60% orange
- All components follow ui-tokens.md — no hardcoded hex or raw Tailwind colors

**Problems solved:**
- Lint warning for unused setProfile — removed useState since this is mock-only UI
- Code review found missing Navbar/Footer on protected pages — added to all three pages
- Code review found `selected` attribute on `<option>` — replaced with `defaultValue` on `<select>`
- Code review found hardcoded API key in `opencode.json` — added to `.gitignore`
- `lib/insforge-server.ts` simplified — SDK doesn't expose headers property, uses basic createClient

---

### UI Imprint (Complete)

**What was built:**
- `context/ui-registry.md` — Updated with 11 component patterns and baseline

**Components imprinted:**
- Card (baseline for all sections)
- StatsBar (stat cards with trend badges)
- RecentActivity (colored dots, activity list)
- AnalyticsCharts (3-column chart grid)
- CompletionIndicator (SVG progress ring)
- ResumeUpload (dashed border upload area)
- ProfileForm (multi-section form)
- SearchControls (search inputs)
- JobFilters (responsive filter bar)
- JobsTable (data table with match score bars)
- JobsPagination (page controls)

**Decisions made:**
- Established card baseline: `bg-surface rounded-2xl border border-border p-6 shadow-sm`
- Match score colors: ≥80% green, 60-79% blue, <60% orange
- Source badges: search = `bg-accent-light text-accent`, url = `bg-surface-secondary text-text-secondary`
- Trend badges use `rounded-sm` (not pill), always green
- Labels in SearchControls are UPPERCASE in UI

---

### Auth Simplified (Complete)

**What was built:**
- Restored OAuth login page with Google/GitHub buttons
- Restored callback page with session polling
- Restored proxy.ts for route protection
- Simplified dashboard, profile, find-jobs to placeholder cards
- Removed complex components (StatsBar, RecentActivity, AnalyticsCharts, etc.)

**Current state:**
- `/login` — Google/GitHub OAuth buttons
- `/callback` — Handles OAuth redirect, polls for session
- `/dashboard` — Simple card: "Dashboard setup is next after the foundation auth flow is complete."
- `/profile` — Simple card: "Profile setup is next after the foundation auth flow is complete."
- `/find-jobs` — Simple card: "Find Jobs setup is next after the foundation auth flow is complete."
- Each page has Navbar and Sign out button

**Decisions made:**
- OAuth still requires `allowedRedirectUrls` configured in InsForge dashboard
- Placeholder pages show what will be built next
- Sign out button on each page clears session and redirects to /login

**Critical bug fixed — InsForge SDK cookie handling:**
- `createClient` from `@insforge/sdk` stores tokens in memory, NOT cookies
- SDK sets `insforge_csrf_token` cookie via `document.cookie` after successful OAuth
- SDK does NOT set `insforge_refresh_token` cookie (requires server-side refresh route)
- **Proxy must check `insforge_csrf_token` instead of `insforge_refresh_token`**
- Use `createBrowserClient` from `@insforge/sdk/ssr` for proper cookie-based session handling
- `createServerClient` from `@insforge/sdk/ssr` needs `cookies.get()` from `next/headers`

---

## Next Session Starts With

Feature 03 — PostHog Initialization:
- Create `lib/posthog-client.ts` — PostHog browser client
- Create `lib/posthog-server.ts` — PostHog server client
- Initialize PostHog in root app layout
- Wire posthog.identify() after login, posthog.reset() on logout
