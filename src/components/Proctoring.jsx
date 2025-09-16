import React, { useRef, useState, useEffect } from "react";
import * as tf from "@tensorflow/tfjs";
import * as cocoSsd from "@tensorflow-models/coco-ssd";
import { FaceMesh } from "@mediapipe/face_mesh";
import CandidateInput from "./CandidateInput";
import VideoPanel from "./VideoPanel";
import CameraSelector from "./CameraSelector";
import EventsLog from "./EventsLog";
import ReportPanel from "./ReportPanel";

export default function Proctoring() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const streamRef = useRef(null);
  const cocoModelRef = useRef(null);
  const faceMeshRef = useRef(null);
  const rafRef = useRef(null);

  const audioAnalyserRef = useRef(null); // 🔥 For Audio Detection

  const sessionStartRef = useRef(null);
  const sessionTimerRef = useRef(null);
  const lastFaceSeenRef = useRef(null);
  const lastLookingAwayRef = useRef(null);

  const LOOK_AWAY_THRESHOLD_MS = 5000;
  const ABSENCE_THRESHOLD_MS = 10000;

  // UI state
  const [status, setStatus] = useState("Stopped");
  const [duration, setDuration] = useState("00:00");
  const [focusLostCount, setFocusLostCount] = useState(0);
  const [absenceCount, setAbsenceCount] = useState(0);
  const [itemCount, setItemCount] = useState(0);
  const [voiceCount, setVoiceCount] = useState(0); // ✅ NEW state
  const [events, setEvents] = useState([]);
  const [candidateName, setCandidateName] = useState("");
  const [report, setReport] = useState(null);
  const [cameraDevices, setCameraDevices] = useState([]);

  // logger
  function logEvent(type, message) {
    const t = new Date();
    const entry = { time: t.toISOString(), type, message };
    setEvents((prev) => [entry, ...prev]);
  }

  function fmtDuration(ms) {
    const s = Math.floor(ms / 1000);
    const mm = String(Math.floor(s / 60)).padStart(2, "0");
    const ss = String(s % 60).padStart(2, "0");
    return `${mm}:${ss}`;
  }

  // enumerate cameras
  useEffect(() => {
    async function list() {
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const cams = devices.filter((d) => d.kind === "videoinput");
        setCameraDevices(cams);
      } catch (e) {
        console.warn(e);
      }
    }
    list();
  }, []);

  // init face mesh
  function initFaceMesh() {
    if (faceMeshRef.current) return;
    const fm = new FaceMesh({
      locateFile: (file) =>
        `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`,
    });
    fm.setOptions({
      maxNumFaces: 2,
      refineLandmarks: true,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });
    fm.onResults(onFaceMeshResults);
    faceMeshRef.current = fm;
  }

  // face mesh results
  function onFaceMeshResults(results) {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (
      !results.multiFaceLandmarks ||
      results.multiFaceLandmarks.length === 0
    ) {
      const now = Date.now();
      if (!lastFaceSeenRef.current) lastFaceSeenRef.current = now;
      const since = now - (lastFaceSeenRef.current || now);
      if (since >= ABSENCE_THRESHOLD_MS) {
        setAbsenceCount((prev) => prev + 1);
        logEvent("Absence", "No face detected for >10s");
      }
      return;
    }

    lastFaceSeenRef.current = null;
    const multi = results.multiFaceLandmarks;
    if (multi.length > 1)
      logEvent("MultipleFaces", "More than one face detected");

    multi.forEach((landmarks) => {
      const xs = landmarks.map((p) => p.x);
      const ys = landmarks.map((p) => p.y);
      const minX = Math.min(...xs),
        maxX = Math.max(...xs);
      const minY = Math.min(...ys),
        maxY = Math.max(...ys);
      const x = minX * canvas.width,
        y = minY * canvas.height;
      const w = (maxX - minX) * canvas.width,
        h = (maxY - minY) * canvas.height;

      ctx.strokeStyle = "rgba(79,209,197,0.9)";
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, w, h);

      const leftEye = landmarks[33];
      const rightEye = landmarks[263];
      const eyeMx = ((leftEye.x + rightEye.x) / 2 - 0.5) * 2;

      const LOOKAWAY_THRESHOLD = 0.28;
      if (Math.abs(eyeMx) > LOOKAWAY_THRESHOLD) {
        const now = Date.now();
        if (!lastLookingAwayRef.current) lastLookingAwayRef.current = now;
        const since = now - lastLookingAwayRef.current;
        if (since >= LOOK_AWAY_THRESHOLD_MS) {
          setFocusLostCount((prev) => prev + 1);
          logEvent("LookingAway", `Looking away for >5s`);
          lastLookingAwayRef.current = null;
        }
      } else lastLookingAwayRef.current = null;
    });
  }

  // object detection
  async function runObjectDetection() {
    const model = cocoModelRef.current;
    if (!model || !videoRef.current) return;
    try {
      const predictions = await model.detect(videoRef.current);
      const relevant = predictions.filter((p) =>
        ["cell phone", "book", "laptop"].includes(p.class)
      );
      const ctx = canvasRef.current.getContext("2d");
      ctx.font = "14px Arial";
      relevant.forEach((p) => {
        const [x, y, w, h] = p.bbox;
        ctx.strokeStyle = "rgba(255,200,50,0.95)";
        ctx.strokeRect(x, y, w, h);
        ctx.fillText(
          `${p.class} (${Math.round(p.score * 100)}%)`,
          x + 4,
          y + 14
        );
      });

      if (relevant.length > 0) {
        relevant.forEach((r) => {
          setItemCount((prev) => prev + 1);
          logEvent("Item", `Detected ${r.class}`);
        });
      }
    } catch (err) {
      console.warn("object detect err", err);
    }
  }

  // 🔥 audio detection
  function checkAudio() {
    if (!audioAnalyserRef.current) return;

    const analyser = audioAnalyserRef.current;
    const dataArray = new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteFrequencyData(dataArray);

    let volume = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;

    if (volume > 40) {
      setVoiceCount((prev) => prev + 1); // ✅ Count increase
      logEvent("Audio", "Background voice detected");
    }

    requestAnimationFrame(checkAudio);
  }

  // detection loop
  function startDetectionLoop() {
    const loop = async () => {
      const v = videoRef.current;
      const c = canvasRef.current;
      if (v && v.readyState >= 2) {
        if (c.width !== v.videoWidth || c.height !== v.videoHeight) {
          c.width = v.videoWidth;
          c.height = v.videoHeight;
        }
      }
      try {
        if (faceMeshRef.current) await faceMeshRef.current.send({ image: v });
      } catch {}
      runObjectDetection();
      rafRef.current = requestAnimationFrame(loop);
    };
    loop();

    // start audio detection loop
    checkAudio();
  }

  function stopDetectionLoop() {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
  }

  // session start
  async function startSession() {
    try {
      const constraints = {
        video: { width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: true,
      };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
      setStatus("Running");
      logEvent("Session", "Session started");

      sessionStartRef.current = Date.now();
      sessionTimerRef.current = setInterval(() => {
        setDuration(fmtDuration(Date.now() - sessionStartRef.current));
      }, 1000);

      initFaceMesh();
      if (!cocoModelRef.current) {
        await tf.ready();
        cocoModelRef.current = await cocoSsd.load();
      }
      startDetectionLoop();

      // setup audio analyser
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const analyser = audioCtx.createAnalyser();
      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);
      audioAnalyserRef.current = analyser;
    } catch (err) {
      alert("Camera & mic access required: " + err.message);
    }
  }

  function stopSession() {
    stopDetectionLoop();
    if (sessionTimerRef.current) clearInterval(sessionTimerRef.current);
    setStatus("Stopped");
    logEvent("Session", "Session stopped");

    // cleanup audio
    if (audioAnalyserRef.current) {
      audioAnalyserRef.current.disconnect();
      audioAnalyserRef.current = null;
    }
  }

  // generate report
  function generateReport() {
    const rpt = {
      candidate: candidateName || "Unknown",
      startedAt: sessionStartRef.current
        ? new Date(sessionStartRef.current).toLocaleString()
        : "N/A",
      duration,
      focusLost: focusLostCount,
      absences: absenceCount,
      suspiciousItems: itemCount,
      backgroundVoices: voiceCount, // ✅ Report me bhi add
      integrityScore: Math.max(
        0,
        100 -
          (focusLostCount * 5 +
            absenceCount * 10 +
            itemCount * 8 +
            voiceCount * 6)
      ),
      events,
    };
    setReport(rpt);
    logEvent("Report", "Report generated");
  }

  return (
    <div className="grid md:grid-cols-2 gap-6">
      {/* Left Panel */}
      <div className="space-y-4">
        <CandidateInput
          candidateName={candidateName}
          setCandidateName={setCandidateName}
          status={status}
        />
        <VideoPanel
          videoRef={videoRef}
          canvasRef={canvasRef}
          startSession={startSession}
          stopSession={stopSession}
          generateReport={generateReport}
          duration={duration}
          focusLostCount={focusLostCount}
          absenceCount={absenceCount}
          itemCount={itemCount}
          voiceCount={voiceCount} // ✅ Fixed: ab state exist karta hai
        />
        <CameraSelector
          cameraDevices={cameraDevices}
          videoRef={videoRef}
          streamRef={streamRef}
        />
      </div>

      {/* Right Panel */}
      <div className="space-y-4">
        <EventsLog events={events} />
        <ReportPanel report={report} />
      </div>
    </div>
  );
}
