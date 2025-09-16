export default function EventsLog({ events }) {
  return (
    <div className="card bg-[#071022] p-4 rounded">
      <h4 className="text-lg mb-2 text-center text-blue-50">Live Events</h4>
      <div className="h-80 overflow-auto bg-[#08111a] p-3 rounded">
        {events.length === 0 ? (
          <div className="text-slate-400">No events yet</div>
        ) : (
          events.map((ev, idx) => (
            <div key={idx} className="text-sm mb-2">
              <strong className="text-slate-200">
                [{new Date(ev.time).toLocaleTimeString()}]
              </strong>{" "}
              <span className="text-slate-300">
                {ev.type} — {ev.message}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
