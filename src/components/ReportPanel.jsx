export default function ReportPanel({ report }) {
  return (
    <div className="card bg-[#071022] p-4 rounded">
      <h4 className="text-lg mb-2 text-white text-center">Report</h4>
      <pre className="max-h-64 overflow-auto text-xs bg-[#08111a] p-3 rounded text-blue-100">
        {report ? JSON.stringify(report, null, 2) : "No report generated yet"}
      </pre>
    </div>
  );
}
