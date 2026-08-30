import { severityOf } from "../data/findings";

export default function SeverityBadge({ severity, size = "sm" }) {
  const s = severityOf(severity);
  const pad = size === "lg" ? "px-3 py-1 text-xs" : "px-2 py-0.5 text-[10px]";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-mono font-bold uppercase tracking-wider ${pad}`}
      style={{ color: s.color, backgroundColor: s.bg, border: `1px solid ${s.color}44` }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: s.color, boxShadow: `0 0 6px ${s.color}` }} />
      {s.label}
    </span>
  );
}
