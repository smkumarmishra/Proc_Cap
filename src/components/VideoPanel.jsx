export default function VideoPanel({
  videoRef,
  canvasRef,
  startSession,
  stopSession,
  generateReport,
  duration,
  focusLostCount,
  absenceCount,
  itemCount,
  voiceCount,
}) {
  return (
    <div className="space-y-4">
      <div className="relative bg-[#071022] rounded shadow">
        <video ref={videoRef} className="w-full rounded" playsInline muted />
        <canvas ref={canvasRef} className="absolute left-0 top-0" />
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={startSession}
          className="px-3 py-2 bg-teal-300 text-teal-900 rounded font-semibold"
        >
          Start Session
        </button>
        <button
          onClick={stopSession}
          className="px-3 py-2 bg-amber-300 text-amber-900 rounded font-semibold"
        >
          Stop Session
        </button>
        <button
          onClick={generateReport}
          className="px-3 py-2 bg-slate-700 text-white rounded"
        >
          Generate Report
        </button>
        <button
          onClick={generateReport}
          className="px-3 py-2 bg-slate-700 text-white rounded"
        >
          Download Report
        </button>
        <button
          onClick={stopSession}
          className="px-3 py-2 bg-green-400 text-black rounded"
        >
          Download Video
        </button>
      </div>

      <div className="flex gap-3 mt-3 text-blue-100">
        <div className="bg-[#07122a] p-2 rounded">
          Duration: <strong>{duration}</strong>
        </div>
        <div className="bg-[#07122a] p-2 rounded">
          Focus lost: <strong>{focusLostCount}</strong>
        </div>
        <div className="bg-[#07122a] p-2 rounded">
          Absences: <strong>{absenceCount}</strong>
        </div>
        <div className="bg-[#07122a] p-2 rounded">
          Items: <strong>{itemCount}</strong>
        </div>
        <div className="bg-[#07122a] p-2 rounded">
          Voices: <strong>{voiceCount}</strong> {/* 👈 new counter */}
        </div>
      </div>
    </div>
  );
}
