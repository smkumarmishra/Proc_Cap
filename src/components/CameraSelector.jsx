export default function CameraSelector({ cameraDevices, videoRef, streamRef }) {
  return (
    <select
      className="px-3 py-2 rounded bg-[#071422] border border-slate-700 text-blue-100"
      onChange={async (e) => {
        if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
        try {
          const deviceId = e.target.value;
          const s = await navigator.mediaDevices.getUserMedia({
            video: { deviceId: deviceId ? { exact: deviceId } : undefined },
            audio: true,
          });
          streamRef.current = s;
          videoRef.current.srcObject = s;
          await videoRef.current.play();
        } catch (err) {
          console.warn(err);
        }
      }}
    >
      <option value="">Default Camera</option>
      {cameraDevices.map((c, i) => (
        <option key={c.deviceId} value={c.deviceId}>
          {c.label || `Camera ${i + 1}`}
        </option>
      ))}
    </select>
  );
}
