export default function Toast({ toast, onClose }) {
  if (!toast) return null;
  return (
    <div className="fixed bottom-4 left-0 right-0 px-4 z-50">
      <div className="mx-auto max-w-md card border-slate-700 flex items-start justify-between gap-3">
        <div>
          <div className="font-semibold">{toast.title || "Heads up"}</div>
          <div className="text-slate-300 text-sm mt-1 whitespace-pre-wrap">{toast.message}</div>
        </div>
        <button className="btn-secondary" onClick={onClose}>OK</button>
      </div>
    </div>
  );
}