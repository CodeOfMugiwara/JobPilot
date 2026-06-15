"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { insforge } from "@/lib/insforge-client";
import { setAccessTokenCookie } from "@/lib/auth-cookie";
import { Navbar } from "@/components/layout/Navbar";
import { CompletionIndicator } from "@/components/profile/CompletionIndicator";
import { ResumeUpload } from "@/components/profile/ResumeUpload";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { saveProfile } from "@/actions/profile";
import { uploadResume } from "@/actions/resume";
import type { Profile } from "@/types";

const REQUIRED_FIELDS = [
  "full_name",
  "email",
  "phone",
  "location",
  "current_title",
  "experience_level",
  "years_experience",
  "skills",
  "work_authorization",
] as const;

const FIELD_LABELS: Record<string, string> = {
  phone: "PHONE",
  location: "LOCATION",
  education: "EDUCATION",
  skills: "SKILLS",
  current_title: "JOB TITLE",
  experience_level: "EXPERIENCE LEVEL",
  years_experience: "YEARS",
  work_authorization: "AUTHORIZATION",
};

function calculateCompletion(profile: Partial<Profile>): {
  percentage: number;
  missingFields: string[];
} {
  const missing: string[] = [];

  for (const field of REQUIRED_FIELDS) {
    const value = profile[field];
    if (
      value === null ||
      value === undefined ||
      value === "" ||
      (Array.isArray(value) && value.length === 0)
    ) {
      missing.push(FIELD_LABELS[field] || field.toUpperCase());
    }
  }

  if (
    !profile.education?.degree ||
    !profile.education?.field ||
    !profile.education?.institution
  ) {
    missing.push("EDUCATION");
  }

  const total = REQUIRED_FIELDS.length + 1;
  const filled = total - missing.length;
  const percentage = Math.round((filled / total) * 100);

  return { percentage, missingFields: [...new Set(missing)] };
}

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Partial<Profile> | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [profileVersion, setProfileVersion] = useState(0);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const {
          data: { user },
        } = await insforge.auth.getCurrentUser();
        if (!user) {
          router.push("/login");
          return;
        }

        const headers = insforge.getHttpClient().getHeaders();
        const authHeader = headers["Authorization"];
        if (authHeader) {
          setAccessTokenCookie(authHeader.replace("Bearer ", ""));
        }

        const { data } = await insforge.database
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .single();

        if (data) {
          setProfile(data);
        } else {
          setProfile({
            id: user.id,
            email: user.email || "",
            skills: [],
            industries: [],
            work_experience: [],
            education: {
              degree: null,
              field: null,
              institution: null,
              graduation_year: null,
            },
            job_titles_seeking: [],
            preferred_locations: [],
            is_complete: false,
          });
        }
      } catch (error) {
        console.error("[profile/page]", error);
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [router]);

  const handleSave = async (updatedProfile: Partial<Profile>) => {
    setIsSaving(true);
    setSaveError(null);
    setSaveSuccess(false);
    try {
      const result = await saveProfile(updatedProfile);

      if (result.success) {
        setProfile((prev) => ({ ...prev, ...updatedProfile }));
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      } else {
        setSaveError(result.error || "Failed to save profile");
      }
    } catch (e) {
      console.error("[profile/save]", e);
      setSaveError("An unexpected error occurred");
    } finally {
      setIsSaving(false);
    }
  };

  const handleResumeUpload = async (file: File) => {
    if (!profile?.id) return;

    setIsUploading(true);
    try {
      const result = await uploadResume(file);

      if (result.success && result.url) {
        setProfile((prev) => ({ ...prev, resume_pdf_url: result.url }));
      }
    } finally {
      setIsUploading(false);
    }
  };

  const handleExtractFromResume = async () => {
    setIsExtracting(true);
    try {
      const response = await fetch("/api/resume/extract", {
        method: "POST",
      });

      const result = await response.json();

      if (result.success && result.data) {
        setProfile((prev) => ({ ...prev, ...result.data }));
        setProfileVersion((v) => v + 1);
      }
    } catch {
      console.error("[profile/extract]");
    } finally {
      setIsExtracting(false);
    }
  };

  const handleClearProfile = async () => {
    if (!profile?.id) return;
    setIsSaving(true);
    setSaveError(null);
    setSaveSuccess(false);
    try {
      const blank: Partial<Profile> = {
        id: profile.id,
        full_name: null,
        email: profile.email,
        phone: null,
        location: null,
        current_title: null,
        experience_level: null,
        years_experience: null,
        skills: [],
        industries: [],
        work_experience: [],
        education: {
          degree: null,
          field: null,
          institution: null,
          graduation_year: null,
        },
        job_titles_seeking: [],
        remote_preference: null,
        preferred_locations: [],
        salary_expectation: null,
        cover_letter_tone: null,
        linkedin_url: null,
        portfolio_url: null,
        work_authorization: null,
        is_complete: false,
      };
      const result = await saveProfile(blank);
      if (result.success) {
        setProfile((prev) => ({ ...prev, ...blank }));
        setProfileVersion((v) => v + 1);
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      } else {
        setSaveError(result.error || "Failed to clear profile");
      }
    } catch {
      setSaveError("An unexpected error occurred");
    } finally {
      setIsSaving(false);
    }
  };

  const handleGenerateResume = async () => {
    setIsGenerating(true);
    try {
      const response = await fetch("/api/resume/generate", {
        method: "POST",
      });

      if (!response.ok) {
        console.error("[profile/generate]");
        return;
      }

      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = "resume.pdf";
      a.click();
      URL.revokeObjectURL(blobUrl);
    } finally {
      setIsGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  const { percentage, missingFields } = profile
    ? calculateCompletion(profile)
    : { percentage: 0, missingFields: [] };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <div className="flex-1 max-w-[1200px] mx-auto w-full px-8 py-8 space-y-6">
        <CompletionIndicator
          percentage={percentage}
          missingFields={missingFields}
        />

        <ResumeUpload
          onResumeUpload={handleResumeUpload}
          onGenerateResume={handleGenerateResume}
          onExtractFromResume={handleExtractFromResume}
          isUploading={isUploading}
          isGenerating={isGenerating}
          isExtracting={isExtracting}
          resumeUrl={profile?.resume_pdf_url ?? null}
        />

        {saveSuccess && (
          <div className="flex items-center justify-between bg-success/10 border border-success/30 rounded-xl p-4 text-sm text-success">
            Profile saved successfully.
          </div>
        )}

        {saveError && (
          <div className="bg-error/10 border border-error/30 rounded-xl p-4 text-sm text-error">
            {saveError}
          </div>
        )}

        {profile && (
          <ProfileForm
            key={`${profile.id}-${profileVersion}`}
            profile={profile as Profile}
            onSave={handleSave}
            onClear={handleClearProfile}
            isSaving={isSaving}
          />
        )}
      </div>
    </div>
  );
}
