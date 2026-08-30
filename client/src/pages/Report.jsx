import { useState } from "react";
import { jsPDF } from "jspdf";
import {
  Download,
  FileText,
  ChevronDown,
  ChevronRight,
  ShieldCheck,
  TriangleAlert,
  Clock,
  ExternalLink,
} from "lucide-react";
import {
  engagement,
  methodologyPhases,
  toolsUsed,
  twentyTests,
  appendices,
} from "../data/engagement";
import {
  findings,
  riskSummary,
  severityOf,
  executiveScore,
} from "../data/findings";
import SeverityBadge from "../components/SeverityBadge";
import CodeBlock from "../components/CodeBlock";

// PDF builder - uses jsPDF's built-in Helvetica (mono-capable) font stack.
function buildPdf() {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 48; // margin

  const header = (text) => {
    if (y > H - 90) newPage();
    doc.setFont("courier", "bold");
    doc.setFontSize(15);
    doc.setTextColor(20, 40, 30);
    doc.text(text, M, y);
    y += 18;
  };
  const body = (text, size = 9.5, color = [60, 60, 60]) => {
    doc.setFont("courier", "normal");
    doc.setFontSize(size);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(text, W - M * 2);
    lines.forEach((l) => {
      if (y > H - 70) newPage();
      doc.text(l, M, y);
      y += size + 3;
    });
  };
  const newPage = () => {
    doc.addPage();
    y = M;
  };

  let y = M;
  doc.setFillColor(7, 11, 18);
  doc.rect(0, 0, W, 70, "F");
  doc.setTextColor(51, 255, 153);
  doc.setFont("courier", "bold");
  doc.setFontSize(18);
  doc.text("EXTERNAL VAPT ASSESSMENT REPORT", M, 42);
  doc.setFontSize(10);
  doc.setTextColor(220, 228, 240);
  doc.text(`${engagement.client} · Confidential`, M, 58);


  y = 96;
  header("1. Executive Summary");
  body(
    "CyberDefense Security conducted an external vulnerability assessment and penetration test against Acme Global Solutions' public-facing infrastructure. The assessment was non-intrusive and non-destructive, following industry-standard methodologies (OSSTMM, OWASP, NIST)."
  );
  body(`Target: ${engagement.target} (${engagement.hostname})`);
  body(`Scope: ${engagement.scope}`);
  body(`Assessment Date: ${engagement.assessmentDates}`);
  body(`Report Date: ${engagement.reportDate}`);
  body(`Version: ${engagement.version} · Classification: ${engagement.classification}`);
  y += 8;
  body(`Executive Risk Score: ${executiveScore}/10 - HIGH. Immediate action required on critical findings.`);

  y += 6;
  header("2. Risk Summary");
  doc.setFont("courier", "bold");
  doc.setFontSize(9);
  doc.setTextColor(40, 40, 40);
  doc.text("SEVERITY", M, y);
  doc.text("COUNT", M + 180, y);
  doc.text("PERCENTAGE", M + 260, y);
  y += 14;
  riskSummary.forEach((r) => {
    const s = severityOf(r.severity);
    doc.setFont("courier", "normal");
    doc.setTextColor(80, 80, 80);
    const rgb = s.color.replace("#", "").match(/.{2}/g).map((h) => parseInt(h, 16));
    doc.setFillColor(...rgb);
    doc.rect(M, y - 9, 8, 8, "F");
    doc.setTextColor(60, 60, 60);
    doc.text(s.label.toUpperCase(), M + 14, y);
    doc.text(String(r.count), M + 180, y);
    doc.text(`${r.pct}%`, M + 260, y);
    y += 15;
  });

  y += 6;
  header("3. Methodology & Tools");
  doc.setFont("courier", "bold");
  doc.setFontSize(9);
  doc.setTextColor(60, 60, 60);
  methodologyPhases.forEach((p) => {
    body(`Phase ${p.n} - ${p.name}: ${p.desc}`, 9, [90, 90, 90]);
  });
  y += 6;
  doc.setFont("courier", "bold");
  doc.text("TOOL", M, y);
  doc.text("PURPOSE", M + 120, y);
  doc.text("VERSION", M + 320, y);
  y += 14;
  toolsUsed.forEach((t) => {
    doc.setFont("courier", "normal");
    doc.setFontSize(9);
    doc.setTextColor(60, 60, 60);
    doc.text(t.tool, M, y);
    doc.text(doc.splitTextToSize(t.purpose, 190).join(" "), M + 120, y);
    doc.text(t.version, M + 320, y);
    y += 15;
  });


  newPage();
  header("4. Detailed Findings");
  findings.forEach((f) => {
    const s = severityOf(f.severity);
    if (y > H - 150) newPage();
    // Finding header block
    doc.setFillColor(7, 11, 18);
    doc.rect(0, y - 14, W, 26, "F");
    doc.setTextColor(51, 255, 153);
    doc.setFont("courier", "bold");
    doc.setFontSize(11);
    doc.text(`FINDING #${f.id} - ${s.label.toUpperCase()}`, M, y);
    doc.setFontSize(8.5);
    doc.setTextColor(220, 228, 240);
    doc.text(`${f.title}`, M, y + 11);
    y += 26;


    body(`Severity: ${s.label} (CVSS ${f.cvss})`);
    body(`Affected Service: ${f.service}`);
    if (f.cve) body(`CVE: ${f.cve}`);
    body(`Likelihood: ${f.likelihood}`);
    body(`Impact: ${f.impactSummary}`);
    y += 4;
    body(f.description);
    y += 6;

    if (f.commands?.length) {
      header("How It Was Discovered");
      f.commands.forEach((c) => {
        if (y > H - 90) newPage();
        doc.setFont("courier", "bold");
        doc.setFontSize(8.5);
        doc.setTextColor(30, 30, 30);
        doc.text(c.label, M, y);
        y += 12;
        doc.setFont("courier", "normal");
        doc.setFontSize(8);

        doc.setTextColor(80, 80, 80);
        const cmdLines = doc.splitTextToSize(c.cmd, W - M * 2);
        if (y + cmdLines.length * 10 > H - 60) newPage();
        doc.text(cmdLines, M, y);
        y += cmdLines.length * 10;
        if (c.output) {
          doc.setTextColor(120, 120, 120);
          const outLines = doc.splitTextToSize(c.output, W - M * 2);
          if (y + outLines.length * 10 > H - 60) newPage();
          doc.text(outLines, M, y);
          y += outLines.length * 10 + 4;
        }
      });
    }

    if (f.remediation?.length) {
      header("Remediation Steps");
      f.remediation.forEach((r) => {
        body(`[${r.priority}] ${r.action}`, 9, [50, 50, 50]);
        if (r.cmd) body(`   ${r.cmd}`, 8, [110, 110, 110]);
        y += 2;
      });
    }
    y += 10;
  });

  newPage();
  header("5. Complete Test Execution Summary (20 tests)");
  twentyTests.forEach((t) => {
    body(`Test ${t.id} - ${t.name}: ${t.desc}`, 9, [60, 60, 60]);
    y += 2;
  });

  y += 6;
  header("6. Appendices");
  appendices.forEach((a) => {
    body(`Appendix ${a.key} - ${a.title}: ${a.body}`, 9, [60, 60, 60]);
    y += 2;
  });

  return doc;
}

export default function Report() {
  const [open, setOpen] = useState(1);

  const download = () => {
    const doc = buildPdf();
    doc.save("External_VAPT_Assessment_Report_Acme_Global_Solutions.pdf");
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-mono text-lg font-bold text-slate-100">
            <span className="text-phosphor">$</span> report_generator
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Client-ready report for {engagement.client} - {findings.length} structured findings,
            executive summary, and remediation plan.
          </p>
        </div>
        <button
          onClick={download}
          className="flex items-center gap-2 rounded-md bg-phosphor px-4 py-2 font-mono text-sm font-bold text-black shadow-glow transition hover:bg-phosphor-bright"
        >
          <Download size={15} />
          Download PDF
        </button>
      </header>

      {/* Executive summary card */}
      <section className="panel-border p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">Executive summary</p>
            <h2 className="mt-1 text-lg font-bold text-slate-100">{engagement.client}</h2>
            <p className="mt-1 font-mono text-xs text-slate-400">
              {engagement.assessmentDates} · {engagement.reportDate} · v{engagement.version}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">Risk score</p>
              <p className="font-mono text-3xl font-bold text-amber">{executiveScore}<span className="text-sm text-slate-500">/10</span></p>
            </div>
            <ShieldCheck size={28} className="text-phosphor" />
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-slate-400">
          CyberDefense Security conducted an external vulnerability assessment and penetration test
          against Acme Global Solutions' public-facing infrastructure. The assessment was non-intrusive
          and non-destructive, following <span className="text-slate-200">{engagement.methodology.join(", ")}</span>.
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-md border border-edge bg-panel/60 px-4 py-3">
            <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">Target</p>
            <p className="mt-1 font-mono text-sm text-phosphor">{engagement.target}</p>
            <p className="font-mono text-xs text-slate-500">{engagement.hostname}</p>
          </div>
          <div className="rounded-md border border-edge bg-panel/60 px-4 py-3">
            <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">Scope</p>
            <p className="mt-1 text-sm text-slate-300">{engagement.scope}</p>
            <p className="mt-1 font-mono text-xs text-slate-500">{engagement.approach}</p>
          </div>
        </div>

        {/* Risk bars */}
        <div className="mt-6 space-y-2.5">
          {riskSummary.map((r) => {
            const s = severityOf(r.severity);
            return (
              <div key={r.severity} className="flex items-center gap-3">
                <span className="w-24 font-mono text-[11px] uppercase" style={{ color: s.color }}>
                  {s.label}
                </span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-panel2">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${r.pct}%`, background: s.color, boxShadow: `0 0 10px ${s.color}66` }}
                  />
                </div>
                <span className="w-14 text-right font-mono text-xs text-slate-400">{r.count} · {r.pct}%</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Findings accordion */}
      <section className="mt-8">
        <h2 className="mb-4 flex items-center gap-2 font-mono text-lg font-bold text-slate-100">
          <TriangleAlert size={18} className="text-amber" /> Detailed findings
        </h2>
        <div className="space-y-3">
          {findings.map((f) => {
            const s = severityOf(f.severity);
            const isOpen = open === f.id;
            return (
              <div key={f.id} className="panel-border overflow-hidden">
                <button
                  onClick={() => setOpen(isOpen ? null : f.id)}
                  className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition hover:bg-panel2/50"
                >
                  <SeverityBadge severity={f.severity} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-slate-100">{f.title}</span>
                    <span className="block font-mono text-[10px] text-slate-500">
                      {f.service} {f.cve && <>· {f.cve}</>} · CVSS {f.cvss}
                    </span>
                  </span>
                  {isOpen ? <ChevronDown size={16} className="shrink-0 text-slate-400" /> : <ChevronRight size={16} className="shrink-0 text-slate-400" />}
                </button>

                {isOpen && (
                  <div className="animate-fadeup border-t border-edge/60 px-4 py-4">
                    <div className="grid gap-4 lg:grid-cols-[1fr_220px]">
                      <div className="space-y-4">
                        <p className="text-sm leading-relaxed text-slate-400">{f.description}</p>

                        <div>
                          <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-slate-500">How it was discovered</p>
                          <div className="space-y-3">
                            {f.commands.map((c) => (
                              <CodeBlock key={c.label} title={c.label} code={`$ ${c.cmd}\n${c.output || ""}`} />
                            ))}
                          </div>
                        </div>

                        {f.remediation.length > 0 && (
                          <div>
                            <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-slate-500">Remediation</p>
                            <div className="space-y-2">
                              {f.remediation.map((r) => (
                                <div key={r.action} className="flex items-start gap-2.5 rounded-md border border-edge bg-panel/50 px-3 py-2">
                                  <Clock size={13} className="mt-0.5 shrink-0 text-slate-500" />
                                  <div className="min-w-0">
                                    <p className="font-mono text-[10px] uppercase tracking-wider" style={{ color: severityOf(f.severity).color }}>
                                      {r.priority}
                                    </p>
                                    <p className="text-sm text-slate-300">{r.action}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      <aside className="space-y-3">
                        <div className="rounded-md border border-edge bg-panel/50 p-3">
                          <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">Impact</p>
                          <ul className="mt-2 space-y-1.5">
                            {f.impact.map((i) => (
                              <li key={i} className="flex items-start gap-1.5 text-xs text-slate-400">
                                <span style={{ color: s.color }}>▸</span> {i}
                              </li>
                            ))}
                          </ul>
                        </div>
                        {f.cveUrl && (
                          <a
                            href={f.cveUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-1.5 rounded-md border border-edge bg-panel/50 px-3 py-2 font-mono text-xs text-sky transition hover:border-sky/40"
                          >
                            <ExternalLink size={12} /> {f.cve}
                          </a>
                        )}
                      </aside>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Methodology + 20 tests */}
      <section className="mt-10 grid gap-6 lg:grid-cols-2">
        <div className="panel-border p-5">
          <p className="mb-3 font-mono text-[10px] uppercase tracking-widest text-slate-500">Methodology</p>
          <ol className="space-y-2.5">
            {methodologyPhases.map((p) => (
              <li key={p.n} className="flex items-start gap-2.5 text-sm">
                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full border font-mono text-[9px]" style={{ borderColor: p.color, color: p.color }}>
                  {p.n}
                </span>
                <span className="text-slate-300"><span className="font-semibold">{p.name}.</span> <span className="text-slate-500">{p.desc}</span></span>
              </li>
            ))}
          </ol>
        </div>
        <div className="panel-border p-5">
          <p className="mb-3 font-mono text-[10px] uppercase tracking-widest text-slate-500">20 tests conducted</p>
          <ul className="grid gap-1.5 sm:grid-cols-2">
            {twentyTests.map((t) => (
              <li key={t.id} className="flex items-start gap-1.5 text-xs text-slate-400">
                <span className="font-mono text-phosphor">{t.id}.</span>
                <span>{t.name}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Tools table */}
      <section className="mt-10">
        <div className="panel-border overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-edge bg-panel2 font-mono uppercase tracking-wider text-slate-500">
                <th className="px-4 py-2.5">Tool</th>
                <th className="px-4 py-2.5">Purpose</th>
                <th className="px-4 py-2.5">Version</th>
              </tr>
            </thead>
            <tbody>
              {toolsUsed.map((t) => (
                <tr key={t.tool} className="border-b border-edge/60 last:border-0 hover:bg-panel2/50">
                  <td className="px-4 py-2 font-mono font-bold text-phosphor">{t.tool}</td>
                  <td className="px-4 py-2 text-slate-400">{t.purpose}</td>
                  <td className="px-4 py-2 font-mono text-slate-500">{t.version}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Appendices */}
      <section className="mt-10">
        <h2 className="mb-4 font-mono text-lg font-bold text-slate-100">
          <FileText size={18} className="mr-1 inline text-phosphor" /> Appendices
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {appendices.map((a) => (
            <div key={a.key} className="panel-border p-4">
              <p className="font-mono text-[10px] uppercase tracking-widest text-phosphor">Appendix {a.key}</p>
              <p className="mt-1 text-sm font-semibold text-slate-200">{a.title}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{a.body}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="mt-10 border-t border-edge pt-6 text-center font-mono text-[11px] text-slate-600">
        <p>VAPT Walkthrough - educational demo. All targets, findings, and credentials are fictitious.</p>
        <p className="mt-1 text-phosphor">#LearnSecurity - never test a system you don't own or have written authorization for.</p>
      </footer>
    </main>
  );
}
