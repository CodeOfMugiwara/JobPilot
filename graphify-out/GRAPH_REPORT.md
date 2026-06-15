# Graph Report - D:\development\jobpilot  (2026-06-15)

## Corpus Check
- 71 files · ~169,537 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 263 nodes · 420 edges · 18 communities (14 shown, 4 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Community 0|Community 0]]
- [[_COMMUNITY_Community 1|Community 1]]
- [[_COMMUNITY_Community 2|Community 2]]
- [[_COMMUNITY_Community 3|Community 3]]
- [[_COMMUNITY_Community 4|Community 4]]
- [[_COMMUNITY_Community 5|Community 5]]
- [[_COMMUNITY_Community 6|Community 6]]
- [[_COMMUNITY_Community 7|Community 7]]
- [[_COMMUNITY_Community 8|Community 8]]
- [[_COMMUNITY_Community 9|Community 9]]
- [[_COMMUNITY_Community 10|Community 10]]
- [[_COMMUNITY_Community 11|Community 11]]
- [[_COMMUNITY_Community 12|Community 12]]
- [[_COMMUNITY_Community 13|Community 13]]
- [[_COMMUNITY_Community 14|Community 14]]
- [[_COMMUNITY_Community 15|Community 15]]

## God Nodes (most connected - your core abstractions)
1. `createInsforgeServer()` - 22 edges
2. `compilerOptions` - 16 edges
3. `Job` - 11 edges
4. `insforge` - 8 edges
5. `POST()` - 7 edges
6. `Profile` - 7 edges
7. `Navbar()` - 6 edges
8. `setAccessTokenCookie()` - 6 edges
9. `getPostHogClient()` - 6 edges
10. `saveProfile()` - 5 edges

## Surprising Connections (you probably didn't know these)
- `CallbackHandler()` --calls--> `setAccessTokenCookie()`  [EXTRACTED]
  app/(auth)/callback/page.tsx → lib/auth-cookie.ts
- `GET()` --calls--> `createInsforgeServer()`  [EXTRACTED]
  app/api/dashboard/charts/route.ts → lib/insforge-server.ts
- `GET()` --calls--> `createInsforgeServer()`  [EXTRACTED]
  app/api/dashboard/stats/route.ts → lib/insforge-server.ts
- `GET()` --calls--> `createInsforgeServer()`  [EXTRACTED]
  app/api/jobs/route.ts → lib/insforge-server.ts
- `POST()` --calls--> `createInsforgeServer()`  [EXTRACTED]
  app/api/resume/extract/route.ts → lib/insforge-server.ts

## Import Cycles
- None detected.

## Communities (18 total, 4 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.11
Nodes (26): isProfileComplete(), REQUIRED_FIELDS, saveProfile(), uploadResume(), ActivityEntry, GET(), timeAgo(), ScoredJob (+18 more)

### Community 1 - "Community 1"
Cohesion: 0.10
Nodes (25): AIMatchReasoning(), AIMatchReasoningProps, CompanyResearch(), CompanyResearchProps, JobDescription(), JobDescriptionProps, getScoreColor(), JobHeader() (+17 more)

### Community 2 - "Community 2"
Cohesion: 0.11
Nodes (16): CallbackHandler(), clearAccessTokenCookie(), setAccessTokenCookie(), insforge, CompletionIndicator(), CompletionIndicatorProps, calculateCompletion(), FIELD_LABELS (+8 more)

### Community 3 - "Community 3"
Cohesion: 0.12
Nodes (16): AnalyticsCharts(), ChartDay, ChartsData, hasData(), hasMatchData(), MatchBucket, ResearchActivityChart(), EMPTY_CHARTS (+8 more)

### Community 4 - "Community 4"
Cohesion: 0.12
Nodes (14): JobFilters(), JobFiltersProps, JobsPagination(), JobsPaginationProps, JobsTable(), JobsTableProps, getAverageScore(), getScoreColor() (+6 more)

### Community 5 - "Community 5"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 6 - "Community 6"
Cohesion: 0.16
Nodes (15): deriveHomepageUrl(), emptyDossier(), extractHomepageData(), extractSubPages(), fallbackUrl(), HomepageData, homepageSchema, LINK_PRIORITY (+7 more)

### Community 7 - "Community 7"
Cohesion: 0.11
Nodes (18): devDependencies, eslint, eslint-config-next, tailwindcss, @tailwindcss/postcss, @types/node, @types/pdf-parse, @types/react (+10 more)

### Community 8 - "Community 8"
Cohesion: 0.17
Nodes (8): AgentLog(), features, BottomCTA(), Features, Hero(), Testimonial(), Footer(), Navbar()

### Community 9 - "Community 9"
Cohesion: 0.15
Nodes (13): dependencies, @browserbasehq/sdk, @browserbasehq/stagehand, @insforge/sdk, next, openai, pdf-parse, posthog-js (+5 more)

### Community 10 - "Community 10"
Cohesion: 0.28
Nodes (7): buildDayLabels(), ChartDay, DAY_NAMES, dayKey(), GET(), MATCH_RANGES, MatchBucket

### Community 11 - "Community 11"
Cohesion: 0.40
Nodes (3): authRoutes, config, protectedRoutes

## Knowledge Gaps
- **99 isolated node(s):** `REQUIRED_FIELDS`, `ScoredJob`, `homepageSchema`, `subPageSchema`, `HomepageData` (+94 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `createInsforgeServer()` connect `Community 0` to `Community 10`, `Community 6`?**
  _High betweenness centrality (0.090) - this node is a cross-community bridge._
- **Why does `Navbar()` connect `Community 8` to `Community 1`, `Community 2`, `Community 3`, `Community 4`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **Why does `insforge` connect `Community 2` to `Community 1`, `Community 3`, `Community 4`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **What connects `REQUIRED_FIELDS`, `ScoredJob`, `homepageSchema` to the rest of the system?**
  _99 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.1064102564102564 - nodes in this community are weakly interconnected._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.09915966386554621 - nodes in this community are weakly interconnected._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.1111111111111111 - nodes in this community are weakly interconnected._