import { NextResponse } from "next/server";
import pdf from "pdf-parse";
import { openai } from "@/lib/openai";
import { createInsforgeServer } from "@/lib/insforge-server";
import { getPostHogClient, shutdownPostHog } from "@/lib/posthog-server";

export async function POST() {
  try {
    const insforge = await createInsforgeServer();

    const {
      data: { user },
    } = await insforge.auth.getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 },
      );
    }

    const filePath = `${user.id}/resume.pdf`;

    const { data: blob, error: downloadError } = await insforge.storage
      .from("resumes")
      .download(filePath);

    if (downloadError || !blob) {
      console.error("[api/resume/extract] download error:", downloadError);
      return NextResponse.json(
        {
          success: false,
          error:
            "Could not download resume from storage. Please upload a resume first.",
        },
        { status: 404 },
      );
    }

    const arrayBuffer = await blob.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const pdfData = await pdf(buffer);
    const extractedText = pdfData.text.trim();

    if (!extractedText || extractedText.length < 20) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Could not extract text from this PDF. Please try a different file.",
        },
        { status: 422 },
      );
    }

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      response_format: { type: "json_object" },
      temperature: 0.3,
      max_tokens: 800,
      messages: [
        {
          role: "system",
          content: `Extract profile information from this resume text. Return ONLY valid JSON matching this shape:

{
  "full_name": "string or null",
  "email": "string or null",
  "phone": "string or null",
  "location": "string or null",
  "current_title": "most recent job title or null",
  "experience_level": "junior or mid or senior or lead or null",
  "years_experience": number or null,
  "skills": ["array of technical skills"],
  "industries": ["array of industries worked in"],
  "work_experience": [
    {
      "company": "string",
      "title": "string",
      "start_date": "YYYY-MM format",
      "end_date": "YYYY-MM format or null if current",
      "currently_working": boolean,
      "responsibilities": "brief description of role"
    }
  ],
  "education": {
    "degree": "high_school or associate or bachelor or master or phd or null",
    "field": "string or null",
    "institution": "string or null",
    "graduation_year": number or null
  },
  "linkedin_url": "string or null",
  "portfolio_url": "string or null"
}

Rules:
- Infer experience_level from job titles and years (junior: 0-2y, mid: 3-5y, senior: 6-10y, lead: 10+y)
- Only include work_experience entries you can clearly identify from the resume
- Use null for fields you cannot determine from the text
- skills should be specific technical skills (languages, frameworks, tools)`,
        },
        {
          role: "user",
          content: `Extract profile information from this resume:\n\n${extractedText}`,
        },
      ],
    });

    const content = response.choices[0].message.content;

    if (!content) {
      return NextResponse.json(
        { success: false, error: "AI extraction returned no data" },
        { status: 500 },
      );
    }

    const extracted = JSON.parse(content);

    const posthog = getPostHogClient();
    posthog.capture({
      distinctId: user.id,
      event: "resume_extracted",
    });
    await shutdownPostHog();

    return NextResponse.json({ success: true, data: extracted });
  } catch (error) {
    console.error("[api/resume/extract]", error);
    return NextResponse.json(
      { success: false, error: "Failed to extract profile from resume" },
      { status: 500 },
    );
  }
}
