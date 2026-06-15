import { openai } from "@/lib/openai";
import type { Profile } from "@/types";

export type ScoredJob = {
  matchScore: number;
  matchReason: string;
  matchedSkills: string[];
  missingSkills: string[];
};

export async function scoreJob(
  jobTitle: string,
  jobDescription: string,
  jobCompany: string,
  profile: Profile,
): Promise<ScoredJob> {
  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    response_format: { type: "json_object" },
    temperature: 0.3,
    max_tokens: 300,
    messages: [
      {
        role: "system",
        content: `You are a job matching assistant. Score how well a job matches a candidate's profile. Return ONLY valid JSON matching this shape:

{
  "matchScore": 85,
  "matchReason": "One paragraph explaining why this job matches or doesn't match the candidate",
  "matchedSkills": ["skill1", "skill2"],
  "missingSkills": ["skill3"]
}

Rules:
- matchScore is an integer 0-100
- matchReason is 1-2 sentences, specific to this candidate and this job
- matchedSkills are skills the candidate HAS that this job requires
- missingSkills are skills this job requires that the candidate LACKS
- Be specific — reference actual skills and experience from the profile
- If the job description is thin, infer from the job title and company`,
      },
      {
        role: "user",
        content: `Job: ${jobTitle} at ${jobCompany}
Description: ${jobDescription}

Candidate Profile:
Current title: ${profile.current_title || "Not provided"}
Experience: ${profile.years_experience || "Not provided"} years (${profile.experience_level || "Not provided"} level)
Skills: ${(profile.skills || []).join(", ") || "Not provided"}
Industries: ${(profile.industries || []).join(", ") || "Not provided"}

Work Experience:
${(profile.work_experience || []).map((exp) => `- ${exp.title} at ${exp.company}: ${exp.responsibilities || "No description"}`).join("\n") || "Not provided"}`,
      },
    ],
  });

  const content = response.choices[0].message.content;
  if (!content) {
    return {
      matchScore: 0,
      matchReason: "Unable to score this job.",
      matchedSkills: [],
      missingSkills: [],
    };
  }

  try {
    const result = JSON.parse(content);
    return {
      matchScore: Math.max(0, Math.min(100, Math.round(result.matchScore || 0))),
      matchReason: result.matchReason || "",
      matchedSkills: Array.isArray(result.matchedSkills) ? result.matchedSkills : [],
      missingSkills: Array.isArray(result.missingSkills) ? result.missingSkills : [],
    };
  } catch {
    return {
      matchScore: 0,
      matchReason: "Failed to parse scoring result.",
      matchedSkills: [],
      missingSkills: [],
    };
  }
}
