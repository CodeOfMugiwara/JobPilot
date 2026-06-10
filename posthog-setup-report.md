<wizard-report>
# PostHog post-wizard report

The wizard has completed a deep integration of PostHog into JobPilot. Here's a summary of all changes made:

**New files created:**
- `instrumentation-client.ts` — Initializes posthog-js for all client-side pages using the Next.js 15.3+ instrumentation pattern. Includes session replay, exception capture, and a reverse proxy via `/ingest`.
- `next.config.ts` — Updated with reverse proxy rewrites so PostHog traffic routes through `/ingest`, avoiding ad blockers.
- `lib/posthog-server.ts` — Singleton server-side PostHog client (`posthog-node`) for use in Server Actions and API routes.
- `.env.local` — Populated with `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` and `NEXT_PUBLIC_POSTHOG_HOST`.

**Files modified with event tracking:**

| Event Name | Description | File |
|---|---|---|
| `login_started` | User clicks Google or GitHub OAuth button | `app/(auth)/login/page.tsx` |
| `login_completed` | OAuth callback succeeds; user is identified | `app/(auth)/callback/page.tsx` |
| `login_failed` | Auth callback fails or times out (with `reason` property) | `app/(auth)/callback/page.tsx` |
| `signed_out` | User clicks sign out (with `source_page` property) | `app/dashboard/page.tsx` |
| `signed_out` | User clicks sign out from Find Jobs page | `app/find-jobs/page.tsx` |
| `signed_out` | User clicks sign out from Profile page | `app/profile/page.tsx` |
| `hero_cta_clicked` | "Get Started" button in the Hero section | `components/homepage/Hero.tsx` |
| `hero_secondary_cta_clicked` | "Find Your First Match" in the Hero section | `components/homepage/Hero.tsx` |
| `bottom_cta_clicked` | CTA buttons in the bottom section (with `button` property) | `components/homepage/BottomCTA.tsx` |
| `nav_cta_clicked` | "Start for free" button in the Navbar | `components/layout/Navbar.tsx` |

**User identification:** `posthog.identify()` is called in `app/(auth)/callback/page.tsx` after successful OAuth, using the user's ID and email. `posthog.reset()` is called on sign-out to disassociate the session.

## Next steps

We've built some insights and a dashboard for you to keep an eye on user behavior, based on the events we just instrumented:

- [Analytics basics (wizard) — Dashboard](https://us.posthog.com/project/462642/dashboard/1689752)
- [Login Funnel (wizard)](https://us.posthog.com/project/462642/insights/VUPdUs5y) — Conversion from login_started → login_completed
- [Login Started by Provider (wizard)](https://us.posthog.com/project/462642/insights/J7JcbwLJ) — Google vs GitHub login breakdown
- [Login Failures Trend (wizard)](https://us.posthog.com/project/462642/insights/e22RxTOd) — Auth friction and error signal
- [Sign-Outs by Page (wizard)](https://us.posthog.com/project/462642/insights/ZC0xPiK9) — Churn signal by source page
- [Homepage CTA Clicks (wizard)](https://us.posthog.com/project/462642/insights/w9OyhK0p) — Marketing conversion across all homepage CTAs

### Agent skill

We've left an agent skill folder in your project. You can use this context for further agent development when using Claude Code. This will help ensure the model provides the most up-to-date approaches for integrating PostHog.

</wizard-report>
