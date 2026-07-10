import { NextResponse } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import { openai } from "@/lib/openai";
import { createInsforgeServer } from "@/lib/insforge-server";
import { getPostHogClient, shutdownPostHog } from "@/lib/posthog-server";
import type { Profile } from "@/types";

type ResumeContent = {
  summary: string;
  workExperience: {
    company: string;
    title: string;
    dates: string;
    bullets: string[];
  }[];
  education: {
    degree: string;
    field: string;
    institution: string;
    year: string;
  }[];
  skills: string[];
};

const styles = StyleSheet.create({
  page: { padding: 40, fontFamily: "Helvetica", fontSize: 10, color: "#1a1a1a" },
  name: { fontSize: 22, fontWeight: "bold", textAlign: "center", marginBottom: 4 },
  contact: { fontSize: 9, textAlign: "center", color: "#666666", marginBottom: 20 },
  section: { marginBottom: 14 },
  sectionTitle: { fontSize: 11, fontWeight: "bold", textTransform: "uppercase", letterSpacing: 1, marginBottom: 6, borderBottomWidth: 1, borderBottomColor: "#e0e0e0", paddingBottom: 3 },
  summary: { fontSize: 10, lineHeight: 1.5, color: "#333333" },
  jobHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: 2 },
  jobTitle: { fontSize: 10, fontWeight: "bold" },
  jobDates: { fontSize: 9, color: "#666666" },
  jobCompany: { fontSize: 9, color: "#555555", marginBottom: 4 },
  bullet: { fontSize: 9, lineHeight: 1.4, color: "#333333", marginBottom: 2, paddingLeft: 10 },
  eduRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 3 },
  eduDegree: { fontSize: 10, fontWeight: "bold" },
  eduYear: { fontSize: 9, color: "#666666" },
  eduDetails: { fontSize: 9, color: "#555555", marginBottom: 4 },
  skills: { fontSize: 9, lineHeight: 1.5, color: "#333333" },
});

function createResumeDocument(content: ResumeContent, profile: Profile) {
  const contactParts = [
    profile.email,
    profile.phone,
    profile.location,
    profile.linkedin_url,
  ].filter(Boolean);

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.name}>{profile.full_name || "Your Name"}</Text>
        <Text style={styles.contact}>{contactParts.join(" | ")}</Text>

        {content.summary && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Professional Summary</Text>
            <Text style={styles.summary}>{content.summary}</Text>
          </View>
        )}

        {content.workExperience.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Work Experience</Text>
            {content.workExperience.map((job, i) => (
              <View key={i} style={{ marginBottom: 8 }}>
                <View style={styles.jobHeader}>
                  <Text style={styles.jobTitle}>{job.title}</Text>
                  <Text style={styles.jobDates}>{job.dates}</Text>
                </View>
                <Text style={styles.jobCompany}>{job.company}</Text>
                {job.bullets.map((bullet, j) => (
                  <Text key={j} style={styles.bullet}>
                    {"• "}{bullet}
                  </Text>
                ))}
              </View>
            ))}
          </View>
        )}

        {content.education.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Education</Text>
            {content.education.map((edu, i) => (
              <View key={i} style={{ marginBottom: 4 }}>
                <View style={styles.eduRow}>
                  <Text style={styles.eduDegree}>
                    {edu.degree}{edu.field ? ` in ${edu.field}` : ""}
                  </Text>
                  <Text style={styles.eduYear}>{edu.year}</Text>
                </View>
                <Text style={styles.eduDetails}>{edu.institution}</Text>
              </View>
            ))}
          </View>
        )}

        {content.skills.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Skills</Text>
            <Text style={styles.skills}>{content.skills.join(" • ")}</Text>
          </View>
        )}
      </Page>
    </Document>
  );
}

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

    const { data: profile, error: profileError } = await insforge.database
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (profileError || !profile) {
      return NextResponse.json(
        { success: false, error: "Could not load profile" },
        { status: 404 },
      );
    }

    const aiResponse = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      response_format: { type: "json_object" },
      temperature: 0.7,
      max_tokens: 1000,
      messages: [
        {
          role: "system",
          content: `Generate professional resume content from the provided profile data. Return ONLY valid JSON matching this shape:

{
  "summary": "2-3 sentence professional summary",
  "workExperience": [
    {
      "company": "company name",
      "title": "job title",
      "dates": "MMM YYYY – MMM YYYY or Present",
      "bullets": ["3-4 action-driven bullet points per role"]
    }
  ],
  "education": [
    {
      "degree": "degree type",
      "field": "field of study",
      "institution": "school name",
      "year": "graduation year"
    }
  ],
  "skills": ["list of key technical and professional skills"]
}

Rules:
- Summary should be concise and impactful, highlighting years of experience and key strengths
- Rewrite work experience bullets to be action-driven and achievement-focused (use strong verbs, quantify when possible)
- Keep education simple — degree, field, institution, year
- Skills should be a flat list of specific technical skills, tools, and methodologies
- Use professional, clean language throughout — no jargon or fluff
- If data is missing for a section, return an empty array for that section`,
        },
        {
          role: "user",
          content: `Generate a professional resume from this profile:\n\nName: ${profile.full_name || "Not provided"}\nTitle: ${profile.current_title || "Not provided"}\nExperience: ${profile.years_experience || "Not provided"} years (${profile.experience_level || "Not provided"} level)\nSkills: ${(profile.skills || []).join(", ") || "Not provided"}\nIndustries: ${(profile.industries || []).join(", ") || "Not provided"}\n\nWork Experience:\n${(profile.work_experience || []).map((exp: { company: string; title: string; start_date: string; end_date: string | null; currently_working: boolean; responsibilities: string }) => `- ${exp.title} at ${exp.company} (${exp.start_date} – ${exp.currently_working ? "Present" : exp.end_date || "Unknown"}): ${exp.responsibilities || "No description"}`).join("\n") || "Not provided"}\n\nEducation:\n${profile.education ? `${profile.education.degree || "Not specified"} in ${profile.education.field || "Not specified"} from ${profile.education.institution || "Not specified"} (${profile.education.graduation_year || "Unknown"})` : "Not provided"}`,
        },
      ],
    });

    const aiContent = aiResponse.choices[0].message.content;

    if (!aiContent) {
      return NextResponse.json(
        { success: false, error: "AI returned no content" },
        { status: 500 },
      );
    }

    const content: ResumeContent = JSON.parse(aiContent);

    const document = createResumeDocument(content, profile);
    const pdfBuffer = await renderToBuffer(document);
    const arrayBuffer = pdfBuffer.buffer.slice(pdfBuffer.byteOffset, pdfBuffer.byteOffset + pdfBuffer.byteLength) as ArrayBuffer;

    const filePath = `${user.id}/resume.pdf`;

    try {
      await insforge.storage.from("resumes").remove(filePath);

      const blob = new Blob([new Uint8Array(pdfBuffer)], { type: "application/pdf" });
      const { error: uploadError } = await insforge.storage
        .from("resumes")
        .upload(filePath, blob);

      if (!uploadError) {
        const publicUrl = insforge.storage.from("resumes").getPublicUrl(filePath);
        await insforge.database
          .from("profiles")
          .update({ resume_pdf_url: publicUrl })
          .eq("id", user.id);
      }
    } catch (storageError) {
      console.error("[api/resume/generate] storage upload failed:", storageError);
    }

    const posthog = getPostHogClient();
    posthog.capture({
      distinctId: user.id,
      event: "resume_generated",
    });
    await shutdownPostHog();

    return new Response(arrayBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="resume.pdf"',
      },
    });
  } catch (error) {
    console.error("[api/resume/generate]", error);
    return NextResponse.json(
      { success: false, error: "Failed to generate resume" },
      { status: 500 },
    );
  }
}
