import { Link } from "react-router-dom";
import {
  Terminal,
  Radar,
  FileText,
  ShieldHalf,
  ChevronRight,
  Activity,
  Boxes,
  AlertTriangle,
} from "lucide-react";
import { engagement, methodologyPhases, toolsUsed } from "../data/engagement";
import { keyFindings, riskSummary, severityOf, executiveScore } from "../data/findings";
import SeverityBadge from "../components/SeverityBadge";

const modes = [
  {
    to: "/replay",
    icon: Terminal,
    title: "Demo Replay",
    tag: "Watch an engagement",
    desc: "Step through a full external VAPT engagement against Acme Global Solutions - live terminal, real commands, from recon to report.",
    accent: "#33ff99",
    bullets: ["5 methodology phases", "Live typing terminal", "Network port map"],
  },
  {
    to: "/scan",
    icon: Radar,
    title: "Live Scan",
    tag: "Scan your own target",
    desc: "Run safe, non-intrusive checks against a host you own: open ports, security headers, TLS posture, and zone-transfer exposure.",
    accent: "#4cc3ff",
    bullets: ["Authorization-gated", "Safe & non-intrusive", "Real-time results"],
  },
  {
    to: "/report",
    icon: FileText,
    title: "Report Generator",
    tag: "Build the PDF",
    desc: "Generate a professional, client-ready VAPT report with risk summary, detailed findings, and remediation plan.",
    accent: "#ff7a45",
    bullets: ["16 structured findings", "Executive risk score", "PDF download"],
  },
];

export default function Home() {
  return (
    <main>
      {/* Hero */}
      <section className="grid-bg relative overflow-hidden border-b border-edge">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:py-24">
          <div className="max-w-3xl">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-phosphor/30 bg-phosphor/5 px-3 py-1 font-mono text-xs text-phosphor">
              <span className="h-1.5 w-1.5 animate-pulseglow rounded-full bg-phosphor" />
              ever wondered how a real VAPT is done?
            </p>
            <h1 className="text-3xl font-bold leading-tight text-slate-100 sm:text-5xl">
              An interactive walkthrough of a{" "}
              <span className="bg-gradient-to-r from-phosphor to-sky bg-clip-text text-transparent">
                Vulnerability Assessment & Penetration Test
              </span>
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg">
              This is the{" "}
              <span className="font-mono text-phosphor">VAPT Walkthrough</span> - a hands-on
              platform that replays a complete external assessment end-to-end, lets you run safe
              scans against your own infrastructure, and generates a professional report. Built to
              help the security community see exactly how the work is done.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/replay"
                className="group flex items-center gap-2 rounded-lg bg-phosphor px-5 py-2.5 font-mono text-sm font-bold text-black shadow-glow transition hover:bg-phosphor-bright"
              >
                <Terminal size={16} />
                Launch Demo Replay
                <ChevronRight size={15} className="transition group-hover:translate-x-0.5" />
              </Link>
              <Link
                to="/scan"
                className="flex items-center gap-2 rounded-lg border border-edge bg-panel px-5 py-2.5 font-mono text-sm text-slate-300 transition hover:border-phosphor/40 hover:text-phosphor"
              >
                <Radar size={16} />
                Try Live Scan
              </Link>
            </div>
          </div>

          {/* Stat strip */}
          <div className="mt-14 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "Findings", value: "16" },
              { label: "Critical", value: "1", color: "#ff3b5c" },
              { label: "High", value: "3", color: "#ff7a45" },
              { label: "Risk score", value: `${executiveScore}/10`, color: "#ffc857" },
            ].map((s) => (
              <div key={s.label} className="panel-border px-4 py-4">
                <p
                  className="font-mono text-3xl font-bold"
                  style={{ color: s.color || "#33ff99" }}
                >
                  {s.value}
                </p>
                <p className="mt-1 font-mono text-[11px] uppercase tracking-widest text-slate-500">
                  {s.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mode cards */}
      <section className="mx-auto max-w-7xl px-4 py-14">
        <h2 className="font-mono text-lg font-bold text-slate-100">
          <span className="text-phosphor">$</span> pick_your_mode
        </h2>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {modes.map(({ to, icon: Icon, title, tag, desc, accent, bullets }) => (
            <Link
              key={to}
              to={to}
              className="group panel-border flex flex-col p-5 transition hover:-translate-y-1 hover:border-phosphor/30"
            >
              <div
                className="mb-4 grid h-11 w-11 place-items-center rounded-lg"
                style={{
                  color: accent,
                  backgroundColor: `${accent}14`,
                  border: `1px solid ${accent}44`,
                  boxShadow: `0 0 18px ${accent}22`,
                }}
              >
                <Icon size={20} />
              </div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-slate-500">{tag}</p>
              <h3 className="mt-1 text-xl font-bold text-slate-100">{title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-400">{desc}</p>
              <ul className="mt-4 space-y-1.5">
                {bullets.map((b) => (
                  <li key={b} className="flex items-center gap-2 font-mono text-xs text-slate-300">
                    <span style={{ color: accent }}>▸</span> {b}
                  </li>
                ))}
              </ul>
              <span
                className="mt-5 inline-flex items-center gap-1 font-mono text-xs transition group-hover:gap-2"
                style={{ color: accent }}
              >
                Open mode <ChevronRight size={13} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Methodology */}
      <section className="border-y border-edge bg-panel/40">
        <div className="mx-auto max-w-7xl px-4 py-14">
          <div className="flex items-center gap-3">
            <Activity size={20} className="text-phosphor" />
            <h2 className="font-mono text-lg font-bold text-slate-100">The 5-phase methodology</h2>
          </div>
          <p className="mt-2 max-w-2xl text-sm text-slate-400">
            The assessment followed {engagement.methodology.join(" · ")}, a non-intrusive,
            non-destructive engagement against {engagement.target}.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {methodologyPhases.map((p, i) => (
              <div key={p.n} className="panel-border relative p-4">
                <span className="font-mono text-[10px] uppercase tracking-widest" style={{ color: p.color }}>
                  phase {String(p.n).padStart(2, "0")}
                </span>
                <h3 className="mt-1.5 font-bold text-slate-100">{p.name}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{p.desc}</p>
                {i < methodologyPhases.length - 1 && (
                  <ChevronRight className="absolute -right-3 top-1/2 hidden -translate-y-1/2 text-edge lg:block" size={16} />
                )}
              </div>
            ))}
          </div>

          {/* Tools */}
          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <div>
              <h3 className="mb-3 flex items-center gap-2 font-mono text-sm font-bold text-slate-100">
                <Boxes size={16} className="text-phosphor" /> Toolbox
              </h3>
              <div className="panel-border overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-edge bg-panel2 font-mono uppercase tracking-wider text-slate-500">
                      <th className="px-4 py-2">Tool</th>
                      <th className="px-4 py-2">Purpose</th>
                      <th className="px-4 py-2">Version</th>
                    </tr>
                  </thead>
                  <tbody>
                    {toolsUsed.map((t) => (
                      <tr key={t.tool} className="border-b border-edge/60 last:border-0 hover:bg-panel2/60">
                        <td className="px-4 py-2 font-mono font-bold text-phosphor">{t.tool}</td>
                        <td className="px-4 py-2 text-slate-400">{t.purpose}</td>
                        <td className="px-4 py-2 font-mono text-slate-500">{t.version}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Key findings */}
            <div>
              <h3 className="mb-3 flex items-center gap-2 font-mono text-sm font-bold text-slate-100">
                <AlertTriangle size={16} className="text-amber" /> Key findings at a glance
              </h3>
              <div className="panel-border divide-y divide-edge/60 overflow-hidden">
                {keyFindings.map((k) => (
                  <div key={k.id} className="flex items-center gap-3 px-4 py-3">
                    <SeverityBadge severity={k.severity} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-slate-200">{k.label}</p>
                      <p className="font-mono text-[10px] text-slate-500">{k.cve}</p>
                    </div>
                    <span className="hidden text-right text-[10px] text-slate-500 sm:block">{k.action}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Risk summary */}
      <section className="mx-auto max-w-7xl px-4 py-14">
        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <h2 className="font-mono text-lg font-bold text-slate-100">Risk summary</h2>
            <div className="mt-6 space-y-3">
              {riskSummary.map((r) => {
                const s = severityOf(r.severity);
                return (
                  <div key={r.severity} className="flex items-center gap-3">
                    <span className="w-24 font-mono text-xs uppercase" style={{ color: s.color }}>
                      {s.label}
                    </span>
                    <div className="h-3 flex-1 overflow-hidden rounded-full bg-panel2">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${r.pct}%`,
                          background: s.color,
                          boxShadow: `0 0 10px ${s.color}66`,
                        }}
                      />
                    </div>
                    <span className="w-12 text-right font-mono text-xs text-slate-400">
                      {r.count} · {r.pct}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="panel-border flex items-center gap-6 p-6">
            <div className="text-center">
              <p className="font-mono text-[11px] uppercase tracking-widest text-slate-500">
                Executive risk
              </p>
              <p className="mt-1 font-mono text-5xl font-bold text-amber" style={{ textShadow: "0 0 30px rgba(255,180,84,0.5)" }}>
                {executiveScore}
              </p>
              <p className="mt-1 font-mono text-xs text-slate-400">/ 10 - HIGH</p>
            </div>
            <div className="flex-1 space-y-3">
              <p className="text-sm leading-relaxed text-slate-400">
                An executive risk score of <span className="font-bold text-amber">7.2/10</span> was
                assigned - immediate action is required on the critical finding. All validation was
                performed safely and non-destructively.
              </p>
              <Link
                to="/report"
                className="inline-flex items-center gap-1.5 rounded-md border border-edge px-3 py-1.5 font-mono text-xs text-slate-300 transition hover:border-phosphor/40 hover:text-phosphor"
              >
                See full report <ChevronRight size={12} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-edge py-8 text-center font-mono text-[11px] text-slate-600">
        <p>
          VAPT Walkthrough - educational demo. All targets, findings, and credentials are
          fictitious. <span className="text-phosphor">#LearnSecurity</span>
        </p>
        <p className="mt-1 flex items-center justify-center gap-1">
          <ShieldHalf size={11} /> never test a system you don't own or have written authorization
          for.
        </p>
      </footer>
    </main>
  );
}
