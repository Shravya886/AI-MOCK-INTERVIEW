"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  LoaderCircle,
  FileText,
  Upload,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { useRouter } from "next/navigation";

const AddNewInterview = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [jobPosition, setJobPosition] = useState("");
  const [jobDesc, setJobDesc] = useState("");
  const [jobExperience, setJobExperience] = useState("");
  const [interviewCategory, setInterviewCategory] = useState("technical");
  const [difficulty, setDifficulty] = useState("intermediate");
  const [questionCount, setQuestionCount] = useState("5");
  const [resume, setResume] = useState(null);

  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState("");
  const [analysis, setAnalysis] = useState(null);

  const router = useRouter();

  const clearForm = () => {
    setJobPosition("");
    setJobDesc("");
    setJobExperience("");
    setInterviewCategory("technical");
    setDifficulty("intermediate");
    setQuestionCount("5");
    setResume(null);
    setError("");
    setAnalysis(null);
  };

  const handleResumeChange = (e) => {
    const file = e.target.files?.[0];

    setError("");
    setAnalysis(null);

    if (!file) {
      setResume(null);
      return;
    }

    if (file.type !== "application/pdf") {
      setError("Please upload your resume as a PDF file.");
      e.target.value = "";
      setResume(null);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Your resume must be smaller than 5 MB.");
      e.target.value = "";
      setResume(null);
      return;
    }

    setResume(file);
  };

  const analyzeResume = async () => {
    setError("");

    if (!jobPosition.trim() || !jobDesc.trim()) {
      setError("Enter the job role and job description first.");
      return;
    }

    if (!resume) {
      setError("Please upload your resume PDF first.");
      return;
    }

    setAnalyzing(true);

    try {
      const formData = new FormData();

      formData.append("resume", resume);
      formData.append("jobPosition", jobPosition);
      formData.append("jobDesc", jobDesc);

      const response = await fetch("/api/resume-analysis", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Resume analysis failed. Please try again.");
        return;
      }

      setAnalysis(data.analysis);
    } catch (err) {
      console.error("Resume analysis request failed:", err);
      setError("Unable to analyze your resume. Please try again.");
    } finally {
      setAnalyzing(false);
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!jobPosition.trim() || !jobDesc.trim() || jobExperience === "") {
      setError("Please complete all required job details.");
      return;
    }

    if (resume && !analysis) {
      setError("Please analyze your uploaded resume before starting.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/interviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          jobPosition,
          jobDesc,
          jobExperience,
          interviewCategory,
          difficulty,
          questionCount: Number(questionCount),
          resumeId: analysis?.resumeId ?? null,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to create interview. Please try again.");
        return;
      }

      setOpenDialog(false);
      clearForm();

      router.push("/dashboard/interview/" + data.mockId);
    } catch (err) {
      console.error("Interview creation failed:", err);
      setError("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button
        type="button"
        className="group w-full rounded-2xl border-2 border-dashed border-slate-300 bg-white p-8 text-center transition hover:border-indigo-400 hover:bg-indigo-50/50"
        onClick={() => setOpenDialog(true)}
      >
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700 transition group-hover:scale-105">
          <Sparkles size={24} />
        </div>

        <h2 className="text-lg font-semibold text-slate-900">
          Create New Interview
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Analyze your resume and prepare for your target job.
        </p>
      </button>

      <Dialog
        open={openDialog}
        onOpenChange={(open) => {
          setOpenDialog(open);

          if (!open && !loading && !analyzing) {
            clearForm();
          }
        }}
      >
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl">
              Prepare for Your Next Interview
            </DialogTitle>

            <DialogDescription>
              Enter the job details and optionally upload your resume to
              check how well it matches the role.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={onSubmit} className="space-y-5">
            {error && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-800">
                Job Role / Position
              </label>

              <Input
                placeholder="e.g. Full Stack Developer"
                value={jobPosition}
                required
                onChange={(e) => {
                  setJobPosition(e.target.value);
                  setAnalysis(null);
                  setError("");
                }}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-800">
                Job Description
              </label>

              <Textarea
                placeholder="Paste the job description, required skills, and responsibilities..."
                className="min-h-32"
                value={jobDesc}
                required
                onChange={(e) => {
                  setJobDesc(e.target.value);
                  setAnalysis(null);
                  setError("");
                }}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-800">
                Years of Experience
              </label>

              <Input
                type="number"
                placeholder="e.g. 0"
                min="0"
                max="50"
                value={jobExperience}
                required
                onChange={(e) => setJobExperience(e.target.value)}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-800">
                  Interview Category
                </label>
                <select
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                  value={interviewCategory}
                  onChange={(e) => setInterviewCategory(e.target.value)}
                >
                  <option value="technical">Technical</option>
                  <option value="hr">HR</option>
                  <option value="behavioral">Behavioral</option>
                  <option value="aptitude">Aptitude</option>
                  <option value="custom">Custom</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-800">
                  Difficulty
                </label>
                <select
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-800">
                  Number of Questions
                </label>
                <select
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                  value={questionCount}
                  onChange={(e) => setQuestionCount(e.target.value)}
                >
                  {[3, 5, 7, 10].map((count) => (
                    <option key={count} value={count}>
                      {count}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="mb-3 flex items-center gap-2">
                <FileText className="text-indigo-600" size={21} />

                <div>
                  <h3 className="font-semibold text-slate-900">
                    Resume–Job Match Analysis
                  </h3>

                  <p className="text-xs text-slate-500">
                    Optional PDF upload · Maximum 5 MB
                  </p>
                </div>
              </div>

              <label className="flex cursor-pointer flex-col items-center rounded-lg border-2 border-dashed border-slate-300 bg-white p-5 text-center transition hover:border-indigo-400">
                <Upload size={24} className="mb-2 text-indigo-600" />

                <span className="text-sm font-medium text-slate-700">
                  {resume ? resume.name : "Choose your resume PDF"}
                </span>

                <span className="mt-1 text-xs text-slate-500">
                  PDF files only
                </span>

                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  className="sr-only"
                  onChange={handleResumeChange}
                />
              </label>

              {resume && (
                <Button
                  type="button"
                  className="mt-3 w-full"
                  variant="outline"
                  onClick={analyzeResume}
                  disabled={analyzing || loading}
                >
                  {analyzing ? (
                    <>
                      <LoaderCircle className="mr-2 animate-spin" size={18} />
                      Analyzing Resume...
                    </>
                  ) : (
                    "Analyze Resume"
                  )}
                </Button>
              )}
            </div>

            {analysis && (
              <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-slate-900">
                      Your Match Report
                    </h3>

                    <p className="max-w-md text-xs text-slate-500">
                      Required skills count twice as much as preferred skills;
                      partial matches receive half credit. This measures resume
                      evidence, not your actual ability.
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-3xl font-bold text-indigo-700">
                      {analysis.matchScore === null
                        ? "N/A"
                        : `${analysis.matchScore}%`}
                    </p>

                    <p className="text-sm text-slate-500">
                      {analysis.matchLevel} Match
                    </p>
                  </div>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-indigo-600 transition-all"
                    style={{
                      width: `${
                        analysis.matchScore === null
                          ? 0
                          : Math.min(100, Math.max(0, analysis.matchScore))
                      }%`,
                    }}
                  />
                </div>

                <div
                  role="status"
                  className={`flex gap-3 rounded-lg border p-3 ${
                    analysis.matchScore === null
                      ? "border-slate-200 bg-slate-50 text-slate-800"
                      : analysis.matchScore < 50
                      ? "border-amber-200 bg-amber-50 text-amber-900"
                      : "border-emerald-200 bg-emerald-50 text-emerald-900"
                  }`}
                >
                  {analysis.matchScore === null ? null : analysis.matchScore < 50 ? (
                    <AlertTriangle className="mt-0.5 shrink-0" size={20} />
                  ) : (
                    <CheckCircle2 className="mt-0.5 shrink-0" size={20} />
                  )}

                  <p className="text-sm">{analysis.alert}</p>
                </div>

                <div>
                  <h4 className="mb-2 font-semibold text-slate-800">
                    Matching Skills
                  </h4>

                  {analysis.matchingSkills.length ? (
                    <ul className="list-inside list-disc space-y-1 text-sm text-slate-600">
                      {analysis.matchingSkills.map((skill, index) => (
                        <li key={index}>{skill}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-slate-500">
                      No clear matching skills were identified.
                    </p>
                  )}
                </div>

                {analysis.partiallyMatchingSkills?.length > 0 && (
                  <div>
                    <h4 className="mb-2 font-semibold text-slate-800">
                      Partially Matching Skills
                    </h4>
                    <ul className="list-inside list-disc space-y-1 text-sm text-slate-600">
                      {analysis.partiallyMatchingSkills.map((skill, index) => (
                        <li key={index}>{skill}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {analysis.candidateProfile && (
                  <div className="space-y-2 border-t border-slate-200 pt-4">
                    <h4 className="font-semibold text-slate-800">
                      Extracted Resume Profile
                    </h4>
                    {analysis.candidateProfile.name && (
                      <p className="text-sm text-slate-700">
                        <strong>Candidate:</strong> {analysis.candidateProfile.name}
                      </p>
                    )}
                    <p className="text-sm text-slate-700">
                      <strong>Experience level:</strong>{" "}
                      {analysis.candidateProfile.experienceLevel || "Not identified"}
                    </p>
                    {analysis.candidateProfile.summary && (
                      <p className="text-sm text-slate-600">
                        {analysis.candidateProfile.summary}
                      </p>
                    )}
                    {analysis.candidateProfile.technicalSkills.length > 0 && (
                      <p className="text-sm text-slate-700">
                        <strong>Technical skills:</strong>{" "}
                        {analysis.candidateProfile.technicalSkills.join(", ")}
                      </p>
                    )}
                    {analysis.candidateProfile.softSkills.length > 0 && (
                      <p className="text-sm text-slate-700">
                        <strong>Soft skills:</strong>{" "}
                        {analysis.candidateProfile.softSkills.join(", ")}
                      </p>
                    )}
                    {analysis.candidateProfile.education.length > 0 && (
                      <p className="text-sm text-slate-700">
                        <strong>Education:</strong>{" "}
                        {analysis.candidateProfile.education.join("; ")}
                      </p>
                    )}
                    {analysis.candidateProfile.certifications.length > 0 && (
                      <p className="text-sm text-slate-700">
                        <strong>Certifications:</strong>{" "}
                        {analysis.candidateProfile.certifications.join(", ")}
                      </p>
                    )}
                  </div>
                )}

                <div>
                  <h4 className="mb-2 font-semibold text-slate-800">
                    Requirements Not Clearly Shown
                  </h4>

                  {analysis.missingRequirements.length ? (
                    <ul className="list-inside list-disc space-y-1 text-sm text-slate-600">
                      {analysis.missingRequirements.map((item, index) => (
                        <li key={index}>{item}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-slate-500">
                      No major gaps were identified by the analysis.
                    </p>
                  )}

                  <p className="mt-2 text-xs text-slate-500">
                    These requirements may be absent from your resume; this
                    does not necessarily mean you lack the skills.
                  </p>
                </div>

                <div>
                  <h4 className="mb-2 font-semibold text-slate-800">
                    Resume Improvement Suggestions
                  </h4>

                  <ul className="list-inside list-disc space-y-1 text-sm text-slate-600">
                    {analysis.improvements.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>

                {analysis.strengths.length > 0 && (
                  <div>
                    <h4 className="mb-2 font-semibold text-slate-800">
                      Your Strengths
                    </h4>

                    <ul className="list-inside list-disc space-y-1 text-sm text-slate-600">
                      {analysis.strengths.map((item, index) => (
                        <li key={index}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            )}

            <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setOpenDialog(false);
                  clearForm();
                }}
                disabled={loading || analyzing}
              >
                Cancel
              </Button>

              <Button type="submit" disabled={loading || analyzing}>
                {loading ? (
                  <>
                    <LoaderCircle className="mr-2 animate-spin" size={18} />
                    Generating Interview...
                  </>
                ) : (
                  "Start Interview"
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AddNewInterview;