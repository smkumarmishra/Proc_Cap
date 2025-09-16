export default function CandidateInput({
  candidateName,
  setCandidateName,
  status,
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <div className="text-xl text-slate-700 font-bold text-center">Candidate</div>
        <input
          value={candidateName}
          onChange={(e) => setCandidateName(e.target.value)}
          placeholder="Candidate Name:"
          className="my-1 px-3 py-2 rounded bg-[#071422] border border-slate-700 text-white"
        />
      </div>
      <div>
        <div className="text-xl font-bold text-center text-slate-400">Session Status</div>
        <div className="px-4 py-2 rounded bg-red-800 text-slate-100 cursor-pointer my-1 text-center">
          {status}
        </div>
      </div>
    </div>
  );
}
