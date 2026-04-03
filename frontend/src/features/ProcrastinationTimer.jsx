import { useEffect, useMemo, useState } from "react";
import Loading from "../components/Loading.jsx";
import { api } from "../api.js";

export default function ProcrastinationTimer({ onToast, onRefresh }) {
  const [taskName, setTaskName] = useState("");
  const [startedAt, setStartedAt] = useState(null);
  const [plannedDelay, setPlannedDelay] = useState(5);
  const [loading, setLoading] = useState(false);
  const [delayMinutes, setDelayMinutes] = useState(null);

  const elapsedMin = useMemo(() => {
    if (!startedAt) return 0;
    const ms = Date.now() - new Date(startedAt).getTime();
    return Math.max(0, Math.round(ms / 60000));
  }, [startedAt]);

  useEffect(() => {
    if (!startedAt) return;
    const t = setInterval(() => {}, 1000);
    return () => clearInterval(t);
  }, [startedAt]);

  async function startLater(min) {
    const tn = taskName.trim();
    if (tn.length < 2) {
      onToast({ title: "Add task name", message: "Type a task name first." });
      return;
    }
    setLoading(true);
    const r = await api.procrastinationStart(tn, min);
    setLoading(false);
    if (!r.ok) return onToast({ title: "Could not start timer", message: r.message });

    setPlannedDelay(min);
    setStartedAt(new Date().toISOString());
    setDelayMinutes(null);
    onRefresh?.();
  }

  async function startNow() {
    return startLater(0);
  }

  async function finish() {
    if (!startedAt) return;
    setLoading(true);
    const r = await api.procrastinationFinish(taskName.trim(), startedAt, new Date().toISOString());
    setLoading(false);
    if (!r.ok) return onToast({ title: "Could not finish", message: r.message });

    setDelayMinutes(r.delayMinutes);
    setStartedAt(null);
    onRefresh?.();
  }

  return (
    <div className="card">
      <div className="text-lg font-bold">Procrastination Timer</div>
      <div className="text-slate-300 text-sm mt-1">
        Choose “Start later” or “Start now”, then press “I started”.
      </div>

      <div className="mt-3 space-y-2">
        <input
          className="input"
          value={taskName}
          onChange={(e) => setTaskName(e.target.value)}
          placeholder="Task name (e.g., finish lab record)"
          maxLength={120}
          disabled={!!startedAt}
        />
        <div className="flex flex-wrap gap-2">
          <button className="btn-secondary" disabled={loading || !!startedAt} onClick={() => startLater(5)}>Start later (5m)</button>
          <button className="btn-secondary" disabled={loading || !!startedAt} onClick={() => startLater(10)}>Start later (10m)</button>
          <button className="btn-secondary" disabled={loading || !!startedAt} onClick={() => startLater(15)}>Start later (15m)</button>
          <button className="btn" disabled={loading || !!startedAt} onClick={startNow}>Start now</button>
        </div>

        {startedAt ? (
          <div className="mt-2 flex items-center justify-between gap-3">
            <div className="text-slate-300 text-sm">
              Delay running… planned: <b>{plannedDelay}m</b> · elapsed: <b>{elapsedMin}m</b>
            </div>
            <button className="btn" onClick={finish} disabled={loading}>I started</button>
          </div>
        ) : null}

        {loading ? <Loading text="Saving…" /> : null}

        {delayMinutes !== null ? (
          <div className="badge mt-2">⏱️ Delay recorded: <b>{delayMinutes}</b> minutes</div>
        ) : null}
      </div>
    </div>
  );
}