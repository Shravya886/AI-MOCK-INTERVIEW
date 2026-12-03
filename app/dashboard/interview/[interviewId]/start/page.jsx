"use client";

import React, { useCallback, useContext, useEffect, useRef, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import QuestionSection from "./_components/QuestionSection";
import RecordAnswerSection from "./_components/RecordAnswerSection";
import VisualAnalysisPanel from "./_components/VisualAnalysisPanel";
import { WebCamContext } from "@/app/dashboard/WebCamContext";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const StartInterview = ({ params }) => {
  const { isLoaded, isSignedIn } = useAuth();
  const router = useRouter();
  const { visualAnalysisEnabled } = useContext(WebCamContext);
  const [interviewData, setInterviewData] = useState(null);
  const [mockInterviewQuestion, setMockInterviewQuestion] = useState(null);
  const [activeQuestionIndex, setActiveQuestionIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [answeredQuestions, setAnsweredQuestions] = useState(new Set());
  const [generatingFollowUp, setGeneratingFollowUp] = useState(false);
  const [followUpError, setFollowUpError] = useState("");
  const [visualObservations, setVisualObservations] = useState(null);
  const followUpRequestRef = useRef(false);
  const finishRequestRef = useRef(false);

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      setError("Please sign in to open this interview.");
      setLoading(false);
      return;
    }
    fetchInterviewDetails();
  }, [params.interviewId, isLoaded, isSignedIn]);

  const fetchInterviewDetails = async () => {
    try {
      const res = await fetch(`/api/interviews/${params.interviewId}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to load this interview.");
      }

      const questions = JSON.parse(data.jsonMockResp);
      if (
        !Array.isArray(questions) ||
        questions.length === 0 ||
        questions.some(
          (question) =>
            typeof question?.Question !== "string" ||
            typeof question?.Answer !== "string"
        )
      ) {
        throw new Error("This interview does not contain a valid question set.");
      }

      const feedbackResponse = await fetch(
        `/api/interviews/${params.interviewId}/feedback`
      );
      const feedbackData = await feedbackResponse.json();
      if (!feedbackResponse.ok) {
        throw new Error(feedbackData.error || "Unable to load saved answers.");
      }

      const answered = new Set(feedbackData.map((answer) => answer.question));
      const firstUnanswered = questions.findIndex(
        (question) => !answered.has(question.Question)
      );
      setMockInterviewQuestion(questions);
      setInterviewData(data);
      setAnsweredQuestions(answered);
      setActiveQuestionIndex(
        firstUnanswered === -1 ? questions.length - 1 : firstUnanswered
      );
    } catch (err) {
      setError(err.message || "Unable to load this interview.");
    } finally {
      setLoading(false);
    }
  };

  const finishInterview = useCallback(async () => {
    if (finishRequestRef.current || !interviewData) return;
    finishRequestRef.current = true;

    if (visualAnalysisEnabled && visualObservations) {
      try {
        const response = await fetch(
          `/api/interviews/${interviewData.mockId}/visual-observations`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(visualObservations),
          }
        );
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || "Visual observations could not be saved.");
        }
      } catch (saveError) {
        console.error("Could not save interview visual observations:", saveError);
        toast.error(
          "Your answers are saved, but visual observations could not be saved."
        );
      }
    }

    router.replace(`/dashboard/interview/${interviewData.mockId}/feedback`);
  }, [interviewData, router, visualAnalysisEnabled, visualObservations]);

  const generateFollowUp = useCallback(async () => {
    if (
      !interviewData ||
      !mockInterviewQuestion ||
      mockInterviewQuestion.length >= interviewData.questionCount ||
      followUpRequestRef.current
    ) {
      return false;
    }

    followUpRequestRef.current = true;
    setGeneratingFollowUp(true);
    setFollowUpError("");
    try {
      const response = await fetch(
        `/api/interviews/${interviewData.mockId}/next-question`,
        { method: "POST" }
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Unable to generate the next question.");
      }

      if (data.complete) {
        await finishInterview();
        return true;
      }
      if (!data.question) {
        throw new Error("The next question was not returned. Please try again.");
      }

      const existingIndex = mockInterviewQuestion.findIndex(
        (question) => question.Question === data.question.Question
      );
      if (existingIndex >= 0) {
        setActiveQuestionIndex(existingIndex);
      } else {
        const nextIndex = mockInterviewQuestion.length;
        setMockInterviewQuestion((questions) => [...questions, data.question]);
        setActiveQuestionIndex(nextIndex);
      }
      return true;
    } catch (followUpError) {
      setFollowUpError(
        followUpError.message || "Unable to generate the next question."
      );
      return false;
    } finally {
      followUpRequestRef.current = false;
      setGeneratingFollowUp(false);
    }
  }, [finishInterview, interviewData, mockInterviewQuestion]);

  const handleAnswerSaved = useCallback(async (questionText) => {
    const questionIndex = mockInterviewQuestion.findIndex(
      (question) => question.Question === questionText
    );
    if (questionIndex < 0) return;

    const answeredAfterSubmission = new Set(answeredQuestions);
    answeredAfterSubmission.add(questionText);
    setAnsweredQuestions(answeredAfterSubmission);

    const nextUnansweredIndex = mockInterviewQuestion.findIndex(
      (question, index) =>
        index > questionIndex && !answeredAfterSubmission.has(question.Question)
    );
    if (nextUnansweredIndex >= 0) {
      setActiveQuestionIndex(nextUnansweredIndex);
      return;
    }

    const allCurrentQuestionsAnswered = mockInterviewQuestion.every((question) =>
      answeredAfterSubmission.has(question.Question)
    );
    if (!allCurrentQuestionsAnswered) {
      const firstUnansweredIndex = mockInterviewQuestion.findIndex(
        (question) => !answeredAfterSubmission.has(question.Question)
      );
      if (firstUnansweredIndex >= 0) setActiveQuestionIndex(firstUnansweredIndex);
      return;
    }

    if (mockInterviewQuestion.length < interviewData.questionCount) {
      await generateFollowUp();
      return;
    }

    await finishInterview();
  }, [
    answeredQuestions,
    finishInterview,
    generateFollowUp,
    interviewData,
    mockInterviewQuestion,
  ]);

  useEffect(() => {
    if (loading || !mockInterviewQuestion || !interviewData) return;

    const allCurrentQuestionsAnswered = mockInterviewQuestion.every((question) =>
      answeredQuestions.has(question.Question)
    );
    if (!allCurrentQuestionsAnswered) return;

    if (mockInterviewQuestion.length >= interviewData.questionCount) {
      void finishInterview();
    } else {
      void generateFollowUp();
    }
  }, [
    answeredQuestions,
    finishInterview,
    generateFollowUp,
    interviewData,
    loading,
    mockInterviewQuestion,
  ]);

  if (loading) {
    return (
      <div className="my-10 text-center text-gray-500">Loading questions...</div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto my-10 max-w-2xl rounded-lg border border-red-200 bg-red-50 p-6 text-red-800">
        <p role="alert">{error}</p>
        <Link href="/dashboard">
          <Button className="mt-4">Return to dashboard</Button>
        </Link>
      </div>
    );
  }

  const canFinish =
    mockInterviewQuestion?.length >= interviewData?.questionCount &&
    mockInterviewQuestion.every((question) =>
      answeredQuestions.has(question.Question)
    );

  return (
    <div className="mx-auto w-full min-w-0 max-w-7xl py-3 sm:py-5">
      <div className="mb-4 grid min-w-0 grid-cols-1 items-start gap-3 lg:grid-cols-[minmax(0,1fr)_15rem] xl:grid-cols-[minmax(0,1fr)_16rem]">
        <QuestionSection
          mockInterviewQuestion={mockInterviewQuestion}
          activeQuestionIndex={activeQuestionIndex}
        />
        <VisualAnalysisPanel
          enabled={visualAnalysisEnabled}
          onObservationsChange={setVisualObservations}
        />
      </div>
      <RecordAnswerSection
        mockInterviewQuestion={mockInterviewQuestion}
        activeQuestionIndex={activeQuestionIndex}
        interviewData={interviewData}
        onAnswerSaved={handleAnswerSaved}
      />

      {generatingFollowUp && (
        <p className="my-4 text-center text-sm text-slate-600" role="status">
          Your answer was evaluated. Preparing your next question...
        </p>
      )}
      {followUpError && (
        <div
          role="alert"
          className="mx-auto my-4 max-w-2xl rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
        >
          <p>
            Your answer was saved, but the next question could not be prepared:
            {" "}{followUpError}
          </p>
          <Button
            className="mt-3"
            variant="outline"
            onClick={() => void generateFollowUp()}
            disabled={generatingFollowUp}
          >
            {generatingFollowUp ? "Preparing..." : "Retry next question"}
          </Button>
        </div>
      )}
      {canFinish && (
        <p className="my-4 text-center text-sm text-slate-600" role="status">
          Your interview is complete. Opening your final report...
        </p>
      )}
    </div>
  );
};

export default StartInterview;
