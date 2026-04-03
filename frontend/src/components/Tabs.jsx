export default function Tabs({ tab, setTab }) {
  const items = ["Dashboard", "Simulator", "Challenges", "History"];
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-slate-950/90 border-t border-slate-800 backdrop-blur px-3 py-2">
      <div className="mx-auto max-w-md grid grid-cols-4 gap-2">
        {items.map((x) => (
          <button
            key={x}
            onClick={() => setTab(x)}
            className={`rounded-xl py-2 text-sm border ${
              tab === x ? "bg-slate-200 text-slate-950 border-slate-200" : "bg-slate-900 text-slate-200 border-slate-800"
            }`}
          >
            {x}
          </button>
        ))}
      </div>
    </div>
  );
}