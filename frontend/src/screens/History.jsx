import { useEffect, useState } from "react";
import { api } from "../api.js";
import Loading from "../components/Loading.jsx";
import ProgressBar from "../components/ProgressBar.jsx";
import PersonaCard from "../components/PersonaCard.jsx";

export default function History({ onToast, refreshKey }) {
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState([]);
  const [selectedDay, setSelectedDay] = useState(null);
  const [detail, setDetail] = useState(null);

  async function load() {
    setLoading(true);
    const r = await api.history();
    setLoading(false);
    if (!r.ok) return onToast({ title: "Could not load history", message: r.message });
    setDays(r.days || []);
  }

  async function open(day) {
    setSelectedDay(day);
    setDetail(null);
    const r = await api.historyDay(day);
    if (!r.ok) return onToast({ title: "Could not open day", message: r.message });
    setDetail(r);
  }

  useEffect(() => { load(); }, [refreshKey]);

  if (loading) return <div className="card"><Loading text="Loading history…" /></div>;

  return (
    <div className="space-y-4">
      <div className="card">
        <div className="text-lg font-bold">History (last 30 days)</div>
        <div className="text-slate-300 text-sm mt-1">Tap a day to view the report.</div>

        <div className="mt-3 space-y-2">
          {days.map((d) => (
            <button
              key={d.day}
              onClick={() => open(d.day)}
              className={`w-full text-left rounded-2xl border px-3 py-3 ${
                selectedDay === d.day ? "bg-slate-200 text-slate-950 border-slate-200" : "bg-slate-900 border-slate-800"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="font-semibold">{d.day}</div>
                <div className="text-xs">{d.documentaryMode || "—"}</div>
              </div>
              <div className="text-sm opacity-80 mt-1">{d.persona}</div>
              <div className="text-xs opacity-70 mt-1">
                Challenge: {d.challengeDone ? "✅" : "—"} · Screen time: {d.screenTimeMinutes == null ? "—" : `${Math.floor(d.screenTimeMinutes/60)}h`}
              </div>
            </button>
          ))}
        </div>
      </div>

      {selectedDay && !detail ? (
        <div className="card"><Loading text="Loading day report…" /></div>
      ) : null}

      {detail ? (
        <div className="space-y-4">
          <PersonaCard persona={detail.persona} />
          <div className="card space-y-4">
            <div className="text-lg font-bold">Metrics</div>
            <ProgressBar label="Focus Stability" value={detail.metrics.focusStability} />
            <ProgressBar label="Thought Noise" value={detail.metrics.thoughtNoise} />
            <ProgressBar label="Delay Resistance" value={detail.metrics.delayResistance} />
            <ProgressBar label="Intent Clarity" value={detail.metrics.intentClarity} />
            <ProgressBar label="AI Reliance Index" value={detail.metrics.aiRelianceIndex} />
          </div>

          <div className="card">
            <div className="text-lg font-bold">Event log</div>
            <div className="mt-3 space-y-2 text-sm text-slate-300">
              {detail.events.map((e, idx) => (
                <div key={idx} className="rounded-xl border border-slate-800 bg-slate-950/30 p-3">
                  <div className="text-xs text-slate-400">{e.ts}</div>
                  <div className="font-semibold">{e.type}</div>
                  <div className="text-xs mt-1 opacity-80 break-words">{e.payload}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}