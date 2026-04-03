import { useState } from "react";
import Loading from "../components/Loading.jsx";
import { api } from "../api.js";

export default function DailyDocumentary({ onToast, onRefresh }) {
  const [mode, setMode] = useState("Roast");
  const [loading, setLoading] = useState(false);
  const [lines, setLines] = useState(null);

  async function run() {
    setLoading(true);
    setLines(null);
    const r = await api.dailyDoc(mode);
    setLoading(false);

    if (!r.ok) return onToast({ title: "Documentary failed", message: r.message });
    setLines(r.lines);
    onRefresh?.();
  }

  return (
    <div className="card">
      <div className="text-lg font-bold">Daily Documentary</div>
      <div className="text-slate-300 text-sm mt-1">
        Turn today’s session log into a Netflix-style mini episode.
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {["Roast","Therapist","Documentary"].map((m) => (
          <button
            key={m}
            className={mode === m ? "btn" : "btn-secondary"}
            onClick={() => setMode(m)}
            disabled={loading}
          >
            {m}
          </button>
        ))}
      </div>

      <div className="mt-3 flex items-center gap-2">
        <button className="btn" onClick={run} disabled={loading}>Generate today’s documentary</button>
        {loading ? <Loading text="Narrating…" /> : null}
      </div>

      {lines ? (
        <pre className="mt-4 whitespace-pre-wrap text-slate-300 text-sm bg-slate-950/50 border border-slate-800 rounded-2xl p-3">
          {lines.join("\n")}
        </pre>
      ) : null}
    </div>
  );
}