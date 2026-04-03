import { useState } from "react";
import Loading from "../components/Loading.jsx";
import { api } from "../api.js";

export default function OverthinkingSimulator({ onToast, onRefresh }) {
  const [situation, setSituation] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  async function run() {
    const text = situation.trim();
    if (text.length < 5) {
      onToast({ title: "Add a situation", message: "Type a short situation (at least 5 chars)." });
      return;
    }
    setLoading(true);
    setResult(null);
    const r = await api.overthink(text);
    setLoading(false);

    if (!r.ok) {
      onToast({ title: "Overthinking simulator failed", message: r.message });
      return;
    }
    setResult(r);
    onRefresh?.();
  }

  return (
    <div className="card">
      <div className="text-lg font-bold">Overthinking Simulator</div>
      <div className="text-slate-300 text-sm mt-1">
        Feed it one situation. It will build 6 thoughts and then a boring conclusion.
      </div>

      <textarea
        className="input mt-3 min-h-[90px]"
        value={situation}
        onChange={(e) => setSituation(e.target.value)}
        placeholder="Example: My friend replied 'k' and now I'm spiraling."
        maxLength={800}
      />

      <div className="mt-3 flex items-center gap-2">
        <button className="btn" onClick={run} disabled={loading}>Simulate</button>
        {loading ? <Loading text="Generating thoughts…" /> : null}
      </div>

      {result ? (
        <div className="mt-4 space-y-3">
          <div className="badge">🔥 Intensity: <b>{result.intensity}</b>/100</div>
          <div>
            <div className="font-semibold">Escalating thoughts</div>
            <ol className="mt-2 text-slate-300 text-sm list-decimal pl-5 space-y-2">
              {result.thoughts.map((t, i) => <li key={i}>{t}</li>)}
            </ol>
          </div>
          <div>
            <div className="font-semibold">Boring realistic conclusion</div>
            <div className="text-slate-300 text-sm mt-1">{result.conclusion}</div>
          </div>
        </div>
      ) : null}
    </div>
  );
}