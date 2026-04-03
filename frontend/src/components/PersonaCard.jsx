export default function PersonaCard({ persona }) {
  if (!persona) return null;
  return (
    <div className="card">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-xs text-slate-400">Scroll Persona</div>
          <div className="text-xl font-bold mt-1">{persona.name}</div>
        </div>
        <div className="badge">🧠 {persona.name.split(" ")[0]}</div>
      </div>

      <div className="mt-3">
        <div className="text-sm font-semibold">Traits</div>
        <ul className="mt-2 text-slate-300 text-sm list-disc pl-5 space-y-1">
          {(persona.traits || []).map((t, i) => <li key={i}>{t}</li>)}
        </ul>
      </div>

      <div className="mt-3">
        <div className="text-sm font-semibold">Growth direction</div>
        <div className="text-slate-300 text-sm mt-1">{persona.growth}</div>
      </div>
    </div>
  );
}