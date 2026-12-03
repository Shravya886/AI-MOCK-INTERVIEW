"use client";

import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@clerk/nextjs";

const SavedResumeProfiles = () => {
  const { isLoaded, isSignedIn } = useAuth();
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      setError("Sign in to view saved resume analyses.");
      setLoading(false);
      return;
    }

    let active = true;

    const loadResumes = async () => {
      try {
        const response = await fetch("/api/resume-analysis");
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || "Unable to load saved resume profiles.");
        }
        if (active) setResumes(data);
      } catch (loadError) {
        if (active) {
          setError(loadError.message || "Unable to load saved resume profiles.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadResumes();
    return () => {
      active = false;
    };
  }, [isLoaded, isSignedIn]);

  const deleteResume = async (resumeId) => {
    setError("");
    setDeletingId(resumeId);
    try {
      const response = await fetch("/api/resume-analysis", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeId }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Unable to delete this resume profile.");
      }
      setResumes((saved) => saved.filter((resume) => resume.id !== resumeId));
    } catch (deleteError) {
      setError(deleteError.message || "Unable to delete this resume profile.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">
          Saved Resume Analyses
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          Review or remove saved structured analyses. Uploaded PDF files and raw
          resume text are not retained.
        </p>
      </div>
      {error && (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}
      {loading ? (
        <p className="mt-4 text-sm text-slate-500">Loading saved analyses...</p>
      ) : resumes.length === 0 ? (
        <p className="mt-4 text-sm text-slate-500">
          No saved resume analyses yet. Analyze a resume while creating an
          interview to save its structured profile.
        </p>
      ) : (
        <ul className="mt-5 grid gap-4 md:grid-cols-2">
          {resumes.map((resume) => {
            const profile = resume.analysis?.candidateProfile;
            const job = resume.analysis?.jobRequirements;

            return (
              <li
                key={resume.id}
                className="rounded-xl border border-slate-200 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate font-semibold text-slate-900">
                      {resume.originalFileName}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">
                      {job?.title || "Resume profile"}
                      {profile?.experienceLevel
                        ? ` · ${profile.experienceLevel}`
                        : ""}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={deletingId === resume.id}
                    onClick={() => deleteResume(resume.id)}
                    aria-label={`Delete saved analysis for ${resume.originalFileName}`}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    {deletingId === resume.id ? "Deleting..." : "Delete"}
                  </Button>
                </div>
                {typeof resume.analysis?.matchScore === "number" && (
                  <p className="mt-3 text-sm text-indigo-800">
                    Skills match for this role:{" "}
                    <strong>{resume.analysis.matchScore}%</strong>
                  </p>
                )}
                {profile?.summary && (
                  <p className="mt-2 line-clamp-3 text-sm text-slate-600">
                    {profile.summary}
                  </p>
                )}
                <p className="mt-3 text-xs text-slate-400">
                  Saved{" "}
                  {resume.createdAt
                    ? new Date(resume.createdAt).toLocaleDateString()
                    : "date unavailable"}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};

export default SavedResumeProfiles;
