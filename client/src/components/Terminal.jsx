import { useEffect, useRef } from "react";

// A lightweight, dependency-free terminal renderer.
// `entries` is an array of already-computed lines:
//   { type: "cmd", text }   → prompt + command (phosphor)
//   { type: "out", text }   → plain output
//   { type: "note", text }  → dimmed comment line
//   { type: "banner", text: [lines] } → ASCII banner block (green)
//   { type: "info", text, color } → status line with optional color

export default function Terminal({ entries, prompt = "root@vapt:~#", className = "" }) {
  const scrollRef = useRef(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [entries]);

  return (
    <div
      ref={scrollRef}
      className={`overflow-x-auto overflow-y-auto bg-black/70 font-mono text-[13px] leading-relaxed ${className}`}
      role="log"
      aria-label="Terminal output"
    >
      <div className="min-h-full p-4">
        {entries.map((e, i) => {
          if (e.type === "cmd") {
            return (
              <div key={i} className="break-words whitespace-pre-wrap text-phosphor">
                <span className="select-none text-phosphor-dim">{prompt} </span>
                {e.text}
              </div>
            );
          }
          if (e.type === "out") {
            return (
              <div key={i} className="break-words whitespace-pre-wrap text-slate-300">
                {e.text}
              </div>
            );
          }
          if (e.type === "note") {
            return (
              <div key={i} className="break-words whitespace-pre-wrap text-slate-500 italic">
                {e.text}
              </div>
            );
          }
          if (e.type === "banner") {
            return (
              <pre
                key={i}
                className="whitespace-pre font-mono text-[11px] leading-snug text-phosphor"
                style={{ textShadow: "0 0 8px rgba(51,255,153,0.5)" }}
              >
                {e.text.join("\n")}
              </pre>
            );
          }
          // info
          return (
            <div
              key={i}
              className="break-words whitespace-pre-wrap font-mono text-xs"
              style={{ color: e.color || "#9aa7bd" }}
            >
              {e.text}
            </div>
          );
        })}
        {entries.length === 0 && (
          <div className="flex items-center gap-2 text-slate-500">
            <span className="text-phosphor-dim">{prompt}</span>
            <span className="caret" />
          </div>
        )}
      </div>
    </div>
  );
}
