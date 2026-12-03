"use client";

import React, { useContext, useEffect, useRef, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { Lightbulb, WebcamIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WebCamContext } from "@/app/dashboard/WebCamContext";

const Interview = ({ params }) => {
  const { isLoaded, isSignedIn } = useAuth();
  const router = useRouter();
  const { setVisualAnalysisEnabled } = useContext(WebCamContext);
  const [interviewData, setInterviewData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [consentGiven, setConsentGiven] = useState(false);
  const [cameraPermissionGranted, setCameraPermissionGranted] = useState(false);
  const [cameraStarting, setCameraStarting] = useState(false);
  const [visualChoiceMade, setVisualChoiceMade] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const cameraRequestRef = useRef(false);
  const consentRef = useRef(false);

  useEffect(() => {
    setVisualAnalysisEnabled(false);
  }, [params.interviewId, setVisualAnalysisEnabled]);

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      setLoading(false);
      return;
    }
    fetchInterviewDetails();
  }, [isLoaded, isSignedIn, params.interviewId]);

  const fetchInterviewDetails = async () => {
    try {
      const res = await fetch(`/api/interviews/${params.interviewId}`);
      if (!res.ok) throw new Error("Failed to fetch interview");
      const data = await res.json();
      setInterviewData(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const allowCameraAnalysis = async () => {
    if (cameraRequestRef.current || cameraPermissionGranted) return;
    if (!consentGiven) {
      setCameraError("Please consent before enabling webcam analysis.");
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Camera access is not available in this browser.");
      return;
    }

    cameraRequestRef.current = true;
    setCameraStarting(true);
    setCameraError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
      });
      stream.getTracks().forEach((track) => track.stop());
      if (!consentRef.current) return;
      setCameraPermissionGranted(true);
      setVisualAnalysisEnabled(true);
      setVisualChoiceMade(true);
    } catch (err) {
      if (err.name === "NotAllowedError" || err.name === "SecurityError") {
        setCameraError(
          "Camera permission was denied. You can retry or continue without webcam analysis."
        );
      } else if (err.name === "NotFoundError") {
        setCameraError(
          "No camera was found. You can continue without webcam analysis."
        );
      } else {
        console.error("Could not request camera permission:", err);
        setCameraError(
          "Camera access could not be started. You can retry or continue without webcam analysis."
        );
      }
    } finally {
      cameraRequestRef.current = false;
      setCameraStarting(false);
    }
  };

  const updateConsent = (consented) => {
    consentRef.current = consented;
    setConsentGiven(consented);
    setVisualChoiceMade(false);
    setVisualAnalysisEnabled(false);
    setCameraPermissionGranted(false);
  };

  const continueWithoutVisualAnalysis = () => {
    consentRef.current = false;
    setVisualAnalysisEnabled(false);
    setCameraPermissionGranted(false);
    setVisualChoiceMade(true);
  };

  if (loading) {
    return (
      <div className="my-10 text-center text-gray-500">
        Loading interview details...
      </div>
    );
  }

  if (!interviewData) {
    return (
      <div className="my-10 text-center text-red-500">Interview not found.</div>
    );
  }

  return (
    <div className="my-10">
      <h1 className="text-center text-2xl font-bold">Prepare for your interview</h1>
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div className="flex flex-col gap-5">
          <section className="flex flex-col gap-3 rounded-lg border p-5">
            <h2 className="text-lg">
              <strong>Job role: </strong>
              {interviewData.jobPosition}
            </h2>
            <h2 className="text-lg">
              <strong>Job description: </strong>
              {interviewData.jobDesc}
            </h2>
            <h2 className="text-lg">
              <strong>Years of experience: </strong>
              {interviewData.jobExperience}
            </h2>
          </section>
          <section className="rounded-lg border border-yellow-300 bg-yellow-50 p-5">
            <h2 className="mb-2 flex items-center gap-2 text-yellow-800">
              <Lightbulb />
              <strong>Before you begin</strong>
            </h2>
            <p className="text-sm text-yellow-900">
              {process.env.NEXT_PUBLIC_INFORMATION ||
                "Your answers are evaluated after submission. You can choose text or voice transcription."}
            </p>
          </section>
        </div>

        <section className="rounded-lg border bg-white p-5">
          <h2 className="flex items-center gap-2 font-semibold text-slate-900">
            <WebcamIcon className="h-5 w-5" />
            Optional live webcam guidance
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            No photo is taken. If you opt in, your live camera preview and
            approximate visual signals appear during the interview. Analysis
            happens on this device. Video is not uploaded or stored; only
            aggregate prompt counts may be included in the report.
          </p>

          <label className="mt-4 flex items-start gap-3 rounded-md bg-slate-50 p-3 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={consentGiven}
              onChange={(event) => updateConsent(event.target.checked)}
              className="mt-1"
            />
            <span>
              I consent to local webcam analysis and real-time camera-position
              guidance during this interview.
            </span>
          </label>

          {consentGiven && !visualChoiceMade && (
            <Button
              type="button"
              className="mt-4 w-full"
              variant="outline"
              onClick={() => void allowCameraAnalysis()}
              disabled={cameraStarting}
            >
              {cameraStarting
                ? "Requesting camera permission..."
                : "Allow camera for live guidance"}
            </Button>
          )}

          {cameraPermissionGranted && (
            <p className="mt-3 text-sm text-green-700" role="status">
              Camera permission granted. Your live preview and guidance will
              appear once the interview starts.
            </p>
          )}

          {cameraError && (
            <p className="mt-3 text-sm text-red-700" role="alert">
              {cameraError}
            </p>
          )}

          <Button
            type="button"
            variant="ghost"
            className="mt-3 w-full"
            onClick={continueWithoutVisualAnalysis}
          >
            Continue without webcam analysis
          </Button>
        </section>
      </div>

      <div className="mt-6 flex justify-end">
        <Button
          type="button"
          disabled={!visualChoiceMade}
          onClick={() =>
            router.push(`/dashboard/interview/${interviewData.mockId}/start`)
          }
        >
          Start Interview
        </Button>
      </div>
    </div>
  );
};

export default Interview;
