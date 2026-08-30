import { jsPDF } from "jspdf";
import "jspdf-autotable";
import {
  engagement,
  methodologyPhases,
  toolsUsed,
  twentyTests,
  appendices,
} from "../data/engagement";
import { findings, riskSummary, severityOf, executiveScore } from "../data/findings";

// Print palette - deliberately separate from the site's neon-terminal UI theme.
// Enterprise deliverables use a restrained navy/blue palette, not screen colors.
const NAVY = [16, 37, 74];
const NAVY_DARK = [10, 24, 49];
const BLUE = [43, 108, 223];
const TEXT = [45, 53, 66];
const MUTED = [110, 120, 135];
const LINE = [222, 226, 232];
const PANEL = [246, 248, 251];

const SEV_PRINT = {
  Critical: [194, 41, 56],
  High: [216, 116, 42],
  Medium: [201, 148, 30],
  Low: [43, 108, 223],
  Informational: [130, 140, 155],
};

const PRIORITY_PRINT = {
  URGENT: [194, 41, 56],
  HIGH: [216, 116, 42],
  MEDIUM: [201, 148, 30],
  LOW: [43, 108, 223],
};

export function buildReportPdf() {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 50;
  const CONTENT_TOP = 56;
  const CONTENT_BOTTOM = H - 56;

  let y = CONTENT_TOP;
  const toc = []; // { label, page }

  const ensureSpace = (needed) => {
    if (y + needed > CONTENT_BOTTOM) {
      doc.addPage();
      y = CONTENT_TOP;
    }
  };

  const sectionTitle = (text) => {
    ensureSpace(34);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(...NAVY);
    doc.text(text, M, y);
    doc.setDrawColor(...BLUE);
    doc.setLineWidth(2);
    doc.line(M, y + 6, M + 28, y + 6);
    y += 26;
  };

  const subTitle = (text) => {
    ensureSpace(22);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(...NAVY);
    doc.text(text, M, y);
    y += 16;
  };

  const paragraph = (text, opts = {}) => {
    const size = opts.size || 10;
    const color = opts.color || TEXT;
    const gap = opts.gap ?? 10;
    doc.setFont("helvetica", opts.bold ? "bold" : "normal");
    doc.setFontSize(size);
    doc.setTextColor(...color);
    const lineH = size * 1.5;
    const lines = doc.splitTextToSize(text, W - M * 2);
    ensureSpace(lines.length * lineH + gap);
    lines.forEach((l) => {
      doc.text(l, M, y);
      y += lineH;
    });
    y += gap;
  };

  const labelValue = (label, value) => {
    ensureSpace(15);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(...MUTED);
    doc.text(label.toUpperCase(), M, y);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...TEXT);
    doc.text(String(value), M + 130, y);
    y += 15;
  };

  // -2 so this matches the printed footer numbering, which starts at 1 on the
  // first content page (cover and TOC itself are unnumbered).
  const registerToc = (label) => toc.push({ label, page: doc.internal.getNumberOfPages() - 2 });

  // ── Cover page ───────────────────────────────────────────────────
  doc.setFillColor(...NAVY);
  doc.rect(0, 0, W, H * 0.42, "F");
  doc.setFillColor(...NAVY_DARK);
  doc.rect(0, 0, W, 6, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(255, 255, 255);
  doc.text("VAPT WALKTHROUGH", M, 46);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(190, 205, 230);
  doc.text("Private & Confidential", W - M - doc.getTextWidth("Private & Confidential"), 46);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(30);
  doc.setTextColor(255, 255, 255);
  doc.text("External VAPT", M, H * 0.42 - 90);
  doc.text("Assessment Report", M, H * 0.42 - 54);

  doc.setFillColor(...BLUE);
  doc.roundedRect(M, H * 0.42 - 32, 118, 22, 4, 4, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(255, 255, 255);
  doc.text(`REPORT V${engagement.version}`, M + 14, H * 0.42 - 17);

  let cy = H * 0.42 + 60;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(...MUTED);
  doc.text("Prepared for", M, cy);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.setTextColor(...NAVY);
  doc.text(engagement.client, M, cy + 26);

  cy += 70;
  doc.setDrawColor(...LINE);
  doc.line(M, cy, W - M, cy);
  cy += 30;

  const coverRow = (label, value) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(...MUTED);
    doc.text(label.toUpperCase(), M, cy);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(...TEXT);
    doc.text(String(value), M + 150, cy);
    cy += 22;
  };
  coverRow("Target", `${engagement.target} (${engagement.hostname})`);
  coverRow("Scope", engagement.scope);
  coverRow("Assessment dates", engagement.assessmentDates);
  coverRow("Report date", engagement.reportDate);
  coverRow("Classification", engagement.classification);
  coverRow("Prepared by", engagement.assessor);

  doc.setDrawColor(...LINE);
  doc.line(M, H - 60, W - M, H - 60);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...MUTED);
  doc.text(
    "This document is confidential and intended solely for the named recipient. Distribution requires written authorization.",
    M,
    H - 42
  );

  // ── Table of contents (page numbers filled in after content is built) ──
  doc.addPage();
  const tocPageIndex = doc.internal.getNumberOfPages();

  // ── Executive Summary ────────────────────────────────────────────
  doc.addPage();
  y = CONTENT_TOP;
  registerToc("1. Executive Summary");
  sectionTitle("1. Executive Summary");
  paragraph(
    `${engagement.assessor} conducted an external vulnerability assessment and penetration test against ${engagement.client}'s public-facing infrastructure. The assessment was non-intrusive and non-destructive, following industry-standard methodologies (${engagement.methodology.join(", ")}).`
  );
  paragraph(
    `Testing identified ${findings.length} findings across the target environment, summarized in the risk breakdown below. The overall executive risk score is ${executiveScore} out of 10, rated HIGH; immediate remediation is recommended for the critical and high-severity findings before the environment is considered acceptable for production exposure.`
  );

  ensureSpace(70);
  const cardW = (W - M * 2 - 24) / 3;
  const cards = [
    ["Target", engagement.target],
    ["Assessment window", engagement.assessmentDates],
    ["Executive risk score", `${executiveScore} / 10`],
  ];
  cards.forEach(([label, value], i) => {
    const cx = M + i * (cardW + 12);
    doc.setFillColor(...PANEL);
    doc.setDrawColor(...LINE);
    doc.roundedRect(cx, y, cardW, 56, 4, 4, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(...MUTED);
    doc.text(label.toUpperCase(), cx + 12, y + 20);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(...NAVY);
    doc.text(String(value), cx + 12, y + 40);
  });
  y += 80;

  subTitle("Risk Summary");
  doc.autoTable({
    startY: y,
    margin: { left: M, right: M },
    head: [["Severity", "Count", "% of total"]],
    body: riskSummary.map((r) => [severityOf(r.severity).label, String(r.count), `${r.pct}%`]),
    theme: "grid",
    styles: { font: "helvetica", fontSize: 9.5, textColor: TEXT, lineColor: LINE, lineWidth: 0.5, cellPadding: 6 },
    headStyles: { fillColor: PANEL, textColor: NAVY, fontStyle: "bold", lineColor: LINE },
    didParseCell: (data) => {
      if (data.section === "body" && data.column.index === 0) {
        const rgb = SEV_PRINT[data.cell.raw] || MUTED;
        data.cell.styles.textColor = rgb;
        data.cell.styles.fontStyle = "bold";
      }
    },
  });
  y = doc.lastAutoTable.finalY + 24;

  // ── Methodology & Tools ──────────────────────────────────────────
  ensureSpace(40);
  registerToc("2. Methodology & Tools");
  sectionTitle("2. Methodology & Tools");
  methodologyPhases.forEach((p) => {
    ensureSpace(30);
    doc.setFillColor(...NAVY);
    doc.circle(M + 8, y - 4, 8, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    doc.text(String(p.n), M + 8 - doc.getTextWidth(String(p.n)) / 2, y - 1);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(...NAVY);
    doc.text(p.name, M + 24, y);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...MUTED);
    const lines = doc.splitTextToSize(p.desc, W - M * 2 - 24);
    doc.text(lines, M + 24, y + 12);
    y += 12 + lines.length * 11 + 8;
  });
  y += 10;

  subTitle("Tools Used");
  doc.autoTable({
    startY: y,
    margin: { left: M, right: M },
    head: [["Tool", "Purpose", "Version"]],
    body: toolsUsed.map((t) => [t.tool, t.purpose, t.version]),
    theme: "grid",
    styles: { font: "helvetica", fontSize: 9.5, textColor: TEXT, lineColor: LINE, lineWidth: 0.5, cellPadding: 6 },
    headStyles: { fillColor: PANEL, textColor: NAVY, fontStyle: "bold", lineColor: LINE },
    columnStyles: { 0: { fontStyle: "bold" } },
  });
  y = doc.lastAutoTable.finalY + 24;

  // ── Detailed Findings ────────────────────────────────────────────
  doc.addPage();
  y = CONTENT_TOP;
  registerToc("3. Detailed Findings");
  sectionTitle("3. Detailed Findings");

  findings.forEach((f) => {
    const s = severityOf(f.severity);
    const sev = SEV_PRINT[s.label] || MUTED;

    ensureSpace(56);
    doc.setFillColor(...NAVY);
    doc.rect(M, y, W - M * 2, 34, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(255, 255, 255);
    doc.text(`FINDING #${f.id}`, M + 12, y + 15);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10.5);
    doc.text(f.title, M + 12, y + 28);

    const pillLabel = s.label.toUpperCase();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    const pillW = doc.getTextWidth(pillLabel) + 18;
    doc.setFillColor(...sev);
    doc.roundedRect(W - M - 12 - pillW, y + 8, pillW, 18, 3, 3, "F");
    doc.setTextColor(255, 255, 255);
    doc.text(pillLabel, W - M - 12 - pillW + 9, y + 20);
    y += 44;

    doc.autoTable({
      startY: y,
      margin: { left: M, right: M },
      body: [
        ["CVSS Score", `${f.cvss} (${s.label})`, "Affected Service", f.service],
        ["Likelihood", f.likelihood, "CVE", f.cve || "N/A"],
      ],
      theme: "plain",
      styles: { font: "helvetica", fontSize: 9, textColor: TEXT, cellPadding: 4 },
      columnStyles: {
        0: { fontStyle: "bold", textColor: MUTED, cellWidth: 90 },
        1: { cellWidth: (W - M * 2) / 2 - 90 },
        2: { fontStyle: "bold", textColor: MUTED, cellWidth: 90 },
        3: { cellWidth: (W - M * 2) / 2 - 90 },
      },
    });
    y = doc.lastAutoTable.finalY + 6;

    paragraph(f.description, { size: 9.5, gap: 8 });

    if (f.impact?.length) {
      subTitle("Business Impact");
      f.impact.forEach((i) => {
        ensureSpace(13);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(...TEXT);
        doc.text(`•  ${i}`, M + 4, y);
        y += 13;
      });
      y += 6;
    }

    if (f.commands?.length) {
      subTitle("Evidence");
      f.commands.forEach((c) => {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(8.5);
        const labelLines = 1;
        doc.setFont("courier", "normal");
        doc.setFontSize(8);
        const cmdLines = doc.splitTextToSize(`$ ${c.cmd}`, W - M * 2 - 20);
        const outLines = c.output ? doc.splitTextToSize(c.output, W - M * 2 - 20) : [];
        const boxH = 10 + labelLines * 13 + cmdLines.length * 10.5 + (outLines.length ? outLines.length * 10.5 + 4 : 0) + 8;

        ensureSpace(boxH + 8);
        doc.setFillColor(...PANEL);
        doc.setDrawColor(...LINE);
        doc.roundedRect(M, y, W - M * 2, boxH, 3, 3, "FD");
        let by = y + 16;
        doc.setFont("helvetica", "bold");
        doc.setFontSize(8.5);
        doc.setTextColor(...NAVY);
        doc.text(c.label, M + 10, by);
        by += 14;
        doc.setFont("courier", "normal");
        doc.setFontSize(8);
        doc.setTextColor(...BLUE);
        doc.text(cmdLines, M + 10, by);
        by += cmdLines.length * 10.5 + 4;
        if (outLines.length) {
          doc.setTextColor(...MUTED);
          doc.text(outLines, M + 10, by);
        }
        y += boxH + 8;
      });
      y += 4;
    }

    if (f.remediation?.length) {
      subTitle("Remediation");
      doc.autoTable({
        startY: y,
        margin: { left: M, right: M },
        head: [["Priority", "Action", "Command / Reference"]],
        body: f.remediation.map((r) => [r.priority, r.action, r.cmd || ""]),
        theme: "grid",
        styles: { font: "helvetica", fontSize: 8.5, textColor: TEXT, lineColor: LINE, lineWidth: 0.5, cellPadding: 5 },
        headStyles: { fillColor: PANEL, textColor: NAVY, fontStyle: "bold", lineColor: LINE },
        columnStyles: { 0: { cellWidth: 60 }, 2: { font: "courier", fontSize: 7.5 } },
        didParseCell: (data) => {
          if (data.section === "body" && data.column.index === 0) {
            data.cell.styles.textColor = PRIORITY_PRINT[data.cell.raw] || MUTED;
            data.cell.styles.fontStyle = "bold";
          }
        },
      });
      y = doc.lastAutoTable.finalY;
    }

    y += 22;
    ensureSpace(0);
    doc.setDrawColor(...LINE);
    doc.line(M, y - 10, W - M, y - 10);
  });

  // ── Test Execution Summary ───────────────────────────────────────
  doc.addPage();
  y = CONTENT_TOP;
  registerToc("4. Test Execution Summary");
  sectionTitle(`4. Test Execution Summary (${twentyTests.length} tests)`);
  doc.autoTable({
    startY: y,
    margin: { left: M, right: M },
    head: [["#", "Test", "Description"]],
    body: twentyTests.map((t) => [String(t.id), t.name, t.desc]),
    theme: "grid",
    styles: { font: "helvetica", fontSize: 8.5, textColor: TEXT, lineColor: LINE, lineWidth: 0.5, cellPadding: 5 },
    headStyles: { fillColor: PANEL, textColor: NAVY, fontStyle: "bold", lineColor: LINE },
    columnStyles: { 0: { cellWidth: 24 }, 1: { cellWidth: 140, fontStyle: "bold" } },
  });
  y = doc.lastAutoTable.finalY + 24;

  // ── Appendices ────────────────────────────────────────────────────
  ensureSpace(40);
  registerToc("5. Appendices");
  sectionTitle("5. Appendices");
  appendices.forEach((a) => {
    subTitle(`Appendix ${a.key} - ${a.title}`);
    paragraph(a.body, { size: 9, gap: 12 });
  });

  // ── Fill in the table of contents now that page numbers are known ──
  doc.setPage(tocPageIndex);
  y = CONTENT_TOP;
  sectionTitle("Table of Contents");
  toc.forEach(({ label, page }) => {
    ensureSpace(24);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(...TEXT);
    doc.text(label, M, y);
    const pageLabel = String(page);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...NAVY);
    doc.text(pageLabel, W - M - doc.getTextWidth(pageLabel), y);
    doc.setDrawColor(...LINE);
    doc.setLineDashPattern([1, 2], 0);
    doc.line(M + doc.getTextWidth(label) + 8, y - 3, W - M - doc.getTextWidth(pageLabel) - 8, y - 3);
    doc.setLineDashPattern([], 0);
    y += 24;
  });

  // ── Header / footer stamped on every content page (skip cover + TOC) ──
  const total = doc.internal.getNumberOfPages();
  for (let p = 3; p <= total; p++) {
    doc.setPage(p);
    doc.setDrawColor(...LINE);
    doc.setLineWidth(0.75);
    doc.line(M, 34, W - M, 34);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(...MUTED);
    doc.text("EXTERNAL VAPT ASSESSMENT REPORT", M, 26);
    const conf = engagement.classification;
    doc.text(conf, W - M - doc.getTextWidth(conf), 26);

    doc.line(M, H - 40, W - M, H - 40);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text(`${engagement.client} - Confidential`, M, H - 26);
    const pageLabel = `Page ${p - 2} of ${total - 2}`;
    doc.text(pageLabel, W - M - doc.getTextWidth(pageLabel), H - 26);
  }

  return doc;
}
