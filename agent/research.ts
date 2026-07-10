import { openai } from "@/lib/openai";
import type { CompanyResearch, Profile } from "@/types";
import type { Stagehand } from "@browserbasehq/stagehand";
import { z } from "zod";

// --- Homepage extraction schema ---

const homepageSchema = z.object({
  oneLiner: z.string().describe("What the company does in one sentence"),
  productSummary: z
    .string()
    .describe("What they build/sell and who it's for"),
  signals: z
    .array(z.string())
    .describe("Funding, notable customers, scale, mission, recent news"),
  pageLinks: z
    .array(
      z.object({
        url: z.string(),
        kind: z.enum([
          "about",
          "careers",
          "blog",
          "engineering",
          "product",
          "team",
          "other",
        ]),
      }),
    )
    .describe("Internal links worth visiting"),
});

// --- Sub-page extraction schema ---

const subPageSchema = z.object({
  keyPoints: z.array(z.string()),
  technologies: z
    .array(z.string())
    .describe("Specific languages, frameworks, tools, platforms"),
  valuesOrCulture: z
    .array(z.string())
    .describe("Stated values, working style, team norms"),
  notable: z
    .array(z.string())
    .describe("Customers, funding, scale, projects, awards"),
});

type HomepageData = z.infer<typeof homepageSchema>;
type SubPageData = z.infer<typeof subPageSchema>;

export type ResearchProgress = {
  step:
    | "browse_homepage"
    | "extract_homepage"
    | "browse_subpages"
    | "extract_subpage"
    | "synthesize"
    | "save";
  message: string;
  detail?: string;
};

// --- Link priority for sub-page visits ---

const LINK_PRIORITY: Record<string, number> = {
  about: 0,
  engineering: 1,
  product: 2,
  blog: 3,
  team: 4,
  careers: 5,
  other: 6,
};

// --- Helper: derive company homepage URL from Adzuna redirect ---

export async function deriveHomepageUrl(
  redirectUrl: string | null,
  companyName: string,
): Promise<string> {
  if (!redirectUrl) {
    return fallbackUrl(companyName);
  }

  try {
    const response = await fetch(redirectUrl, { redirect: "follow" });
    const finalUrl = response.url;

    // If still on Adzuna, fall back
    if (finalUrl.includes("adzuna.com")) {
      return fallbackUrl(companyName);
    }

    const hostname = new URL(finalUrl).hostname;
    const rootDomain = stripSubdomain(hostname);

    if (!rootDomain) {
      return fallbackUrl(companyName);
    }

    return `https://www.${rootDomain}`;
  } catch {
    return fallbackUrl(companyName);
  }
}

function fallbackUrl(companyName: string): string {
  const cleaned = companyName
    .replace(/\b(Inc|LLC|Ltd|Corp|Co|Inc\.|Ltd\.|Corp\.)\b/gi, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
  return `https://www.${cleaned}.com`;
}

function stripSubdomain(hostname: string): string | null {
  const parts = hostname.replace(/^www\./, "").split(".");
  if (parts.length < 2) return null;
  // Take last two segments (handles multi-part TLDs like co.uk poorly,
  // but works for the vast majority of company domains)
  return parts.slice(-2).join(".");
}

// --- Step 1: Homepage extraction ---

async function extractHomepageData(
  stagehand: Stagehand,
): Promise<HomepageData> {
  try {
    const result = await stagehand.extract(
      "This is a company's homepage. Capture what the company actually does, who it's for, and any concrete signals (funding, customers, scale, mission, recent launches). Then find the internal links most worth visiting to research them as an employer.",
      homepageSchema,
    );
    return {
      oneLiner: result.oneLiner || "",
      productSummary: result.productSummary || "",
      signals: Array.isArray(result.signals) ? result.signals : [],
      pageLinks: Array.isArray(result.pageLinks) ? result.pageLinks : [],
    };
  } catch {
    return { oneLiner: "", productSummary: "", signals: [], pageLinks: [] };
  }
}

// --- Step 2: Sub-page extraction (max 3) ---

async function extractSubPages(
  stagehand: Stagehand,
  pageLinks: { url: string; kind: string }[],
  onProgress?: (progress: ResearchProgress) => void,
): Promise<SubPageData[]> {
  // Sort by priority, take top 3
  const sorted = [...pageLinks]
    .sort(
      (a, b) =>
        (LINK_PRIORITY[a.kind] ?? 99) - (LINK_PRIORITY[b.kind] ?? 99),
    )
    .slice(0, 3);

  const results: SubPageData[] = [];

  for (let i = 0; i < sorted.length; i++) {
    const link = sorted[i];
    try {
      onProgress?.({
        step: "browse_subpages",
        message: `Visiting page ${i + 1} of ${sorted.length}...`,
        detail: link.kind,
      });

      const page = stagehand.context.activePage();
      if (!page) continue;

      await page.goto(link.url);
      await page.waitForLoadState("networkidle");

      onProgress?.({
        step: "extract_subpage",
        message: `Extracting insights from ${link.kind} page...`,
        detail: link.kind,
      });

      const data = await stagehand.extract(
        "Extract substance that helps a candidate understand this company before applying: what they do, their values and how they work, the specific technologies and tools they use, notable projects or customers, and how the team operates. Ignore nav, footers, cookie banners, and generic marketing copy.",
        subPageSchema,
      );

      results.push({
        keyPoints: Array.isArray(data.keyPoints) ? data.keyPoints : [],
        technologies: Array.isArray(data.technologies) ? data.technologies : [],
        valuesOrCulture: Array.isArray(data.valuesOrCulture)
          ? data.valuesOrCulture
          : [],
        notable: Array.isArray(data.notable) ? data.notable : [],
      });
    } catch {
      // Skip failed sub-pages, continue with others
    }
  }

  return results;
}

// --- Step 3: GPT-4o synthesis ---

async function synthesizeDossier(
  companyResearch: {
    homepage: HomepageData;
    subPages: SubPageData[];
  },
  job: {
    title: string;
    company: string;
    about_role: string | null;
    matched_skills: string[];
    missing_skills: string[];
  },
  profile: Profile,
): Promise<CompanyResearch> {
  const systemPrompt = `You are a sharp career strategist preparing a candidate to apply for a specific role. You are given (a) research collected from the company's own website, (b) the job posting, and (c) the candidate's profile. Produce a concise, concrete briefing that gives this specific candidate an edge for this specific role.

Rules:
- Ground every company claim in the provided research or job posting. Never invent funding, customers, headcount, or facts. If research was thin, infer carefully from the job posting and say what's inferred.
- Be specific to THIS candidate. Connect their actual skills and past work to this company's stack, product, and values. No generic advice that would apply to anyone.
- Turn the candidate's missing skills into a strategy: how to frame the gap honestly and what adjacent experience to lean on.
- Talking points and questions must reference real things from the research, the kind of detail that signals the candidate did their homework.
- Keep every item tight: one or two sentences. No fluff.
- For array fields (culture, yourEdge, gapsToAddress, smartQuestions, interviewPrep), each item must be a clear, standalone bullet point. Start each with a strong action verb or key insight. No bullet should be a full paragraph.

Return ONLY valid JSON matching this shape:
{
  "companyOverview": "string (2-3 sentences max)",
  "techStack": ["string (one technology per item, e.g. 'React', 'TypeScript', 'AWS')"],
  "culture": ["string (one concise cultural trait per item, e.g. 'Innovation-driven', 'Collaborative environment', 'Focus on business value')"],
  "whyThisRole": "string (2-3 sentences connecting candidate to role)",
  "yourEdge": ["string (one specific advantage per item, referencing candidate's actual skills and experience)"],
  "gapsToAddress": ["string (one gap per item with framing strategy, e.g. 'Lack of strong business acumen; frame your experience in developing tools that solve real-world problems as a demonstration of understanding business needs.')"],
  "smartQuestions": ["string (one question per item that references specific company details, showing research was done)"],
  "interviewPrep": ["string (one talking point per item connecting candidate's experience to company needs)"],
  "sources": ["string (source name and type, e.g. 'Lockheed Martin job posting', 'Company about page')"]
}`;

  const userPrompt = `COMPANY RESEARCH (from their website):
${JSON.stringify(companyResearch, null, 2)}

JOB POSTING:
Title: ${job.title}
Company: ${job.company}
Description: ${job.about_role || "Not provided"}
Matched skills (already computed): ${job.matched_skills.join(", ") || "None"}
Missing skills (already computed): ${job.missing_skills.join(", ") || "None"}

CANDIDATE PROFILE:
Current title: ${profile.current_title || "Not provided"}
Experience: ${profile.years_experience || "Not provided"} years, level ${profile.experience_level || "Not provided"}
Skills: ${(profile.skills || []).join(", ") || "Not provided"}
Work history: ${JSON.stringify(profile.work_experience || [])}`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      response_format: { type: "json_object" },
      temperature: 0.4,
      max_tokens: 800,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    });

    const content = response.choices[0].message.content;
    if (!content) {
      return emptyDossier("No response from AI model.");
    }

    const parsed = JSON.parse(content);

    return {
      companyOverview: parsed.companyOverview || "",
      techStack: Array.isArray(parsed.techStack) ? parsed.techStack : [],
      culture: Array.isArray(parsed.culture) ? parsed.culture : [],
      whyThisRole: parsed.whyThisRole || "",
      yourEdge: Array.isArray(parsed.yourEdge) ? parsed.yourEdge : [],
      gapsToAddress: Array.isArray(parsed.gapsToAddress)
        ? parsed.gapsToAddress
        : [],
      smartQuestions: Array.isArray(parsed.smartQuestions)
        ? parsed.smartQuestions
        : [],
      interviewPrep: Array.isArray(parsed.interviewPrep)
        ? parsed.interviewPrep
        : [],
      sources: Array.isArray(parsed.sources) ? parsed.sources : [],
    };
  } catch {
    return emptyDossier("Failed to generate research dossier.");
  }
}

function emptyDossier(reason: string): CompanyResearch {
  return {
    companyOverview: reason,
    techStack: [],
    culture: [],
    whyThisRole: "",
    yourEdge: [],
    gapsToAddress: [],
    smartQuestions: [],
    interviewPrep: [],
    sources: [],
  };
}

// --- Main exported function ---

export async function researchCompany(
  stagehand: Stagehand,
  homepageUrl: string,
  job: {
    title: string;
    company: string;
    about_role: string | null;
    matched_skills: string[];
    missing_skills: string[];
  },
  profile: Profile,
  onProgress?: (progress: ResearchProgress) => void,
): Promise<{ success: boolean; data?: CompanyResearch; error?: string }> {
  try {
    // Navigate to homepage
    const page = stagehand.context.activePage();
    if (!page) {
      return { success: false, error: "No active browser page" };
    }

    onProgress?.({
      step: "browse_homepage",
      message: `Browsing ${job.company} homepage...`,
    });
    await page.goto(homepageUrl);
    await page.waitForLoadState("networkidle");

    // Step 1: Extract homepage data
    onProgress?.({
      step: "extract_homepage",
      message: "Extracting company information...",
    });
    const homepageData = await extractHomepageData(stagehand);

    // If homepage extraction returned nothing meaningful, skip browser research
    if (!homepageData.oneLiner && !homepageData.productSummary) {
      onProgress?.({
        step: "synthesize",
        message: "Generating research dossier...",
      });
      const dossier = await synthesizeDossier(
        { homepage: homepageData, subPages: [] },
        job,
        profile,
      );
      return { success: true, data: dossier };
    }

    // Step 2: Extract from up to 3 sub-pages
    const subPages = await extractSubPages(
      stagehand,
      homepageData.pageLinks,
      onProgress,
    );

    // Step 3: Synthesize dossier via GPT-4o
    onProgress?.({
      step: "synthesize",
      message: "Generating AI research dossier...",
    });
    const dossier = await synthesizeDossier(
      { homepage: homepageData, subPages },
      job,
      profile,
    );

    return { success: true, data: dossier };
  } catch (error) {
    // Even on error, try to produce a minimal dossier from job+profile
    try {
      onProgress?.({
        step: "synthesize",
        message: "Generating research from available data...",
      });
      const dossier = await synthesizeDossier(
        { homepage: { oneLiner: "", productSummary: "", signals: [], pageLinks: [] }, subPages: [] },
        job,
        profile,
      );
      return { success: true, data: dossier };
    } catch {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Research failed",
      };
    }
  }
}
