"use client";

import { useState } from "react";
import type { Profile, WorkExperience } from "@/types";

type ProfileFormProps = {
  profile: Profile;
  onSave: (profile: Partial<Profile>) => Promise<void>;
  onClear: () => void;
  isSaving: boolean;
};

const EMPTY_WORK_EXP: WorkExperience = {
  company: "",
  title: "",
  start_date: "",
  end_date: null,
  currently_working: false,
  responsibilities: "",
};

export function ProfileForm({ profile, onSave, onClear, isSaving }: ProfileFormProps) {
  const [formData, setFormData] = useState<Partial<Profile>>(profile);
  const [skillInput, setSkillInput] = useState("");
  const [industryInput, setIndustryInput] = useState("");

  const updateField = <K extends keyof Profile>(
    field: K,
    value: Profile[K],
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const addSkill = () => {
    if (skillInput.trim() && formData.skills) {
      updateField("skills", [...formData.skills, skillInput.trim()]);
      setSkillInput("");
    }
  };

  const removeSkill = (skill: string) => {
    updateField(
      "skills",
      formData.skills?.filter((s) => s !== skill) || [],
    );
  };

  const addIndustry = () => {
    if (industryInput.trim() && formData.industries) {
      updateField("industries", [
        ...formData.industries,
        industryInput.trim(),
      ]);
      setIndustryInput("");
    }
  };

  const removeIndustry = (industry: string) => {
    updateField(
      "industries",
      formData.industries?.filter((i) => i !== industry) || [],
    );
  };

  const addWorkExperience = () => {
    updateField("work_experience", [
      ...(formData.work_experience || []),
      { ...EMPTY_WORK_EXP },
    ]);
  };

  const updateWorkExperience = (
    index: number,
    field: keyof WorkExperience,
    value: string | boolean | null,
  ) => {
    const updated = [...(formData.work_experience || [])];
    updated[index] = { ...updated[index], [field]: value };
    updateField("work_experience", updated);
  };

  const removeWorkExperience = (index: number) => {
    updateField(
      "work_experience",
      formData.work_experience?.filter((_, i) => i !== index) || [],
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await onSave(formData);
    } catch {
      // Errors are handled by the parent via saveError state
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="bg-surface rounded-2xl border border-border p-6 shadow-sm">
        <h2 className="text-base font-semibold text-text-primary mb-1">
          Profile Information
        </h2>
        <p className="text-sm text-text-secondary mb-6">
          This context is used to accurately represent you in agent
          interactions.
        </p>

        {/* Personal Info */}
        <div className="mb-8">
          <h3 className="text-sm font-semibold text-text-primary mb-4">
            Personal Info
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-text-secondary uppercase mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={formData.full_name || ""}
                onChange={(e) => updateField("full_name", e.target.value)}
                className="w-full px-3 py-2 bg-surface border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:ring-1 focus:ring-accent focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary uppercase mb-1">
                Email
              </label>
              <input
                type="email"
                value={formData.email || ""}
                onChange={(e) => updateField("email", e.target.value)}
                className="w-full px-3 py-2 bg-surface border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:ring-1 focus:ring-accent focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary uppercase mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                value={formData.phone || ""}
                onChange={(e) => updateField("phone", e.target.value)}
                placeholder="+1 (555) 000-0000"
                className="w-full px-3 py-2 bg-surface border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:ring-1 focus:ring-accent focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary uppercase mb-1">
                Location
              </label>
              <input
                type="text"
                value={formData.location || ""}
                onChange={(e) => updateField("location", e.target.value)}
                placeholder="City, Country"
                className="w-full px-3 py-2 bg-surface border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:ring-1 focus:ring-accent focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary uppercase mb-1">
                LinkedIn URL
              </label>
              <input
                type="url"
                value={formData.linkedin_url || ""}
                onChange={(e) => updateField("linkedin_url", e.target.value)}
                placeholder="https://linkedin.com/in/username"
                className="w-full px-3 py-2 bg-surface border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:ring-1 focus:ring-accent focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary uppercase mb-1">
                Portfolio / GitHub
              </label>
              <input
                type="url"
                value={formData.portfolio_url || ""}
                onChange={(e) => updateField("portfolio_url", e.target.value)}
                placeholder="https://github.com/username"
                className="w-full px-3 py-2 bg-surface border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:ring-1 focus:ring-accent focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary uppercase mb-1">
                Work Authorization
              </label>
              <select
                value={formData.work_authorization || ""}
                onChange={(e) =>
                  updateField(
                    "work_authorization",
                    e.target.value as Profile["work_authorization"],
                  )
                }
                className="w-full px-3 py-2 bg-surface border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:ring-1 focus:ring-accent focus:border-accent"
              >
                <option value="">Select</option>
                <option value="citizen">Citizen</option>
                <option value="permanent_resident">Permanent Resident</option>
                <option value="visa_required">Visa Required</option>
              </select>
            </div>
          </div>
        </div>

        {/* Professional Info */}
        <div className="mb-8">
          <h3 className="text-sm font-semibold text-text-primary mb-4">
            Professional Info
          </h3>
          <div className="mb-4">
            <label className="block text-xs font-medium text-text-secondary uppercase mb-1">
              Current/Recent Job Title
            </label>
            <input
              type="text"
              value={formData.current_title || ""}
              onChange={(e) => updateField("current_title", e.target.value)}
              className="w-full px-3 py-2 bg-surface border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:ring-1 focus:ring-accent focus:border-accent"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-text-secondary uppercase mb-1">
                Experience Level
              </label>
              <select
                value={formData.experience_level || ""}
                onChange={(e) =>
                  updateField(
                    "experience_level",
                    e.target.value as Profile["experience_level"],
                  )
                }
                className="w-full px-3 py-2 bg-surface border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:ring-1 focus:ring-accent focus:border-accent"
              >
                <option value="">Select</option>
                <option value="junior">Junior</option>
                <option value="mid">Mid</option>
                <option value="senior">Senior</option>
                <option value="lead">Lead</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary uppercase mb-1">
                Years of Experience
              </label>
              <input
                type="number"
                value={formData.years_experience || ""}
                onChange={(e) =>
                  updateField("years_experience", parseInt(e.target.value) || null)
                }
                min="0"
                max="50"
                className="w-full px-3 py-2 bg-surface border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:ring-1 focus:ring-accent focus:border-accent"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="block text-xs font-medium text-text-secondary uppercase mb-1">
              Skills
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addSkill();
                  }
                }}
                placeholder="Add a skill"
                className="flex-1 px-3 py-2 bg-surface border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:ring-1 focus:ring-accent focus:border-accent"
              />
              <button
                type="button"
                onClick={addSkill}
                className="px-4 py-2 border border-border text-text-primary text-sm font-medium rounded-lg hover:bg-surface-secondary transition-colors"
              >
                Add
              </button>
            </div>
            {formData.skills && formData.skills.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full bg-success-lightest text-success-foreground"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => removeSkill(skill)}
                      className="hover:text-success-dark"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4">
            <label className="block text-xs font-medium text-text-secondary uppercase mb-1">
              Industries Worked In (Optional)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={industryInput}
                onChange={(e) => setIndustryInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addIndustry();
                  }
                }}
                placeholder="E.g. FinTech, Healthcare"
                className="flex-1 px-3 py-2 bg-surface border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:ring-1 focus:ring-accent focus:border-accent"
              />
              <button
                type="button"
                onClick={addIndustry}
                className="px-4 py-2 border border-border text-text-primary text-sm font-medium rounded-lg hover:bg-surface-secondary transition-colors"
              >
                Add
              </button>
            </div>
            {formData.industries && formData.industries.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.industries.map((industry) => (
                  <span
                    key={industry}
                    className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full bg-success-lightest text-success-foreground"
                  >
                    {industry}
                    <button
                      type="button"
                      onClick={() => removeIndustry(industry)}
                      className="hover:text-success-dark"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Work Experience */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-text-primary">
              Work Experience
            </h3>
            <button
              type="button"
              onClick={addWorkExperience}
              className="text-sm font-medium text-accent hover:text-accent-dark transition-colors"
            >
              + Add role
            </button>
          </div>

          {formData.work_experience && formData.work_experience.length > 0 ? (
            <div className="space-y-4">
              {formData.work_experience.map((exp, index) => (
                <div
                  key={index}
                  className="border border-border rounded-xl p-4"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-text-secondary uppercase mb-1">
                        Company Name
                      </label>
                      <input
                        type="text"
                        value={exp.company}
                        onChange={(e) =>
                          updateWorkExperience(index, "company", e.target.value)
                        }
                        className="w-full px-3 py-2 bg-surface border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:ring-1 focus:ring-accent focus:border-accent"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-text-secondary uppercase mb-1">
                        Job Title
                      </label>
                      <input
                        type="text"
                        value={exp.title}
                        onChange={(e) =>
                          updateWorkExperience(index, "title", e.target.value)
                        }
                        className="w-full px-3 py-2 bg-surface border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:ring-1 focus:ring-accent focus:border-accent"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-text-secondary uppercase mb-1">
                        Start Date
                      </label>
                      <input
                        type="month"
                        value={exp.start_date}
                        onChange={(e) =>
                          updateWorkExperience(
                            index,
                            "start_date",
                            e.target.value,
                          )
                        }
                        className="w-full px-3 py-2 bg-surface border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:ring-1 focus:ring-accent focus:border-accent"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-text-secondary uppercase mb-1">
                        End Date
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="month"
                          value={exp.end_date || ""}
                          onChange={(e) =>
                            updateWorkExperience(
                              index,
                              "end_date",
                              e.target.value || null,
                            )
                          }
                          disabled={exp.currently_working}
                          className="flex-1 px-3 py-2 bg-surface border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:ring-1 focus:ring-accent focus:border-accent disabled:bg-surface-secondary disabled:text-text-muted"
                        />
                        <label className="flex items-center gap-1 text-xs text-text-secondary whitespace-nowrap">
                          <input
                            type="checkbox"
                            checked={exp.currently_working}
                            onChange={(e) =>
                              updateWorkExperience(
                                index,
                                "currently_working",
                                e.target.checked,
                              )
                            }
                            className="rounded border-border text-accent focus:ring-accent"
                          />
                          Currently working here
                        </label>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4">
                    <label className="block text-xs font-medium text-text-secondary uppercase mb-1">
                      Key Responsibilities
                    </label>
                    <textarea
                      value={exp.responsibilities}
                      onChange={(e) =>
                        updateWorkExperience(
                          index,
                          "responsibilities",
                          e.target.value,
                        )
                      }
                      rows={3}
                      className="w-full px-3 py-2 bg-surface border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:ring-1 focus:ring-accent focus:border-accent resize-none"
                    />
                  </div>
                  {formData.work_experience && formData.work_experience.length > 1 && (
                    <div className="mt-3 flex justify-end">
                      <button
                        type="button"
                        onClick={() => removeWorkExperience(index)}
                        className="text-xs font-medium text-error hover:text-error/80 transition-colors"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-text-muted">
              No work experience added yet. Click &quot;+ Add role&quot; to add
              your work history.
            </p>
          )}
        </div>

        {/* Education */}
        <div className="mb-8">
          <h3 className="text-sm font-semibold text-text-primary mb-4">
            Education
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-text-secondary uppercase mb-1">
                Highest Degree
              </label>
              <select
                value={formData.education?.degree || ""}
                onChange={(e) =>
                  updateField("education", {
                    degree: e.target.value || null,
                    field: formData.education?.field || null,
                    institution: formData.education?.institution || null,
                    graduation_year: formData.education?.graduation_year || null,
                  })
                }
                className="w-full px-3 py-2 bg-surface border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:ring-1 focus:ring-accent focus:border-accent"
              >
                <option value="">Select</option>
                <option value="high_school">High School</option>
                <option value="associate">Associate</option>
                <option value="bachelor">Bachelor&apos;s</option>
                <option value="master">Master&apos;s</option>
                <option value="phd">PhD</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary uppercase mb-1">
                Field of Study
              </label>
              <input
                type="text"
                value={formData.education?.field || ""}
                onChange={(e) =>
                  updateField("education", {
                    degree: formData.education?.degree || null,
                    field: e.target.value || null,
                    institution: formData.education?.institution || null,
                    graduation_year: formData.education?.graduation_year || null,
                  })
                }
                className="w-full px-3 py-2 bg-surface border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:ring-1 focus:ring-accent focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary uppercase mb-1">
                Institution Name
              </label>
              <input
                type="text"
                value={formData.education?.institution || ""}
                onChange={(e) =>
                  updateField("education", {
                    degree: formData.education?.degree || null,
                    field: formData.education?.field || null,
                    institution: e.target.value || null,
                    graduation_year: formData.education?.graduation_year || null,
                  })
                }
                placeholder="E.g. State University"
                className="w-full px-3 py-2 bg-surface border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:ring-1 focus:ring-accent focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary uppercase mb-1">
                Graduation Year
              </label>
              <input
                type="number"
                value={formData.education?.graduation_year || ""}
                onChange={(e) =>
                  updateField("education", {
                    degree: formData.education?.degree || null,
                    field: formData.education?.field || null,
                    institution: formData.education?.institution || null,
                    graduation_year: parseInt(e.target.value) || null,
                  })
                }
                placeholder="YYYY"
                min="1950"
                max="2030"
                className="w-full px-3 py-2 bg-surface border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:ring-1 focus:ring-accent focus:border-accent"
              />
            </div>
          </div>
        </div>

        {/* Job Preferences */}
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-text-primary mb-4">
            Job Preferences
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-text-secondary uppercase mb-1">
                Job Titles Seeking
              </label>
              <input
                type="text"
                value={formData.job_titles_seeking?.join(", ") || ""}
                onChange={(e) =>
                  updateField(
                    "job_titles_seeking",
                    e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  )
                }
                placeholder="Frontend Engineer, React Developer"
                className="w-full px-3 py-2 bg-surface border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:ring-1 focus:ring-accent focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary uppercase mb-1">
                Remote Preference
              </label>
              <select
                value={formData.remote_preference || ""}
                onChange={(e) =>
                  updateField(
                    "remote_preference",
                    e.target.value as Profile["remote_preference"],
                  )
                }
                className="w-full px-3 py-2 bg-surface border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:ring-1 focus:ring-accent focus:border-accent"
              >
                <option value="">Select</option>
                <option value="remote">Remote</option>
                <option value="onsite">Onsite</option>
                <option value="hybrid">Hybrid</option>
                <option value="any">Any</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary uppercase mb-1">
                Salary Expectation (Optional)
              </label>
              <input
                type="text"
                value={formData.salary_expectation || ""}
                onChange={(e) =>
                  updateField("salary_expectation", e.target.value)
                }
                placeholder="E.g. $120k+"
                className="w-full px-3 py-2 bg-surface border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:ring-1 focus:ring-accent focus:border-accent"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-text-secondary uppercase mb-1">
                Preferred Locations (Optional)
              </label>
              <input
                type="text"
                value={formData.preferred_locations?.join(", ") || ""}
                onChange={(e) =>
                  updateField(
                    "preferred_locations",
                    e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  )
                }
                placeholder="E.g. New York, London"
                className="w-full px-3 py-2 bg-surface border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:ring-1 focus:ring-accent focus:border-accent"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-center gap-3">
        <button
          type="submit"
          disabled={isSaving}
          className="flex-1 px-6 py-3 bg-accent text-accent-foreground text-sm font-medium rounded-lg hover:bg-accent-dark transition-colors disabled:opacity-50"
        >
          {isSaving ? (
            <span className="flex items-center justify-center gap-2">
              <div className="w-4 h-4 border-2 border-accent-foreground border-t-transparent rounded-full animate-spin" />
              Saving...
            </span>
          ) : (
            "Save Profile"
          )}
        </button>
        <button
          type="button"
          onClick={onClear}
          disabled={isSaving}
          className="px-4 py-3 border border-border text-text-secondary text-sm font-medium rounded-lg hover:bg-surface-secondary hover:text-error transition-colors disabled:opacity-50"
        >
          Clear Profile
        </button>
      </div>
    </form>
  );
}
