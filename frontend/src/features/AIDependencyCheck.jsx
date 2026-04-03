import { useState } from "react";
import Loading from "../components/Loading.jsx";
import { api } from "../api.js";

export default function AIDependencyCheck({ onToast, onRefresh }) {
  const [question, setQuestion] = useState("");
  const [option1, setOption1] = useState("");
  const [option2, setOption2] = useState("");
  const [stage, setStage] = useState(1); // 1: question, 2: options, 3: ai
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  function next() {
    if (stage === 1) {
      if (question.trim().length < 5) return onToast({ title: "Add a question", message: "At least 5 characters." });
      setStage(2);
      return;
    }
    if (stage === 2) {
      if (option1.trim().length < 2 || option2.trim().length < 2) {
        return onToast({ title: "List 2 options", message: "Enter both option fields before asking AI." });
      }
      setStage(3);
    }
  }

  async function askAI() {
    setLoading(true);
    setResult(null);
    const r = await api.aiDependency({
      question: question.trim(),
      option1: option1.trim(),
      option2: option2.trim(),
      thinkFirst: true
    });
    setLoading(false);

    if (!r.ok) return onToast({ title: "AI suggestion failed", message: r.message });
    setResult(r);
    onRefresh?.();
  }

  function reset() {
    setQuestion(""); setOption1(""); setOption2(""); setResult(null); setStage(1);
  }

  return (
    <div className="card">
      <div className="text-lg font-bold">AI Dependency Check</div>
      <div className="text-slate-300 text-sm mt-1">
        You must list 2 options first. Then AI can suggest.
      </div>

      {stage === 1 ? (
        <div className="mt-3 space-y-2">
          <input className="input" value={question} onChange={(e)=>setQuestion(e.target.value)} placeholder="Decision question (small!)" maxLength={200} />
          <button className="btn" onClick={next}>Next</button>
        </div>
      ) : null}

      {stage === 2 ? (
        <div className="mt-3 space-y-2">
          <div className="badge">🧠 Think first: list 2 options</div>
          <input className="input" value={option1} onChange={(e)=>setOption1(e.target.value)} placeholder="Option 1" maxLength={120} />
          <input className="input" value={option2} onChange={(e)=>setOption2(e.target.value)} placeholder="Option 2" maxLength={120} />
          <div className="flex gap-2">
            <button className="btn-secondary" onClick={() => setStage(1)}>Back</button>
            <button className="btn" onClick={next}>Unlock AI</button>
          </div>
        </div>
      ) : null}

      {stage === 3 ? (
        <div className="mt-3 space-y-2">
          <div className="badge">✅ Think-first detected</div>
          <button className="btn" onClick={askAI} disabled={loading}>Ask AI</button>
          {loading ? <Loading text="Thinking…" /> : null}

          {result ? (
            <div className="mt-3 space-y-2 text-sm text-slate-300">
              <div><span className="font-semibold text-slate-100">Suggestion:</span> {result.suggestion}</div>
              {result.reason ? <div><span className="font-semibold text-slate-100">Reason:</span> {result.reason}</div> : null}
              {result.nudge ? <div><span className="font-semibold text-slate-100">Nudge:</span> {result.nudge}</div> : null}
              <button className="btn-secondary mt-2" onClick={reset}>New question</button>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}