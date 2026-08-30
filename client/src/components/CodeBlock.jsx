import { useState } from "react";
import { Check, Copy } from "lucide-react";

export default function CodeBlock({ code, title }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <div className="overflow-hidden rounded-lg border border-edge bg-black/50">
      <div className="flex items-center justify-between border-b border-edge bg-panel px-3 py-1.5">
        <span className="font-mono text-[10px] uppercase tracking-widest text-slate-500">
          {title || "command"}
        </span>
        <button
          onClick={copy}
          className="flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[10px] text-slate-400 transition hover:bg-panel2 hover:text-phosphor"
          aria-label="Copy to clipboard"
        >
          {copied ? <Check size={11} className="text-phosphor" /> : <Copy size={11} />}
          {copied ? "copied" : "copy"}
        </button>
      </div>
      <pre className="overflow-x-auto p-3 font-mono text-xs leading-relaxed text-phosphor">
        {code}
      </pre>
    </div>
  );
}
