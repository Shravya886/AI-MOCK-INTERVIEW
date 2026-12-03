"use client";
import React, { useEffect, useState, useMemo } from "react";
import { ChevronDown, LoaderCircle, Printer, Trash2 } from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";

const Feedback = ({ params }) => {
  const router = useRouter();
  const { isLoaded, isSignedIn } = useAuth();
  const [feedbackList, setFeedbackList] = useState([]);
  const [interviewData, setInterviewData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      setError("Please sign in to view this interview report.");
      setLoading(false);
      return;
    }
    fetchFeedback();
  }, [isLoaded, isSignedIn, params.interviewId]);

  const fetchFeedback = async () => {
    try {
      const [interviewResponse, feedbackResponse] = await Promise.all([
        fetch(`/api/interviews/${params.interviewId}`),
        fetch(`/api/interviews/${params.interviewId}/feedback`),
      ]);

      const [interviewResult, feedbackResult] = await Promise.all([
        interviewResponse.json(),
        feedbackResponse.json(),
      ]);

      if (!interviewResponse.ok || !feedbackResponse.ok) {
        throw new Error(
          interviewResult.error ||
            feedbackResult.error ||
            "Unable to load this interview report."
        );
      }

      setInterviewData(interviewResult);
      setFeedbackList(feedbackResult);
    } catch (err) {
      setError(err.message || "Unable to load this interview report.");
    } finally {
      setLoading(false);
    }
  };

  const deleteInterview = async () => {
    if (deleting || !interviewData) return;
    const confirmed = window.confirm(
      "Delete this interview and all of its answers and feedback? This cannot be undone."
    );
    if (!confirmed) return;

    setDeleting(true);
    setDeleteError("");
    try {
      const response = await fetch(`/api/interviews/${params.interviewId}`, {
        method: "DELETE",
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Unable to delete this interview.");
      }
      router.replace("/dashboard");
    } catch (deleteFailure) {
      setDeleteError(
        deleteFailure.message || "Unable to delete this interview."
      );
      setDeleting(false);
    }
  };

  const overallRating = useMemo(() => {
    if (feedbackList && feedbackList.length > 0) {
      const total = feedbackList.reduce((sum, item) => sum + Number(item.rating), 0);
      return (total / feedbackList.length).toFixed(1);
    }
    return 0;
  }, [feedbackList]);

  const resumeAnalysis = useMemo(() => {
    if (!interviewData?.resumeAnalysis) return null;
    try {
      return JSON.parse(interviewData.resumeAnalysis);
    } catch (parseError) {
      console.error("Could not read the stored resume analysis:", parseError);
      return null;
    }
  }, [interviewData]);

  const practiceInsights = useMemo(() => {
    const categoryTotals = new Map();
    const conceptCounts = new Map();
    const improvementCounts = new Map();
    const strengthCounts = new Map();

    const collect = (counts, entries = []) => {
      entries.forEach((entry) => {
        if (typeof entry !== "string" || !entry.trim()) return;
        const label = entry.trim();
        const key = label.toLowerCase().replace(/\s+/g, " ");
        const current = counts.get(key);
        counts.set(key, {
          label: current?.label || label,
          count: (current?.count || 0) + 1,
        });
      });
    };

    feedbackList.forEach((item) => {
      const evaluation = item.evaluation;
      if (!evaluation) return;

      Object.entries(evaluation.scores || {}).forEach(([category, score]) => {
        if (!Number.isFinite(Number(score))) return;
        const current = categoryTotals.get(category) || { total: 0, count: 0 };
        categoryTotals.set(category, {
          total: current.total + Number(score),
          count: current.count + 1,
        });
      });

      collect(conceptCounts, [
        ...(evaluation.missingConcepts || []),
        ...(evaluation.weaknesses || []),
      ]);
      collect(improvementCounts, evaluation.improvements);
      collect(strengthCounts, evaluation.strengths);
    });

    const rank = (counts) =>
      [...counts.values()]
        .sort((left, right) => right.count - left.count)
        .slice(0, 5);

    return {
      categories: [...categoryTotals.entries()]
        .map(([category, value]) => ({
          category,
          average: value.total / value.count,
        }))
        .sort((left, right) => left.average - right.average)
        .slice(0, 3),
      focusTopics: rank(conceptCounts),
      improvements: rank(improvementCounts),
      strengths: rank(strengthCounts),
    };
  }, [feedbackList]);

  const rubricAverages = useMemo(() => {
    const totals = new Map();
    feedbackList.forEach((item) => {
      Object.entries(item.evaluation?.scores || {}).forEach(([category, score]) => {
        if (!Number.isFinite(Number(score))) return;
        const current = totals.get(category) || { total: 0, count: 0 };
        totals.set(category, {
          total: current.total + Number(score),
          count: current.count + 1,
        });
      });
    });
    return Object.fromEntries(
      [...totals.entries()].map(([category, value]) => [
        category,
        value.total / value.count,
      ])
    );
  }, [feedbackList]);

  const communicationObservations = useMemo(() => {
    const voiceAnswers = feedbackList
      .map((item) => item.voiceAnalysis)
      .filter(Boolean);
    if (voiceAnswers.length === 0) return null;
    const rates = voiceAnswers
      .map((item) => item.estimatedWordsPerMinute)
      .filter(Number.isFinite);
    return {
      count: voiceAnswers.length,
      averageRate: rates.length
        ? rates.reduce((total, rate) => total + rate, 0) / rates.length
        : null,
      fillerCount: voiceAnswers.reduce(
        (total, item) => total + Number(item.fillerWordCount || 0),
        0
      ),
    };
  }, [feedbackList]);

  const visualObservations = useMemo(() => {
    if (!interviewData?.visualObservations) return null;
    try {
      return JSON.parse(interviewData.visualObservations);
    } catch (parseError) {
      console.error("Could not read the saved visual observations:", parseError);
      return null;
    }
  }, [interviewData]);

  const visualSuggestions = useMemo(() => {
    if (!visualObservations) return [];

    const suggestions = [];
    if (visualObservations.faceNotVisibleEvents > 0) {
      suggestions.push(
        "Your face was outside the frame several times. Before your next interview, check the camera view and make sure the camera is uncovered."
      );
    }
    if (visualObservations.multipleFacesEvents > 0) {
      suggestions.push(
        "More than one face appeared in the camera view. Choose a quieter space or position the camera toward yourself for a one-to-one interview."
      );
    }
    if (visualObservations.cameraPositionEvents > 0) {
      suggestions.push(
        "The face-framing check triggered during the session. Try centering yourself and setting the camera at a comfortable distance near eye level."
      );
    }
    if (visualObservations.lookingAwayEvents > 0) {
      suggestions.push(
        "The estimated gaze direction was away from the screen at some points. You could place the interview window near the camera; brief glances away while thinking are normal."
      );
    }
    if (visualObservations.upperBodyEvents > 0) {
      suggestions.push(
        "Your shoulders were not consistently visible. Adjust the camera angle or seating to include your upper body comfortably."
      );
    }
    if (visualObservations.postureEvents > 0) {
      suggestions.push(
        "The frame showed uneven shoulder positioning at some points. This can be caused by camera angle or natural movement; check your setup only if it feels helpful."
      );
    }
    if (visualObservations.significantMovementEvents > 0) {
      suggestions.push(
        "Your position shifted noticeably in the frame. If that movement was unintentional, check whether your chair or device is stable; natural movement is normal."
      );
    }
    return suggestions;
  }, [visualObservations]);

  if (loading) {
    return (
      <div className="p-10 text-gray-500">Loading your feedback...</div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto my-10 max-w-2xl rounded-lg border border-red-200 bg-red-50 p-6 text-red-800">
        <p role="alert">{error}</p>
        <Button className="mt-4" onClick={() => router.replace("/dashboard")}>
          Go Home
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl p-5 sm:p-10">
      {interviewData && (
        <header className="mb-6 rounded-xl border bg-white p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm text-gray-500">Interview report</p>
              <h1 className="mt-1 text-2xl font-bold text-gray-900">
                {interviewData.jobPosition}
              </h1>
              <p className="mt-2 text-sm text-gray-600">
                {interviewData.interviewCategory || "Technical"} interview ·{" "}
                {interviewData.difficulty || "Intermediate"} difficulty ·{" "}
                {interviewData.jobExperience} years of experience
              </p>
            </div>
            <div className="flex flex-wrap gap-2 print:hidden">
              <Button
                variant="outline"
                onClick={() => window.print()}
                disabled={deleting}
              >
                <Printer className="mr-2 h-4 w-4" />
                Print / Save PDF
              </Button>
              <Button
                variant="destructive"
                onClick={deleteInterview}
                disabled={deleting}
              >
                {deleting ? (
                  <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="mr-2 h-4 w-4" />
                )}
                {deleting ? "Deleting..." : "Delete interview"}
              </Button>
            </div>
          </div>
          {deleteError && (
            <p className="mt-3 text-sm text-red-700" role="alert">
              {deleteError}
            </p>
          )}
          <p className="mt-4 whitespace-pre-wrap text-sm text-gray-600">
            {interviewData.jobDesc}
          </p>
          <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">
            Answer ratings evaluate submitted responses. Audio estimates and
            optional on-device visual observations are separate and do not affect
            answer quality. Visual estimates are approximate; no honesty,
            confidence, emotion, intelligence, or personality score is produced.
          </div>
          {resumeAnalysis && (
            <section className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
              <h2 className="font-semibold text-slate-800">
                Resume and job alignment
              </h2>
              {typeof resumeAnalysis.matchScore === "number" && (
                <p className="mt-2 text-sm text-slate-700">
                  Evidence-based skills match:{" "}
                  <strong>{resumeAnalysis.matchScore}%</strong>
                </p>
              )}
              {resumeAnalysis.candidateProfile?.summary && (
                <p className="mt-2 text-sm text-slate-600">
                  {resumeAnalysis.candidateProfile.summary}
                </p>
              )}
              {resumeAnalysis.matchingSkills?.length > 0 && (
                <p className="mt-2 text-sm text-slate-700">
                  <strong>Matching skills:</strong>{" "}
                  {resumeAnalysis.matchingSkills.join(", ")}
                </p>
              )}
              {resumeAnalysis.missingRequirements?.length > 0 && (
                <p className="mt-2 text-sm text-slate-700">
                  <strong>Requirements not shown:</strong>{" "}
                  {resumeAnalysis.missingRequirements.join(", ")}
                </p>
              )}
            </section>
          )}
        </header>
      )}

      {feedbackList.length === 0 ? (
        <h2 className="font-bold text-xl text-gray-500 my-5">
          No interview feedback record found.
        </h2>
      ) : (
        <>
          <h2 className="text-3xl font-bold text-green-500">Congratulations!</h2>
          <h2 className="font-bold text-2xl">Here is your interview feedback</h2>
          <h2 className="text-primary text-lg my-3">
            Your overall interview rating{" "}
            <strong
              className={overallRating >= 5 ? "text-green-500" : "text-red-600"}
            >
              {overallRating}
              <span className="text-black">/10</span>
            </strong>
          </h2>
          <h2 className="text-sm text-gray-500">
            Find below each question with the correct answer, your answer, and
            feedback for improvement.
          </h2>
          <section className="mt-6 grid gap-4 md:grid-cols-2">
            <article className="rounded-xl border bg-white p-5">
              <h3 className="font-semibold text-slate-900">
                Technical answer quality
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Mean rubric ratings from evaluated answers (out of 10).
              </p>
              <p className="mt-3 text-sm text-slate-800">
                Accuracy:{" "}
                {Number.isFinite(rubricAverages.accuracy)
                  ? `${rubricAverages.accuracy.toFixed(1)}/10`
                  : "not available"}
                {" · "}
                Understanding:{" "}
                {Number.isFinite(rubricAverages.understanding)
                  ? `${rubricAverages.understanding.toFixed(1)}/10`
                  : "not available"}
              </p>
            </article>
            <article className="rounded-xl border bg-white p-5">
              <h3 className="font-semibold text-slate-900">
                Relevance and completeness
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Mean rubric ratings for how directly and thoroughly the answers
                addressed each question.
              </p>
              <p className="mt-3 text-sm text-slate-800">
                Relevance:{" "}
                {Number.isFinite(rubricAverages.relevance)
                  ? `${rubricAverages.relevance.toFixed(1)}/10`
                  : "not available"}
                {" · "}
                Completeness:{" "}
                {Number.isFinite(rubricAverages.completeness)
                  ? `${rubricAverages.completeness.toFixed(1)}/10`
                  : "not available"}
              </p>
            </article>
            <article className="rounded-xl border bg-white p-5">
              <h3 className="font-semibold text-slate-900">
                Communication and speech observations
              </h3>
              {communicationObservations ? (
                <p className="mt-2 text-sm text-slate-700">
                  Voice responses: {communicationObservations.count}
                  {" · "}
                  Average estimated speech rate:{" "}
                  {communicationObservations.averageRate === null
                    ? "not available"
                    : `${communicationObservations.averageRate.toFixed(0)} words/min`}
                  {" · "}
                  Detected filler-word instances:{" "}
                  {communicationObservations.fillerCount}
                </p>
              ) : (
                <p className="mt-2 text-sm text-slate-600">
                  No voice recordings were submitted. Speech rate and filler
                  estimates are not available for text answers.
                </p>
              )}
              <p className="mt-2 text-xs text-slate-500">
                Estimates use transcription and recording duration only; they
                do not measure fluency, communication effectiveness, or emotion.
              </p>
            </article>
            <article className="rounded-xl border bg-white p-5">
              <h3 className="font-semibold text-slate-900">
                Visual observations
              </h3>
              {visualObservations ? (
                <>
                  <p className="mt-2 text-sm text-slate-700">
                    On-device analysis duration:{" "}
                    {visualObservations.assessedSeconds}s.
                  </p>
                  <ul className="mt-2 list-inside list-disc text-sm text-slate-700">
                    <li>
                      Face not visible prompts: {visualObservations.faceNotVisibleEvents}
                    </li>
                    <li>
                      Multiple-face prompts: {visualObservations.multipleFacesEvents}
                    </li>
                    <li>
                      Camera-position prompts: {visualObservations.cameraPositionEvents}
                    </li>
                    <li>
                      Looking-away estimate prompts: {visualObservations.lookingAwayEvents}
                    </li>
                    <li>
                      Upper-body framing prompts: {visualObservations.upperBodyEvents}
                    </li>
                    <li>
                      Posture/framing prompts: {visualObservations.postureEvents}
                    </li>
                    <li>
                      Significant-movement prompts:{" "}
                      {visualObservations.significantMovementEvents}
                    </li>
                  </ul>
                  <h4 className="mt-4 text-sm font-semibold text-slate-800">
                    Suggestions from this camera session
                  </h4>
                  {visualSuggestions.length > 0 ? (
                    <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-slate-700">
                      {visualSuggestions.map((suggestion) => (
                        <li key={suggestion}>{suggestion}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-sm text-slate-600">
                      No repeated camera setup prompts were recorded during the
                      analyzed time.
                    </p>
                  )}
                </>
              ) : (
                <p className="mt-2 text-sm text-slate-600">
                  No visual observations were saved for this interview.
                </p>
              )}
              <p className="mt-2 text-xs text-slate-500">
                These are approximate camera-based observations, not a measure
                of eye contact, posture quality, or personal traits. Images and
                video are not stored.
              </p>
            </article>
          </section>
          <section className="mt-4 grid gap-4 md:grid-cols-2">
            <article className="rounded-xl border bg-white p-5">
              <h3 className="font-semibold text-slate-900">Identified skill gaps</h3>
              {practiceInsights.focusTopics.length ? (
                <InsightList
                  title="Topics appearing in the answer feedback"
                  items={practiceInsights.focusTopics}
                />
              ) : (
                <p className="mt-2 text-sm text-slate-600">
                  No recurring skill gaps were identified in the answer feedback.
                </p>
              )}
            </article>
            <article className="rounded-xl border bg-white p-5">
              <h3 className="font-semibold text-slate-900">
                Improvement recommendations
              </h3>
              {practiceInsights.improvements.length ? (
                <InsightList
                  title="Suggested practice actions"
                  items={practiceInsights.improvements}
                />
              ) : (
                <p className="mt-2 text-sm text-slate-600">
                  No improvement recommendations were returned for these answers.
                </p>
              )}
            </article>
          </section>
          {(practiceInsights.categories.length > 0 ||
            practiceInsights.focusTopics.length > 0 ||
            practiceInsights.improvements.length > 0) && (
            <section className="mt-6 rounded-xl border border-indigo-200 bg-indigo-50/60 p-5">
              <h3 className="text-lg font-semibold text-indigo-950">
                Practice insights from your answers
              </h3>
              <p className="mt-1 text-sm text-indigo-800">
                These summaries reflect this interview&apos;s answer evaluations;
                use them as practice suggestions, not a measure of job fitness.
              </p>
              {practiceInsights.categories.length > 0 && (
                <div className="mt-4">
                  <h4 className="text-sm font-semibold text-slate-800">
                    Lowest rubric averages
                  </h4>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {practiceInsights.categories.map(({ category, average }) => (
                      <span
                        key={category}
                        className="rounded-full bg-white px-3 py-1 text-sm text-slate-700"
                      >
                        {category.replace(/([A-Z])/g, " $1")}:{" "}
                        {average.toFixed(1)}/10
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {practiceInsights.focusTopics.length > 0 && (
                <InsightList
                  title="Topics to revisit"
                  items={practiceInsights.focusTopics}
                />
              )}
              {practiceInsights.improvements.length > 0 && (
                <InsightList
                  title="Suggested practice actions"
                  items={practiceInsights.improvements}
                />
              )}
              {practiceInsights.strengths.length > 0 && (
                <InsightList
                  title="Strengths observed"
                  items={practiceInsights.strengths}
                />
              )}
            </section>
          )}
          {feedbackList.map((item, index) => (
            <Collapsible key={index} className="mt-7">
              <CollapsibleTrigger className="p-2 bg-secondary rounded-lg my-2 text-left flex justify-between gap-7 w-full">
                {item.question} <ChevronDown className="h-5 w-5 shrink-0" />
              </CollapsibleTrigger>
              <CollapsibleContent>
                <div className="flex flex-col gap-2">
                  <h2 className="text-red-500 p-2 border rounded-lg">
                    <strong>Rating: </strong>{item.rating}
                  </h2>
                  <h2 className="p-2 border rounded-lg bg-red-50 text-sm text-red-900">
                    <strong>Your Answer: </strong>{item.userAns}
                  </h2>
                  <h2 className="p-2 border rounded-lg bg-green-50 text-sm text-green-900">
                    <strong>Correct Answer: </strong>{item.correctAns}
                  </h2>
                  <h2 className="p-2 border rounded-lg bg-blue-50 text-sm text-primary-900">
                    <strong>Feedback: </strong>{item.feedback}
                  </h2>
                  {item.evaluation && (
                    <div className="space-y-3 rounded-lg border bg-white p-4 text-sm">
                      <div>
                        <strong>Assessment breakdown</strong>
                        <dl className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                          {Object.entries(item.evaluation.scores || {}).map(
                            ([category, score]) => (
                              <div
                                key={category}
                                className="rounded-md bg-slate-50 p-2"
                              >
                                <dt className="capitalize text-slate-500">
                                  {category.replace(/([A-Z])/g, " $1")}
                                </dt>
                                <dd className="font-semibold text-slate-800">
                                  {score}/10
                                </dd>
                              </div>
                            )
                          )}
                        </dl>
                      </div>
                      {[
                        ["Strengths", item.evaluation.strengths],
                        ["Areas to improve", item.evaluation.weaknesses],
                        ["Missing concepts", item.evaluation.missingConcepts],
                        [
                          "Potential inaccuracies",
                          item.evaluation.incorrectInformation,
                        ],
                        ["Suggested improvements", item.evaluation.improvements],
                      ].map(
                        ([heading, entries]) =>
                          entries?.length > 0 && (
                            <div key={heading}>
                              <strong>{heading}</strong>
                              <ul className="mt-1 list-inside list-disc text-slate-700">
                                {entries.map((entry, entryIndex) => (
                                  <li key={entryIndex}>{entry}</li>
                                ))}
                              </ul>
                            </div>
                          )
                      )}
                      {item.evaluation.star && (
                        <div>
                          <strong>Behavioral answer structure (STAR)</strong>
                          <p className="mt-1 text-xs text-slate-500">
                            Each score reflects evidence present in this answer,
                            not a judgment of the candidate.
                          </p>
                          <dl className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                            {[
                              ["situation", "Situation"],
                              ["task", "Task"],
                              ["action", "Action"],
                              ["result", "Result"],
                            ].map(([category, label]) => (
                                <div
                                  key={category}
                                  className="rounded-md bg-slate-50 p-2"
                                >
                                  <dt className="font-medium text-slate-600">{label}</dt>
                                  <dd className="font-semibold text-slate-800">
                                    {item.evaluation.star[category]}/10
                                  </dd>
                                  {item.evaluation.starFeedback?.[category] && (
                                    <dd className="mt-1 text-xs leading-relaxed text-slate-600">
                                      {item.evaluation.starFeedback[category]}
                                    </dd>
                                  )}
                                </div>
                              ))}
                          </dl>
                        </div>
                      )}
                      {item.evaluation.exampleAnswer && (
                        <div>
                          <strong>Example answer</strong>
                          <p className="mt-1 whitespace-pre-wrap text-slate-700">
                            {item.evaluation.exampleAnswer}
                          </p>
                        </div>
                      )}
                      {item.voiceAnalysis && (
                        <section className="space-y-2 rounded-lg border border-violet-200 bg-violet-50 p-4 text-sm">
                          <h3 className="font-semibold text-violet-950">
                            Voice transcript estimates
                          </h3>
                          <p className="text-violet-900">
                            Recording duration: {item.voiceAnalysis.durationSeconds}s
                            {" · "}
                            Transcribed words: {item.voiceAnalysis.transcriptWordCount}
                            {" · "}
                            Estimated rate:{" "}
                            {item.voiceAnalysis.estimatedWordsPerMinute === null
                              ? "not available"
                              : `${item.voiceAnalysis.estimatedWordsPerMinute} words/min`}
                            {" · "}
                            Detected filler words: {item.voiceAnalysis.fillerWordCount}
                          </p>
                          <p className="text-xs text-violet-800">
                            {item.voiceAnalysis.limitations}
                          </p>
                        </section>
                      )}
                    </div>
                  )}
                </div>
              </CollapsibleContent>
            </Collapsible>
          ))}
        </>
      )}
      <Button className="mt-6" onClick={() => router.replace("/dashboard")}>
        Go Home
      </Button>
    </div>
  );
};

const InsightList = ({ title, items }) => (
  <div className="mt-4">
    <h4 className="text-sm font-semibold text-slate-800">{title}</h4>
    <ul className="mt-1 list-inside list-disc text-sm text-slate-700">
      {items.map(({ label, count }) => (
        <li key={label}>
          {label}
          {count > 1 ? ` (noted in ${count} answers)` : ""}
        </li>
      ))}
    </ul>
  </div>
);

export default Feedback;
