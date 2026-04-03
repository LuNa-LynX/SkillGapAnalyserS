import { useEffect, useState } from "react";
import { api } from "../api.js";
import Loading from "../components/Loading.jsx";

export default function Challenges({ onToast, refreshKey, onRefresh }) {
  const [loading, setLoading] = useState(true);
  const [today, setToday] = useState(null);

  async function load() {
    setLoading(true);
    const r = await api.today();
    setLoading(false);
    if (!r.ok) return onToast({ title: "Could not load challenges", message: r.message });
    setToday(r);
  }

  useEffect(() => { load(); }, [refreshKey]);

  async function complete() {
    setLoading(true);
    const r = await api.challengeComplete();
    setLoading(false);
    if (!r.ok) return onToast({ title: "Could not complete", message: r.message });
    onToast({ title: "Done!", message: `Streak: ${r.streak.streak_count} · Shield: ${r.streak.shield_available ? 1 : 0}` });
    onRefresh?.();
  }

  if (loading) return <div className="card"><Loading text="Loading…" /></div>;
  if (!today) return <div className="card">No data.</div>;

  const c = today.challenge;

  return (
    <div className="space-y-4">
      <div className="card">
        <div className="text-lg font-bold">Today’s micro-challenge</div>
        <div className="text-slate-300 text-sm mt-1">Assigned based on your weakest metric.</div>

        <div className="mt-3 rounded-2xl border border-slate-800 bg-slate-950/30 p-3">
          <div className="text-xs text-slate-400">Target metric</div>
          <div className="font-semibold">{c.metric}</div>
          <div className="text-slate-300 text-sm mt-2">{c.text}</div>
        </div>

        <div className="mt-3 flex items-center gap-2">
          <button className="btn" onClick={complete} disabled={c.done}>Mark as Done</button>
          {c.done ? <div className="badge">✅ Completed</div> : <div className="badge">🔥 Streak waiting</div>}
        </div>

        <div className="mt-3 text-slate-400 text-sm">
          Streak Shield: 1 miss allowed per week (auto-tracked).
        </div>
      </div>
    </div>
  );
}