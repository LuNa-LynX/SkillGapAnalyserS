import { useEffect, useMemo, useRef, useState } from "react";
import Loading from "../components/Loading.jsx";
import { api } from "../api.js";

/**
 * Simple 30s "bait tap" test:
 * - Randomly show a "shiny bait" button that you should NOT tap.
 * - User should tap the "Focus" area instead.
 * - We count total taps, bait taps, mis taps.
 */
export default function FocusBaitTest({ onToast, onRefresh }) {
  const DURATION = 30;
  const [running, setRunning] = useState(false);
  const [secLeft, setSecLeft] = useState(DURATION);
  const [loading, setLoading] = useState(false);

  const [taps, setTaps] = useState(0);
  const [baitTaps, setBaitTaps] = useState(0);
  const [misTaps, setMisTaps] = useState(0);
  const [baitVisible, setBaitVisible] = useState(false);

  const intervalRef = useRef(null);

  useEffect(() => {
    if (!running) return;
    intervalRef.current = setInterval(() => {
      setSecLeft((s) => s - 1);
      setBaitVisible(Math.random() < 0.35);
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [running]);

  useEffect(() => {
    if (!running) return;
    if (secLeft <= 0) {
      clearInterval(intervalRef.current);
      finish();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secLeft, running]);

  function start() {
    setRunning(true);
    setSecLeft(DURATION);
    setTaps(0); setBaitTaps(0); setMisTaps(0);
    setBaitVisible(false);
  }

  function tapFocus() {
    if (!running) return;
    setTaps((x) => x + 1);
  }

  function tapBait() {
    if (!running) return;
    setTaps((x) => x + 1);
    setBaitTaps((x) => x + 1);
  }

  function tapOutside() {
    if (!running) return;
    setTaps((x) => x + 1);
    setMisTaps((x) => x + 1);
  }

  async function finish() {
    setRunning(false);
    setLoading(true);
    const r = await api.focusTest({ durationSec: DURATION, taps, baitTaps, misTaps });
    setLoading(false);
    if (!r.ok) return onToast({ title: "Could not save focus test", message: r.message });
    onRefresh?.();
    onToast({ title: "Focus test saved", message: `Taps: ${taps}, bait: ${baitTaps}, mis: ${misTaps}` });
  }

  const badge = useMemo(() => {
    if (running) return `⏳ ${secLeft}s left`;
    return "🪤 30s Focus Bait Test";
  }, [running, secLeft]);

  return (
    <div className="card">
      <div className="text-lg font-bold">Focus Stability Test</div>
      <div className="text-slate-300 text-sm mt-1">
        Tap the big Focus area. Avoid the shiny bait button.
      </div>

      <div className="mt-3 flex items-center gap-2">
        <div className="badge">{badge}</div>
        {!running ? <button className="btn" onClick={start}>Start</button> : null}
        {loading ? <Loading text="Saving…" /> : null}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3">
        <div
          className="rounded-2xl border border-slate-700 bg-slate-900/60 p-8 text-center select-none"
          onClick={tapFocus}
          onAuxClick={tapFocus}
        >
          <div className="text-2xl font-bold">FOCUS</div>
          <div className="text-slate-300 text-sm mt-2">Tap here as fast as you can.</div>
        </div>

        {baitVisible ? (
          <button className="rounded-2xl border border-yellow-400/40 bg-yellow-300/15 p-4 text-left" onClick={tapBait}>
            <div className="font-bold">✨ SHINY BAIT</div>
            <div className="text-slate-200 text-sm">Tap me for absolutely nothing.</div>
          </button>
        ) : (
          <div className="rounded-2xl border border-slate-800 bg-slate-950/30 p-4 text-slate-400 text-sm">
            Bait is hiding… (don’t get comfortable)
          </div>
        )}

        <button className="btn-secondary" onClick={tapOutside} disabled={!running}>
          (Oops) I tapped randomly
        </button>

        <div className="text-slate-400 text-sm">
          Live stats: taps <b>{taps}</b>, bait <b>{baitTaps}</b>, mis <b>{misTaps}</b>
        </div>
      </div>
    </div>
  );
}