import { useState } from "react";
import Loading from "../components/Loading.jsx";

const OPTIONS = ["Habit","Bored","Avoiding work","Stress","Notifications","Just checking"];

export default function IntentCheckModal({ open, onPick, loading }) {
  const [picked, setPicked] = useState(null);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 bg-black/70 flex items-center justify-center px-4">
      <div className="w-full max-w-md card">
        <div className="text-xs text-slate-400">Intent Check</div>
        <div className="text-xl font-bold mt-1">Why did you open your phone/app?</div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          {OPTIONS.map((o) => (
            <button
              key={o}
              className={`rounded-xl border px-3 py-3 text-sm ${
                picked === o ? "bg-slate-200 text-slate-950 border-slate-200" : "bg-slate-900 border-slate-700"
              }`}
              onClick={() => setPicked(o)}
              disabled={loading}
            >
              {o}
            </button>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="text-slate-400 text-sm">This is saved to today’s session log.</div>
          <button
            className="btn"
            disabled={!picked || loading}
            onClick={() => onPick(picked)}
          >
            {loading ? "Saving..." : "Continue"}
          </button>
        </div>

        {loading ? <div className="mt-3"><Loading text="Logging intent…" /></div> : null}
      </div>
    </div>
  );
}