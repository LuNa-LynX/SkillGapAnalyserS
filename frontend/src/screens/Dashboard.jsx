import { useEffect, useState } from "react";
import { api } from "../api.js";
import Loading from "../components/Loading.jsx";
import ProgressBar from "../components/ProgressBar.jsx";
import PersonaCard from "../components/PersonaCard.jsx";

export default function Dashboard({ onToast, refreshKey, onRefresh }) {
  const [loading, setLoading] = useState(true);
  const [today, setToday] = useState(null);

  async function load() {
    setLoading(true);
    const r = await api.today();
    setLoading(false);
    if (!r.ok) return onToast({ title: "Could not load dashboard", message: r.message });
    setToday(r);
  }

  useEffect(() => { load(); }, [refreshKey]);

  if (loading) return <div className="card"><Loading text="Loading dashboard…" /></div>;
  if (!today) return <div className="card">No data.</div>;

  const m = today.metrics;
  const streak = today.streak;

  return (
    <div className="space-y-4">
      <div className="card flex items-center justify-between">
        <div>
          <div className="text-xs text-slate-400">Today</div>
          <div className="text-xl font-bold">{today.day}</div>
          <div className="text-slate-300 text-sm mt-1">
            Streak: <b>{streak.streak_count}</b> · Shield: <b>{streak.shield_available ? "1" : "0"}</b>
          </div>
        </div>
        <button className="btn-secondary" onClick={onRefresh}>Refresh</button>
      </div>

      <PersonaCard persona={today.persona} />

      <div className="card space-y-4">
        <div className="text-lg font-bold">Metrics (0–100)</div>
        <ProgressBar label="Focus Stability" value={m.focusStability} hint="From the 30s bait-tap test." />
        <ProgressBar label="Thought Noise" value={m.thoughtNoise} hint="From overthinking intensity and frequency." />
        <ProgressBar label="Delay Resistance" value={m.delayResistance} hint="From procrastination delays (higher is better)." />
        <ProgressBar label="Intent Clarity" value={m.intentClarity} hint="Consistency of intent vs actions." />
        <ProgressBar label="AI Reliance Index" value={m.aiRelianceIndex} hint="AI usage + think-first compliance (lower is better)." />
      </div>

      <ScreenTimeCard today={today} onToast={onToast} onRefresh={onRefresh} />
    </div>
  );
}

function ScreenTimeCard({ today, onToast, onRefresh }) {
  const [hours, setHours] = useState("");
  const [mins, setMins] = useState("");
  const [loading, setLoading] = useState(false);

  async function save() {
    const h = Number(hours || 0);
    const m = Number(mins || 0);
    if (Number.isNaN(h) || Number.isNaN(m) || h < 0 || m < 0 || m >= 60) {
      onToast({ title: "Invalid time", message: "Use hours ≥ 0 and minutes between 0–59." });
      return;
    }
    const total = Math.min(24 * 60, (h * 60) + m);
    setLoading(true);
    const r = await api.screenTime(total);
    setLoading(false);
    if (!r.ok) return onToast({ title: "Could not save", message: r.message });
    onRefresh?.();
    onToast({ title: "Saved", message: `Screen time saved: ${h}h ${m}m` });
  }

  return (
    <div className="card">
      <div className="text-lg font-bold">Optional: Screen time</div>
      <div className="text-slate-300 text-sm mt-1">
        Manual entry (no device access needed).
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <input className="input" value={hours} onChange={(e)=>setHours(e.target.value)} placeholder="Hours" />
        <input className="input" value={mins} onChange={(e)=>setMins(e.target.value)} placeholder="Minutes" />
      </div>

      <div className="mt-3 flex items-center gap-2">
        <button className="btn" onClick={save} disabled={loading}>Save</button>
        {loading ? <Loading text="Saving…" /> : null}
        {today.screenTimeMinutes !== null && today.screenTimeMinutes !== undefined ? (
          <div className="text-slate-300 text-sm">
            Currently: <b>{Math.floor(today.screenTimeMinutes / 60)}h {today.screenTimeMinutes % 60}m</b>
          </div>
        ) : null}
      </div>
    </div>
  );
}