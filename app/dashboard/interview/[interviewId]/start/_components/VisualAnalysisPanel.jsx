"use client";

import React, { useEffect, useRef, useState } from "react";

const EMPTY_OBSERVATIONS = {
  assessedSeconds: 0,
  faceNotVisibleEvents: 0,
  multipleFacesEvents: 0,
  cameraPositionEvents: 0,
  lookingAwayEvents: 0,
  upperBodyEvents: 0,
  postureEvents: 0,
  significantMovementEvents: 0,
};

const GUIDANCE_TIPS = {
  noFace: "Check that the camera is uncovered and bring your face back into frame.",
  multipleFaces:
    "For a one-to-one practice interview, choose a space where other people are less likely to enter the camera view.",
  poorPosition:
    "Center your face and adjust the camera to a comfortable, eye-level position.",
  lookingAway:
    "If useful, place the interview window near your camera. Brief glances away while thinking are normal.",
  upperBody:
    "Adjust the camera angle or seating so your shoulders fit comfortably in frame.",
  posture:
    "This is an approximate framing cue. If you like, check whether your seating or camera angle is level.",
  movement:
    "If the movement was unintentional, check that your chair or device is stable; natural movement is normal.",
};

const VisualAnalysisPanel = ({ enabled, onObservationsChange }) => {
  const videoRef = useRef(null);
  const [status, setStatus] = useState("off");
  const [guidance, setGuidance] = useState(null);
  const [faceCount, setFaceCount] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!enabled) {
      setStatus("off");
      setGuidance(null);
      setFaceCount(null);
      onObservationsChange?.(null);
      return undefined;
    }

    let cancelled = false;
    let stream;
    let intervalId;
    let faceDetector;
    let faceLandmarker;
    let poseLandmarker;
    let videoStartedAt = Date.now();
    let analysisStarted = false;
    const observations = { ...EMPTY_OBSERVATIONS };
    const lastAlertAt = new Map();
    const activeIssueKeys = new Set();
    let frameIssues = [];
    const consecutive = {
      noFace: 0,
      multipleFaces: 0,
      poorPosition: 0,
      lookingAway: 0,
      upperBody: 0,
      posture: 0,
      movement: 0,
    };
    let lastFaceCenter = null;
    let lastSummarySentAt = 0;
    let observationCountChanged = false;

    const publish = () => {
      onObservationsChange?.({
        ...observations,
        assessedSeconds: Math.max(0, Math.floor((Date.now() - videoStartedAt) / 1000)),
      });
    };

    const alertFor = (key, message, threshold, cooldownMs = 12000) => {
      if (consecutive[key] < threshold) return;
      frameIssues.push({
        key,
        message,
        tip: GUIDANCE_TIPS[key],
        cooldownMs,
      });
    };

    const startAnalysis = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error("Camera access is not available in this browser.");
        }

        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
        });
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        const video = videoRef.current;
        if (!video) throw new Error("The camera preview could not be initialized.");
        video.srcObject = stream;
        await video.play();

        setStatus("loading");
        const vision = await import("@mediapipe/tasks-vision");
        const wasmRoot =
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/wasm";
        const resolver = await vision.FilesetResolver.forVisionTasks(wasmRoot);
        const [detector, landmarker, pose] = await Promise.all([
          vision.FaceDetector.createFromOptions(resolver, {
            baseOptions: {
              modelAssetPath:
                "https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite",
              delegate: "CPU",
            },
            runningMode: "VIDEO",
            minDetectionConfidence: 0.55,
          }),
          vision.FaceLandmarker.createFromOptions(resolver, {
            baseOptions: {
              modelAssetPath:
                "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
              delegate: "CPU",
            },
            runningMode: "VIDEO",
            numFaces: 3,
            outputFaceBlendshapes: false,
            outputFacialTransformationMatrixes: false,
          }),
          vision.PoseLandmarker.createFromOptions(resolver, {
            baseOptions: {
              modelAssetPath:
                "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",
              delegate: "CPU",
            },
            runningMode: "VIDEO",
            numPoses: 1,
          }),
        ]);
        if (cancelled) {
          detector.close();
          landmarker.close();
          pose.close();
          return;
        }

        faceDetector = detector;
        faceLandmarker = landmarker;
        poseLandmarker = pose;
        videoStartedAt = Date.now();
        analysisStarted = true;
        setStatus("analyzing");
        publish();

        const analyze = () => {
          if (cancelled || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return;

          frameIssues = [];
          observationCountChanged = false;
          const now = performance.now();
          const detections = faceDetector.detectForVideo(video, now).detections || [];
          const faceResults = faceLandmarker.detectForVideo(video, now);
          const poseResults = poseLandmarker.detectForVideo(video, now);
          const landmarks = faceResults.faceLandmarks?.[0];
          setFaceCount(detections.length);

          consecutive.noFace = detections.length === 0 ? consecutive.noFace + 1 : 0;
          consecutive.multipleFaces = detections.length > 1
            ? consecutive.multipleFaces + 1
            : 0;
          alertFor("noFace", "Your face is not visible.", 4);
          alertFor("multipleFaces", "Multiple faces detected.", 3);

          let faceCenter = null;
          if (detections.length > 0) {
            const box = detections[0].boundingBox;
            if (box && video.videoWidth > 0 && video.videoHeight > 0) {
              const centerX = (box.originX + box.width / 2) / video.videoWidth;
              const centerY = (box.originY + box.height / 2) / video.videoHeight;
              const faceHeight = box.height / video.videoHeight;
              faceCenter = { x: centerX, y: centerY };
              const poorlyFramed =
                centerX < 0.24 ||
                centerX > 0.76 ||
                centerY < 0.16 ||
                centerY > 0.82 ||
                faceHeight < 0.2 ||
                faceHeight > 0.8;
              consecutive.poorPosition = poorlyFramed
                ? consecutive.poorPosition + 1
                : 0;
              alertFor(
                "poorPosition",
                faceHeight < 0.2
                  ? "Please move closer to the camera."
                  : faceHeight > 0.8
                    ? "Please move a little farther from the camera."
                    : "Please position your face properly.",
                4
              );
            } else {
              consecutive.poorPosition = 0;
            }
          } else {
            consecutive.poorPosition = 0;
          }

          if (faceCenter && lastFaceCenter) {
            const movedSignificantly =
              Math.hypot(
                faceCenter.x - lastFaceCenter.x,
                faceCenter.y - lastFaceCenter.y
              ) > 0.2;
            consecutive.movement = movedSignificantly
              ? consecutive.movement + 1
              : 0;
            alertFor(
              "movement",
              "Your position changed significantly. Please check the camera framing.",
              3,
              15000
            );
          } else {
            consecutive.movement = 0;
          }
          lastFaceCenter = faceCenter;

          if (landmarks?.length >= 478) {
            const nose = landmarks[1];
            const leftEyeOuter = landmarks[33];
            const rightEyeOuter = landmarks[263];
            const eyeWidth = Math.abs(rightEyeOuter.x - leftEyeOuter.x);
            const eyeMidpoint = (leftEyeOuter.x + rightEyeOuter.x) / 2;
            const headTurnEstimate =
              eyeWidth > 0
                ? Math.abs((nose.x - eyeMidpoint) / eyeWidth) > 0.13
                : false;
            const leftIris = landmarks[468];
            const rightIris = landmarks[473];
            const leftEyeInner = landmarks[133];
            const rightEyeInner = landmarks[362];
            const leftGazeOffset =
              Math.abs(leftEyeOuter.x - leftEyeInner.x) > 0
                ? Math.abs(
                    (leftIris.x - (leftEyeOuter.x + leftEyeInner.x) / 2) /
                      Math.abs(leftEyeOuter.x - leftEyeInner.x)
                  )
                : 0;
            const rightGazeOffset =
              Math.abs(rightEyeOuter.x - rightEyeInner.x) > 0
                ? Math.abs(
                    (rightIris.x - (rightEyeOuter.x + rightEyeInner.x) / 2) /
                      Math.abs(rightEyeOuter.x - rightEyeInner.x)
                  )
                : 0;
            const gazeAwayEstimate =
              (leftGazeOffset + rightGazeOffset) / 2 > 0.24;
            const awayEstimate = headTurnEstimate || gazeAwayEstimate;
            consecutive.lookingAway = awayEstimate
              ? consecutive.lookingAway + 1
              : 0;
            alertFor(
              "lookingAway",
              "Please look towards the screen when you are ready.",
              8,
              15000
            );
          } else {
            consecutive.lookingAway = 0;
          }

          const pose = poseResults.poseLandmarks?.[0];
          const leftShoulder = pose?.[11];
          const rightShoulder = pose?.[12];
          const shouldersAssessed =
            Number.isFinite(leftShoulder?.visibility) &&
            Number.isFinite(rightShoulder?.visibility) &&
            Number.isFinite(leftShoulder?.y) &&
            Number.isFinite(rightShoulder?.y);
          const shouldersVisible =
            shouldersAssessed &&
            leftShoulder.visibility >= 0.5 &&
            rightShoulder.visibility >= 0.5 &&
            leftShoulder.y < 0.9 &&
            rightShoulder.y < 0.9;
          consecutive.upperBody =
            shouldersAssessed && !shouldersVisible
              ? consecutive.upperBody + 1
              : 0;
          alertFor(
            "upperBody",
            "Please adjust your camera so your upper body is visible.",
            8
          );
          const shouldersTilted =
            shouldersAssessed &&
            shouldersVisible &&
            Math.abs(leftShoulder.y - rightShoulder.y) > 0.14;
          consecutive.posture = shouldersTilted
            ? consecutive.posture + 1
            : 0;
          alertFor(
            "posture",
            "Your shoulders appear uneven in frame. Please adjust your position if comfortable.",
            8,
            15000
          );

          const currentIssueKeys = new Set(frameIssues.map((issue) => issue.key));
          for (const issue of frameIssues) {
            if (activeIssueKeys.has(issue.key)) continue;
            const lastAlert = lastAlertAt.get(issue.key) || 0;
            if (Date.now() - lastAlert < issue.cooldownMs) continue;

            lastAlertAt.set(issue.key, Date.now());
            observations[{
              noFace: "faceNotVisibleEvents",
              multipleFaces: "multipleFacesEvents",
              poorPosition: "cameraPositionEvents",
              lookingAway: "lookingAwayEvents",
              upperBody: "upperBodyEvents",
              posture: "postureEvents",
              movement: "significantMovementEvents",
            }[issue.key]] += 1;
            observationCountChanged = true;
          }
          activeIssueKeys.clear();
          currentIssueKeys.forEach((key) => activeIssueKeys.add(key));
          const nextGuidance = frameIssues[0] || null;
          setGuidance((current) =>
            current?.key === nextGuidance?.key &&
            current?.message === nextGuidance?.message
              ? current
              : nextGuidance
          );
          if (observationCountChanged) publish();

          if (Date.now() - lastSummarySentAt >= 5000) {
            lastSummarySentAt = Date.now();
            publish();
          }
        };

        intervalId = window.setInterval(() => {
          try {
            analyze();
          } catch (analysisError) {
            console.error("A webcam analysis frame could not be processed:", analysisError);
            window.clearInterval(intervalId);
            setError("Visual analysis stopped unexpectedly.");
            setStatus("unavailable");
          }
        }, 600);
      } catch (cameraError) {
        if (cancelled) return;
        console.error("Local visual analysis could not start:", cameraError);
        setError(cameraError.message || "Visual analysis could not be started.");
        setStatus("unavailable");
      }
    };

    void startAnalysis();

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
      stream?.getTracks().forEach((track) => track.stop());
      faceDetector?.close();
      faceLandmarker?.close();
      poseLandmarker?.close();
      if (videoRef.current) videoRef.current.srcObject = null;
      if (analysisStarted) publish();
    };
  }, [enabled, onObservationsChange]);

  if (!enabled) {
    return (
      <section className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-600 lg:justify-self-end">
        Webcam guidance is off. The interview can continue without camera
        access.
      </section>
    );
  }

  return (
    <section className="w-full rounded-lg border bg-white p-3 lg:justify-self-end">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className="text-xs font-semibold text-slate-800">
          Live behavior guidance
        </h2>
        <span
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-slate-100 px-2 py-1 text-[10px] text-slate-700"
          role="status"
        >
          <span
            className={`h-2 w-2 rounded-full ${
              status === "analyzing" ? "bg-green-600" : "bg-amber-500"
            }`}
          />
          {status === "analyzing"
            ? "Active"
            : status === "loading"
              ? "Loading"
              : status === "unavailable"
                ? "Unavailable"
                : "Starting"}
        </span>
      </div>
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        className="aspect-[4/3] w-full rounded-md bg-slate-950 object-contain [transform:scaleX(-1)]"
        aria-label="Live webcam preview"
      />
      <p className="mt-2 text-xs text-slate-600" aria-live="polite">
        {faceCount === null
          ? "Waiting for visual analysis..."
          : faceCount === 0
            ? "No face currently detected."
            : `${faceCount} face${faceCount === 1 ? "" : "s"} detected.`}
      </p>
      {guidance ? (
        <div
          className="mt-2 rounded-md border border-blue-200 bg-blue-50 p-2 text-xs text-blue-900"
          role="status"
        >
          <p className="font-medium">{guidance.message}</p>
          <p className="mt-1">{guidance.tip}</p>
        </div>
      ) : null}
      {error && (
        <p
          className="mt-2 rounded-md border border-amber-200 bg-amber-50 p-2 text-xs text-amber-900"
          role="alert"
        >
          {error}
        </p>
      )}
      <p className="mt-2 text-[10px] leading-relaxed text-slate-500">
        Local estimates of face visibility, framing, gaze direction, and
        movement only. They do not assess personal traits or answer quality.
      </p>
    </section>
  );
};

export default VisualAnalysisPanel;
