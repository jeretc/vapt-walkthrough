import { useCallback, useEffect, useMemo, useState } from "react";
import { Play, Pause, RotateCcw, Loader2 } from "lucide-react";
import Terminal from "../components/Terminal";
import PortMap from "../components/PortMap";
import { engagement, replayScript, methodologyPhases } from "../data/engagement";

// Map script phase → ports to light up on the map.
const PHASE_PORTS = {
  1: [],                                                       // recon: nothing yet
  2: [21, 22, 25, 80, 443, 3306, 1433, 8080],                 // scanning finds everything
  3: [443, 22],                                                // vuln id highlights https/ssh
  4: [21, 80, 53],                                             // validation touches ftp/http/dns
  5: [21, 22, 25, 80, 443, 3306, 1433, 8080],                 // full picture
};

const CMD_TYPING_MS = 28;
const OUT_MS = 380;

// Convert one replayScript entry into renderable Terminal entries.
function linesToEntries(lines) {
  return lines.map((l) => {
    if (l.kind === "cmd") return { type: "cmd", text: l.text };
    if (l.kind === "banner") return { type: "banner", text: l.text };
    if (l.kind === "note") return { type: "note", text: l.text };
    return { type: "out", text: l.text };
  });
}

export default function Replay() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [cursor, setCursor] = useState({ i: 0, j: 0 });
  const [typed, setTyped] = useState("");

  const stop = useCallback(() => setPlaying(false), []);

  const reset = useCallback(() => {
    setCursor({ i: 0, j: 0 });
    setTyped("");
    setPlaying(true);
  }, []);

  // Derive the rendered terminal entries from the cursor position.
  const entries = useMemo(() => {
    const out = [];
    const push = (l) => {
      if (l.kind === "cmd") out.push({ type: "cmd", text: l.text });
      else if (l.kind === "banner") out.push({ type: "banner", text: l.text });
      else if (l.kind === "note") out.push({ type: "note", text: l.text });
      else out.push({ type: "out", text: l.text });
    };
    for (let s = 0; s < cursor.i && s < replayScript.length; s++) {
      replayScript[s].lines.forEach(push);
    }
    const step = replayScript[cursor.i];
    if (step) {
      for (let k = 0; k < cursor.j && k < step.lines.length; k++) push(step.lines[k]);
      const cur = step.lines[cursor.j];
      if (cur) {
        if (cur.kind === "cmd") out.push({ type: "cmd", text: typed });
        else push(cur);
      }
    }
    return out;
  }, [cursor, typed]);

  // Ports are revealed once a phase has started.
  const activePorts = useMemo(() => {
    const set = new Set();
    for (let s = 0; s <= cursor.i && s < replayScript.length; s++) {
      const ph = replayScript[s].phase;
      if (typeof ph === "number") (PHASE_PORTS[ph] || []).forEach((p) => set.add(p));
    }
    return [...set];
  }, [cursor.i]);

  // Current methodology phase for the progress rail.
  const phaseIdx = useMemo(() => {
    const ph = replayScript[cursor.i]?.phase;
    return typeof ph === "number" ? ph : 0;
  }, [cursor.i]);

  // Scheduler: advance the cursor on a timer based on the current line.
  useEffect(() => {
    if (!playing) return undefined;
    if (cursor.i >= replayScript.length) {
      setPlaying(false);
      return undefined;
    }
    const step = replayScript[cursor.i];
    if (!step) return undefined;
    if (cursor.j >= step.lines.length) {
      const t = setTimeout(() => setCursor({ i: cursor.i + 1, j: 0 }), (step.delay || 800) / speed);
      return () => clearTimeout(t);
    }
    const line = step.lines[cursor.j];
    if (line.kind === "cmd") {
      if (typed.length < line.text.length) {
        const t = setTimeout(() => setTyped(line.text.slice(0, typed.length + 2)), CMD_TYPING_MS / speed);
        return () => clearTimeout(t);
      }
      const t = setTimeout(() => {
        setTyped("");
        setCursor({ i: cursor.i, j: cursor.j + 1 });
      }, OUT_MS / speed);
      return () => clearTimeout(t);
    }
    const delay = cursor.j === 0 ? step.delay : OUT_MS;
    const t = setTimeout(() => setCursor({ i: cursor.i, j: cursor.j + 1 }), (delay || OUT_MS) / speed);
    return () => clearTimeout(t);
  }, [playing, cursor, typed, speed]);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-mono text-lg font-bold text-slate-100">
            <span className="text-phosphor">$</span> demo_replay
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Step through the full engagement against{" "}
            <span className="font-mono text-phosphor">{engagement.client}</span>.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            aria-label="Playback speed"
            className="rounded-md border border-edge bg-panel px-2 py-1.5 font-mono text-xs text-slate-300 outline-none focus:border-phosphor/40"
          >
            <option value={0.5}>0.5×</option>
            <option value={1}>1×</option>
            <option value={2}>2×</option>
            <option value={4}>4×</option>
          </select>
          {playing ? (
            <button
              onClick={stop}
              className="flex items-center gap-1.5 rounded-md border border-edge bg-panel px-3 py-1.5 font-mono text-xs text-slate-300 transition hover:border-phosphor/40 hover:text-phosphor"
            >
              <Pause size={14} /> Pause
            </button>
          ) : (
            <button
              onClick={() => setPlaying(true)}
              className="flex items-center gap-1.5 rounded-md border border-phosphor/40 bg-phosphor/10 px-3 py-1.5 font-mono text-xs text-phosphor transition hover:bg-phosphor/20"
            >
              <Play size={14} /> Resume
            </button>
          )}
          <button
            onClick={reset}
            className="flex items-center gap-1.5 rounded-md border border-edge bg-panel px-3 py-1.5 font-mono text-xs text-slate-300 transition hover:border-phosphor/40 hover:text-phosphor"
          >
            <RotateCcw size={14} /> Reset
          </button>
        </div>
      </header>

      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <Terminal entries={entries} className="h-[560px] rounded-lg border border-edge" />

        <aside className="space-y-5">
          <PortMap activePorts={activePorts} />

          {/* Phase progress */}
          <div className="panel-border p-4">
            <p className="mb-3 font-mono text-[10px] uppercase tracking-widest text-slate-500">
              Methodology progress
            </p>
            <ol className="space-y-2">
              {methodologyPhases.map((p) => {
                const done = p.n < phaseIdx;
                const active = p.n === phaseIdx;
                return (
                  <li
                    key={p.n}
                    className={`flex items-center gap-2.5 rounded-md px-2 py-1.5 font-mono text-xs transition ${
                      active ? "bg-panel2 text-phosphor" : done ? "text-slate-300" : "text-slate-600"
                    }`}
                    style={active ? { boxShadow: "0 0 12px rgba(51,255,153,0.15)" } : undefined}
                  >
                    <span
                      className="grid h-5 w-5 place-items-center rounded-full border text-[9px]"
                      style={{
                        borderColor: active ? "#33ff99" : done ? "#33ff99" : "#1c2b42",
                        color: active || done ? "#33ff99" : "#64748b",
                      }}
                    >
                      {p.n}
                    </span>
                    {p.name}
                    {active && <Loader2 size={12} className="ml-auto animate-spin text-phosphor" />}
                  </li>
                );
              })}
            </ol>
          </div>
        </aside>
      </div>
    </main>
  );
}
