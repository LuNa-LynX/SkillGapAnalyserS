export default function ProgressBar({ label, value, hint }) {
  const v = Math.max(0, Math.min(100, Number(value || 0)));
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-sm">
        <div className="font-semibold">{label}</div>
        <div className="text-slate-300">{v}</div>
      </div>
      <div className="h-3 rounded-full bg-slate-800 border border-slate-700 overflow-hidden">
        <div className="h-full bg-slate-200" style={{ width: `${v}%` }} />
      </div>
      {hint ? <div className="text-xs text-slate-400">{hint}</div> : null}
    </div>
  );
}