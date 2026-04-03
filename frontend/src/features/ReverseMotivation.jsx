import { useState } from "react";
import Loading from "../components/Loading.jsx";
import { api } from "../api.js";

export default function ReverseMotivation({ onToast, onRefresh }) {
  const [loading, setLoading] = useState(false);
  const [lines, setLines] = useState(null);

  async function run() {
    setLoading(true);
    setLines(null);
    const r = await api.reverseMotivation();
    setLoading(false);

    if (!r.ok) {
      onToast({ title: "Motivation failed", message: r.message });
      return;
    }
    setLines(r.lines);
    onRefresh?.();
  }

  return (
    <div className="card">
      <div className="text-lg font-bold">Reverse Motivation</div>
      <div className="text-slate-300 text-sm mt-1">
        For when “nice encouragement” doesn’t work.
      </div>

      <div className="mt-3 flex items-center gap-2">
        <button className="btn" onClick={run} disabled={loading}>Motivate me (reverse)</button>
        {loading ? <Loading text="Cooking sarcasm…" /> : null}
      </div>

      {lines ? (
        <ul className="mt-4 text-slate-300 text-sm list-disc pl-5 space-y-2">
          {lines.map((l, i) => <li key={i}>{l}</li>)}
        </ul>
      ) : null}
    </div>
  );
}