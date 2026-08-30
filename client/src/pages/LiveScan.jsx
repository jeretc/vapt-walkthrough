import { useState } from "react";
import {
  Radar,
  ShieldAlert,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Info,
  Globe,
  Lock,
  KeyRound,
  RefreshCw,
} from "lucide-react";
import SeverityBadge from "../components/SeverityBadge";

const LIVE_DEMO_TARGET = "scanme.nmap.org";

const CHECKS = [
  {
    id: "ports",
    icon: Globe,
    label: "Open ports",
    desc: "Safe TCP connect to common service ports",
    endpoint: "/api/scan/ports",
  },
  {
    id: "headers",
    icon: ShieldAlert,
    label: "Security headers",
    desc: "HTTP response header posture",
    endpoint: "/api/scan/headers",
  },
  {
    id: "tls",
    icon: Lock,
    label: "TLS posture",
    desc: "TLS protocol & cipher negotiation",
    endpoint: "/api/scan/tls",
  },
  {
    id: "zone",
    icon: KeyRound,
    label: "Zone transfer",
    desc: "DNS NS/SOA + AXFR exposure check",
    endpoint: "/api/scan/zone",
  },
];

const INITIAL_RESULTS = {
  ports: null,
  headers: null,
  tls: null,
  zone: null,
};

function ResultCard({ check, result }) {
  if (!result) return null;
  const ok = result.status === "ok";
  const warn = result.status === "warn";
  const Icon = warn ? AlertTriangle : ok ? CheckCircle2 : Info;
  const iconColor = warn ? "text-amber" : ok ? "text-phosphor" : "text-slate-400";
  return (
    <div className="panel-border animate-fadeup p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">
          {check.label} <span className="text-edge">·</span> {check.desc}
        </p>
        <div className="flex items-center gap-2">
          {result.simulated !== undefined && (
            <span
              className={`rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest ${
                result.simulated
                  ? "border-amber/40 bg-amber/10 text-amber"
                  : "border-phosphor/40 bg-phosphor/10 text-phosphor"
              }`}
            >
              {result.simulated ? "Simulated" : "Live"}
            </span>
          )}
          <Icon size={15} className={iconColor} />
        </div>
      </div>

      {result.message && (
        <p className="mb-3 font-mono text-xs" style={{ color: warn ? "#ffc857" : "#9aa7bd" }}>
          {result.message}
        </p>
      )}

      {result.rows && result.rows.length > 0 && (
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-edge font-mono uppercase tracking-wider text-slate-500">
              {result.columns.map((c) => (
                <th key={c} className="px-2 py-1.5 first:pl-0">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {result.rows.map((row, i) => {
              const warnRow = row.risk && row.risk.toLowerCase().includes("no");
              return (
                <tr key={i} className="border-b border-edge/60 last:border-0">
                  {result.columns.map((c, j) => (
                    <td
                      key={j}
                      className="px-2 py-1.5 font-mono first:pl-0"
                      style={{ color: warnRow && j > 0 ? "#ff7a45" : j === 0 ? "#33ff99" : "#cbd5e1" }}
                    >
                      {row[c]}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      {result.finding && (
        <div className="mt-3">
          <SeverityBadge severity={result.severity} />
        </div>
      )}
    </div>
  );
}

export default function LiveScan() {
  const [target, setTarget] = useState("");
  const [authorized, setAuthorized] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [waking, setWaking] = useState(false);
  const [running, setRunning] = useState(null); // check id currently running
  const [results, setResults] = useState(INITIAL_RESULTS);
  const [error, setError] = useState(null);

  const validTarget = /^([a-z0-9-]+\.)+[a-z]{2,}$|^\d{1,3}(\.\d{1,3}){3}$/i.test(target.trim());

  const run = async () => {
    if (!validTarget || !authorized) return;
    setScanning(true);
    setError(null);
    setResults(INITIAL_RESULTS);
    const t = target.trim();

    // The free-tier API sleeps after inactivity and can take ~50s to wake -
    // ping it first so the actual scan requests below don't hit a cold start
    // and time out on the first check.
    setWaking(true);
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 60000);
      await fetch("/api/health", { signal: controller.signal }).catch(() => {});
      clearTimeout(timeout);
    } finally {
      setWaking(false);
    }

    for (const check of CHECKS) {
      setRunning(check.id);
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 35000);
      try {
        const res = await fetch(check.endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ target: t }),
          signal: controller.signal,
        });
        const data = await res.json();
        if (!res.ok) {
          setResults((r) => ({ ...r, [check.id]: { status: "info", message: data.error || "Check failed" } }));
        } else {
          const result = data.result || data;
          setResults((r) => ({ ...r, [check.id]: { ...result, simulated: data.simulated } }));
        }
      } catch {
        setResults((r) => ({ ...r, [check.id]: { status: "info", message: "Check unavailable - is the API running?" } }));
      } finally {
        clearTimeout(timeout);
      }
    }
    setRunning(null);
    setScanning(false);
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <header className="mb-6">
        <h1 className="font-mono text-lg font-bold text-slate-100">
          <span className="text-phosphor">$</span> live_scan
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Safe, non-intrusive checks against a host <span className="text-slate-200">you own</span>. No exploits, no
          intrusive traffic - just connect-level inspection.
        </p>
      </header>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-md border border-sky/30 bg-sky/5 px-4 py-3">
        <p className="max-w-2xl text-xs text-slate-300">
          <span className="font-mono font-bold text-sky">Public demo:</span> only{" "}
          <span className="font-mono text-sky">{LIVE_DEMO_TARGET}</span> (Nmap's own public test host) returns{" "}
          <span className="text-slate-100">live, real</span> results here. Any other host or IP you enter returns{" "}
          <span className="text-slate-100">simulated</span> results - each result card is labeled accordingly. To
          scan a host you actually own, clone the repo and run it locally.
        </p>
        <button
          onClick={() => setTarget(LIVE_DEMO_TARGET)}
          className="shrink-0 rounded-md border border-sky/40 bg-sky/10 px-3 py-1.5 font-mono text-xs text-sky transition hover:bg-sky/20"
        >
          Use live demo target
        </button>
      </div>

      {/* Input panel */}
      <section className="panel-border p-5">
        <label className="block font-mono text-[10px] uppercase tracking-widest text-slate-500" htmlFor="target">
          Target host
        </label>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <input
            id="target"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            placeholder="203.0.113.45  or  www.acmeglobal.com"
            spellCheck={false}
            className="min-w-0 flex-1 rounded-md border border-edge bg-black/50 px-3 py-2 font-mono text-sm text-phosphor placeholder:text-slate-600 outline-none focus:border-phosphor/40"
          />
          <button
            onClick={run}
            disabled={!validTarget || !authorized || scanning}
            className="flex items-center gap-2 rounded-md bg-phosphor px-4 py-2 font-mono text-sm font-bold text-black shadow-glow transition hover:bg-phosphor-bright disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
          >
            {scanning ? <Loader2 size={15} className="animate-spin" /> : <Radar size={15} />}
            {waking ? "Waking up server…" : scanning ? "Scanning…" : "Start scan"}
          </button>
        </div>

        {waking && (
          <p className="mt-2 font-mono text-xs text-slate-500">
            This demo API sleeps after inactivity (free-tier hosting) - waking it up can take up to ~50s on a cold
            start. Thanks for your patience.
          </p>
        )}

        <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-xs text-slate-400">
          <input
            type="checkbox"
            checked={authorized}
            onChange={(e) => setAuthorized(e.target.checked)}
            className="mt-0.5 accent-phosphor"
          />
          <span>
            I confirm I am authorized to test this host. Unauthorized scanning is illegal in most jurisdictions -
            this platform performs connect-level checks only and is intended for hosts you own.
          </span>
        </label>
        {!validTarget && target && (
          <p className="mt-2 font-mono text-xs text-danger">Invalid host format - use an IPv4 or hostname.</p>
        )}
        {error && <p className="mt-2 font-mono text-xs text-danger">{error}</p>}
      </section>

      {/* Running indicator */}
      {running && (
        <div className="mt-5 flex items-center gap-2 rounded-md border border-phosphor/30 bg-phosphor/5 px-4 py-2.5 font-mono text-xs text-phosphor">
          <Loader2 size={13} className="animate-spin" />
          Running: {CHECKS.find((c) => c.id === running)?.label}…
        </div>
      )}

      {/* Results */}
      <section className="mt-5 grid gap-4">
        {CHECKS.map((check) => (
          <ResultCard key={check.id} check={check} result={results[check.id]} />
        ))}
        {scanning === false && !running && !results.ports && !error && (
          <div className="rounded-md border border-edge bg-panel/50 px-4 py-6 text-center font-mono text-xs text-slate-500">
            Results will appear here after you authorize and start a scan.
          </div>
        )}
      </section>

      <footer className="mt-8 flex items-center gap-2 font-mono text-[11px] text-slate-600">
        <RefreshCw size={11} />
        Scans respect the server's rate limit and run with a timeout - see <span className="text-slate-500">server/.env.example</span>.
      </footer>
    </main>
  );
}
