export default function Loading({ text = "Loading..." }) {
  return (
    <div className="flex items-center gap-3 text-slate-300">
      <div className="h-4 w-4 rounded-full border-2 border-slate-700 border-t-slate-200 animate-spin" />
      <span>{text}</span>
    </div>
  );
}