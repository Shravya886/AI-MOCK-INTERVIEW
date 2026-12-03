"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { LoaderCircle, Mic, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const RecordAnswerSection = ({
  mockInterviewQuestion,
  activeQuestionIndex,
  interviewData,
  onAnswerSaved,
}) => {
  const [userAnswer, setUserAnswer] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [voiceAnalysis, setVoiceAnalysis] = useState(null);
  const mediaRecorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const chunksRef = useRef([]);
  const recordingStartedAtRef = useRef(null);
  const submissionInProgressRef = useRef(false);
  const isBehavioralInterview = ["behavioral", "hr"].includes(
    interviewData?.interviewCategory?.toLowerCase()
  );

  useEffect(() => {
    setUserAnswer("");
    setVoiceAnalysis(null);
  }, [activeQuestionIndex]);

  useEffect(() => {
    return () => {
      const recorder = mediaRecorderRef.current;
      if (recorder && recorder.state !== "inactive") {
        recorder.onstop = null;
        recorder.stop();
      }
      mediaStreamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const saveAnswer = useCallback(async (answer, submittedVoiceAnalysis = null) => {
    if (submissionInProgressRef.current) return;
    if (!answer || answer.trim().length <= 10) {
      toast.error("Please provide a longer answer before submitting.");
      return;
    }

    const currentQuestion = mockInterviewQuestion?.[activeQuestionIndex];
    if (!interviewData?.mockId || !currentQuestion) {
      toast.error("The current question could not be loaded. Please refresh and try again.");
      return;
    }

    submissionInProgressRef.current = true;
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/interviews/${interviewData.mockId}/answer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: currentQuestion.Question,
          correctAns: currentQuestion.Answer,
          userAns: answer.trim(),
          voiceAnalysis: submittedVoiceAnalysis,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to evaluate your answer.");
      }

      toast.success("Answer evaluated successfully.");
      await onAnswerSaved?.(currentQuestion.Question);
    } catch (err) {
      toast.error(err.message || "An error occurred while evaluating your answer.");
    } finally {
      submissionInProgressRef.current = false;
      setIsSubmitting(false);
    }
  }, [
    activeQuestionIndex,
    interviewData,
    mockInterviewQuestion,
    onAnswerSaved,
  ]);

  const transcribeAudio = useCallback(async (audioBlob, durationSeconds) => {
    setIsTranscribing(true);
    try {
      const formData = new FormData();
      const extension = audioBlob.type.includes("webm")
        ? "webm"
        : audioBlob.type.includes("ogg")
          ? "ogg"
          : audioBlob.type.includes("mp4")
            ? "mp4"
            : audioBlob.type.includes("wav")
              ? "wav"
              : audioBlob.type.includes("aac")
                ? "aac"
                : "audio";
      formData.append("audio", audioBlob, `recording.${extension}`);

      const res = await fetch("/api/transcribe", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Transcription failed.");
      }
      if (typeof data.transcription !== "string" || !data.transcription.trim()) {
        throw new Error("No speech was transcribed. Please try recording again.");
      }

      setUserAnswer((currentAnswer) =>
        [currentAnswer, data.transcription.trim()].filter(Boolean).join(" ")
      );
      setVoiceAnalysis({
        transcript: data.transcription.trim(),
        durationSeconds,
      });
      toast.success("Transcription is ready. Review it, then submit your answer.");
    } catch (err) {
      toast.error(err.message || "Error transcribing audio. Please try again.");
    } finally {
      setIsTranscribing(false);
    }
  }, []);

  const startRecording = async () => {
    if (
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      toast.error("Audio recording is not supported by this browser.");
      return;
    }

    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      chunksRef.current = [];

      const supportedTypes = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/ogg;codecs=opus",
        "audio/mp4",
      ];
      const mimeType = supportedTypes.find((type) =>
        MediaRecorder.isTypeSupported(type)
      );
      const recorder = new MediaRecorder(
        stream,
        mimeType ? { mimeType } : undefined
      );
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onerror = () => {
        stream.getTracks().forEach((track) => track.stop());
        mediaStreamRef.current = null;
        setIsRecording(false);
        toast.error("Audio recording failed. Please try again.");
      };
      recorder.onstop = async () => {
        const durationSeconds = recordingStartedAtRef.current
          ? (performance.now() - recordingStartedAtRef.current) / 1000
          : 0;
        recordingStartedAtRef.current = null;
        const audioBlob = new Blob(chunksRef.current, {
          type: recorder.mimeType || chunksRef.current[0]?.type || "",
        });
        stream.getTracks().forEach((track) => track.stop());
        mediaStreamRef.current = null;

        if (audioBlob.size === 0) {
          toast.error("No audio was recorded. Please try again.");
          return;
        }
        if (durationSeconds <= 0 || durationSeconds > 900) {
          toast.error("Recording duration is invalid. Please record a shorter answer.");
          return;
        }
        await transcribeAudio(audioBlob, durationSeconds);
      };

      recorder.start();
      recordingStartedAtRef.current = performance.now();
      setIsRecording(true);
    } catch (err) {
      stream?.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
      if (err.name === "NotAllowedError" || err.name === "SecurityError") {
        toast.error("Microphone access was denied. Allow microphone access and try again.");
      } else if (err.name === "NotFoundError") {
        toast.error("No microphone was found. Connect a microphone and try again.");
      } else {
        console.error("Could not start audio recording:", err);
        toast.error("Could not start recording. Please try again.");
      }
    }
  };

  const stopRecording = () => {
    const recorder = mediaRecorderRef.current;
    if (recorder?.state === "recording") {
      recorder.stop();
      setIsRecording(false);
    }
  };

  const handleSubmit = () => {
    void saveAnswer(userAnswer, voiceAnalysis);
  };

  const busy = isSubmitting || isTranscribing;

  return (
    <section className="flex min-w-0 flex-col gap-3 rounded-lg border bg-white p-4 sm:p-5">
      {isBehavioralInterview && (
        <aside className="rounded-lg border border-indigo-200 bg-indigo-50 p-3">
          <h2 className="text-sm font-semibold text-indigo-950">
            Structure your example with STAR
          </h2>
          <dl className="mt-2 grid gap-2 text-xs text-indigo-950 sm:grid-cols-2">
            <div>
              <dt className="font-bold">Situation</dt>
              <dd>Briefly describe the context.</dd>
            </div>
            <div>
              <dt className="font-bold">Task</dt>
              <dd>Explain your responsibility or goal.</dd>
            </div>
            <div>
              <dt className="font-bold">Action</dt>
              <dd>Describe the specific steps you personally took.</dd>
            </div>
            <div>
              <dt className="font-bold">Result</dt>
              <dd>Share the outcome, impact, or lesson learned.</dd>
            </div>
          </dl>
        </aside>
      )}
      <label htmlFor="interview-answer" className="text-sm font-semibold text-slate-800">
        Your answer
      </label>
      <Textarea
        id="interview-answer"
        value={userAnswer}
        onChange={(event) => setUserAnswer(event.target.value)}
        placeholder={
          isBehavioralInterview
            ? "Situation: ... Task: ... Action: ... Result: ..."
            : "Type your answer, or use the microphone to transcribe it..."
        }
        className="min-h-[120px] resize-y bg-white text-black sm:min-h-[150px]"
        disabled={busy || isRecording}
        aria-describedby="answer-help"
      />
      <p id="answer-help" className="text-xs text-slate-500">
        You can edit a transcription before submitting. Audio is used for
        transcription and is not included in answer evaluation.
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          variant={isRecording ? "destructive" : "outline"}
          size="icon"
          className="h-11 w-11 rounded-full"
          onClick={isRecording ? stopRecording : startRecording}
          disabled={busy}
          aria-label={isRecording ? "Stop recording" : "Start recording"}
          title={isRecording ? "Stop recording" : "Start recording"}
        >
          <Mic className="h-5 w-5" />
        </Button>

        {isRecording ? (
          <span className="flex items-center gap-2 text-sm font-medium text-red-700" role="status">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-red-600" />
            Recording — click the microphone to stop
          </span>
        ) : isTranscribing ? (
          <span className="flex items-center gap-2 text-sm text-slate-600" role="status">
            <LoaderCircle className="h-4 w-4 animate-spin" />
            Transcribing audio...
          </span>
        ) : (
          <span className="text-sm text-slate-500">Record an answer</span>
        )}

        <Button
          type="button"
          onClick={handleSubmit}
          disabled={busy || isRecording || !userAnswer.trim()}
          className="ml-auto"
        >
          {isSubmitting ? (
            <span className="flex items-center gap-2">
              <LoaderCircle className="h-4 w-4 animate-spin" />
              Evaluating your answer...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <Send className="h-4 w-4" />
              Submit answer
            </span>
          )}
        </Button>
      </div>
    </section>
  );
};

export default RecordAnswerSection;
