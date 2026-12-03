"use client";

import React, { useEffect, useMemo, useState } from "react";
import InterviewItemCard from "./InterviewItemCard";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@clerk/nextjs";

const InterviewList = () => {
  const { isLoaded, isSignedIn } = useAuth();
  const [interviewList, setInterviewList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      setError("Sign in to view your interview history.");
      setLoading(false);
      return;
    }

    let active = true;
    const fetchInterviews = async () => {
      try {
        const response = await fetch("/api/interviews/list");
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || "Failed to fetch interview history.");
        }
        if (active) setInterviewList(data);
      } catch (fetchError) {
        if (active) {
          setError(fetchError.message || "Unable to load interview history.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchInterviews();
    return () => {
      active = false;
    };
  }, [isLoaded, isSignedIn]);

  const progress = useMemo(() => {
    const scored = interviewList.filter((item) => item.answerCount > 0);
    const recent = scored.slice(0, 3);
    const previous = scored.slice(3, 6);
    const average = (items) =>
      items.length
        ? items.reduce((total, item) => total + item.averageRating, 0) /
          items.length
        : null;

    return {
      interviewCount: interviewList.length,
      answerCount: interviewList.reduce(
        (total, item) => total + item.answerCount,
        0
      ),
      recentAverage: average(recent),
      previousAverage: average(previous),
    };
  }, [interviewList]);

  const scoreChange =
    progress.recentAverage !== null && progress.previousAverage !== null
      ? progress.recentAverage - progress.previousAverage
      : null;

  return (
    <div>
      <h2 className="font-medium text-xl">Previous Mock Interviews</h2>
      {error && (
        <p
          role="alert"
          className="my-3 rounded-lg bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}
      {loading ? (
        <div className="my-3 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(3)].map((_, index) => (
            <Skeleton key={index} className="h-32 rounded-lg" />
          ))}
        </div>
      ) : (
        <>
          {interviewList.length > 0 && (
            <>
              <div className="my-4 grid grid-cols-2 gap-3 md:grid-cols-4">
                <ProgressCard
                  label="Interview sessions"
                  value={progress.interviewCount}
                />
                <ProgressCard
                  label="Answers evaluated"
                  value={progress.answerCount}
                />
                <ProgressCard
                  label="Recent average"
                  value={
                    progress.recentAverage === null
                      ? "—"
                      : `${progress.recentAverage.toFixed(1)}/10`
                  }
                />
                <ProgressCard
                  label="Change vs. previous 3"
                  value={
                    scoreChange === null
                      ? "Need more scored sessions"
                      : `${scoreChange >= 0 ? "+" : ""}${scoreChange.toFixed(1)} points`
                  }
                  positive={scoreChange !== null && scoreChange > 0}
                />
              </div>
              <p className="mb-3 text-xs text-slate-500">
                Averages compare your three most recent scored interviews with
                the three before them. Scores summarize answer evaluations,
                not hiring outcomes.
              </p>
              <div className="my-3 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {interviewList.map((interview) => (
                  <InterviewItemCard
                    key={interview.mockId}
                    interview={interview}
                  />
                ))}
              </div>
            </>
          )}
          {interviewList.length === 0 && !error && (
            <p className="my-3 text-gray-500">
              No interviews yet. Create one above!
            </p>
          )}
        </>
      )}
    </div>
  );
};

const ProgressCard = ({ label, value, positive = false }) => (
  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
    <p className="text-xs text-slate-500">{label}</p>
    <p
      className={`mt-1 text-lg font-semibold ${
        positive ? "text-emerald-700" : "text-slate-900"
      }`}
    >
      {value}
    </p>
  </div>
);

export default InterviewList;
