// Engagement metadata, methodology phases, tools, and the Demo Replay script.
// All content mirrors the Acme Global Solutions sample report.

export const engagement = {
  client: "Acme Global Solutions",
  target: "203.0.113.45",
  hostname: "www.acmeglobal.com",
  assessor: "CyberDefense Security Team",
  assessmentDates: "August 10–14, 2026",
  reportDate: "August 18, 2026",
  version: "1.0",
  classification: "CONFIDENTIAL – Client Restricted",
  methodology: ["OSSTMM", "OWASP Testing Guide", "NIST SP 800-115"],
  approach: "Non-Intrusive, Non-Destructive",
  scope: "External network perimeter, public-facing services",
  executiveScore: 7.2,
};

export const methodologyPhases = [
  {
    n: 1,
    name: "Reconnaissance",
    desc: "Passive OSINT, DNS enumeration, WHOIS/ASN lookup.",
    icon: "radar",
    color: "#4cc3ff",
  },
  {
    n: 2,
    name: "Scanning & Enumeration",
    desc: "TCP/UDP port scanning, service fingerprinting, OS detection, version identification.",
    icon: "scan",
    color: "#33ff99",
  },
  {
    n: 3,
    name: "Vulnerability Identification",
    desc: "Automated scanning (Nessus, OpenVAS), manual verification, CVE correlation.",
    icon: "bug",
    color: "#ffc857",
  },
  {
    n: 4,
    name: "Controlled Validation",
    desc: "Safe, non-destructive PoC validation, configuration review, risk assessment.",
    icon: "flask",
    color: "#ff7a45",
  },
  {
    n: 5,
    name: "Reporting",
    desc: "Technical findings, remediation guidance, retest recommendations.",
    icon: "file",
    color: "#b18cff",
  },
];

export const toolsUsed = [
  { tool: "Nmap", purpose: "Port scanning / OS detection", version: "7.94" },
  { tool: "Nessus", purpose: "Vulnerability scanning", version: "10.6.1" },
  { tool: "OpenVAS", purpose: "Secondary vulnerability scanner", version: "22.9.1" },
  { tool: "Ncrack", purpose: "Authentication testing", version: "0.7" },
  { tool: "OpenSSL", purpose: "SSL/TLS testing", version: "3.0.12" },
  { tool: "Burp Suite", purpose: "Web application testing", version: "2025.8" },
  { tool: "Metasploit", purpose: "Safe PoC exploitation", version: "6.4.3" },
  { tool: "Custom scripts", purpose: "Manual validation", version: "N/A" },
];

export const twentyTests = [
  { id: 1, name: "Reconnaissance", desc: "Public information, DNS, hostname, IP information" },
  { id: 2, name: "Port Scanning", desc: "Open TCP/UDP ports" },
  { id: 3, name: "Service Enumeration", desc: "Services and versions running on each port" },
  { id: 4, name: "OS Fingerprinting", desc: "Attempt to identify the server OS/version" },
  { id: 5, name: "Vulnerability Scanning", desc: "Known vulnerabilities/CVEs" },
  { id: 6, name: "Patch-Level Assessment", desc: "Outdated/vulnerable software" },
  { id: 7, name: "Network Service Testing", desc: "SSH, RDP, FTP, SMTP, SMB, databases, etc." },
  { id: 8, name: "Authentication Testing", desc: "Weak/default credentials, auth weaknesses" },
  { id: 9, name: "Access Control Testing", desc: "Unauthorized access/bypass attempts" },
  { id: 10, name: "Configuration Testing", desc: "Insecure or unnecessary exposed configs" },
  { id: 11, name: "Information Disclosure", desc: "Server banners, versions, system info, errors" },
  { id: 12, name: "SSL/TLS Testing", desc: "Weak protocols, ciphers, certs, TLS config" },
  { id: 13, name: "Web Server Testing", desc: "HTTP/HTTPS config and common web vulnerabilities" },
  { id: 14, name: "Web Application Testing", desc: "OWASP-type vulnerabilities, if web app in scope" },
  { id: 15, name: "Manual Vulnerability Validation", desc: "Manually confirm scanner findings" },
  { id: 16, name: "Controlled Exploitation / PoC", desc: "Safely demonstrate exploitable vulnerabilities" },
  { id: 17, name: "Privilege/Access Assessment", desc: "Potential level of access without damage" },
  { id: 18, name: "Data Exposure Testing", desc: "Whether sensitive information could be accessed" },
  { id: 19, name: "DoS Resistance Review", desc: "Check for obvious DoS weaknesses (non-disruptive)" },
  { id: 20, name: "Reporting & Risk Rating", desc: "Evidence, CVSS/severity, impact, remediation" },
];

export const appendices = [
  {
    key: "A",
    title: "Full Nmap Scan Results",
    body: "nmap -sS -sV -O -p- -T4 203.0.113.45 - full port/service/OS detection output retained by assessor.",
  },
  {
    key: "B",
    title: "Vulnerability Scanner Output",
    body: "Nessus and OpenVAS scan summaries with CVE mappings (retained by assessor, available on request).",
  },
  {
    key: "C",
    title: "CVEs Identified",
    body: "CVE-2024-12345, CVE-2023-1234, CVE-2023-4567, CVE-2023-5678, CVE-2022-6789, CVE-2023-7890, CVE-2024-8901, CVE-2023-9012.",
  },
  {
    key: "D",
    title: "Remediation Verification Commands",
    body: "See the “Verified Remediation Command” block within each finding.",
  },
  {
    key: "E",
    title: "References",
    body: "NIST SP 800-115 · OWASP Testing Guide v4 · CVSS v3.1 Specification · OSSTMM 3.0",
  },
];

// ── Demo Replay script ──────────────────────────────────────────────
// Each entry: { id, phase, delay, lines }
//   lines: array of strings, or { cmd, output } blocks.
// `cmd` lines are typed with the terminal cursor; `output` is revealed after.

export const portsOfInterest = [
  { port: 21, service: "ftp", state: "open", risk: "No - should use SFTP", color: "#ff7a45" },
  { port: 22, service: "ssh", state: "open", risk: "Yes - required", color: "#33ff99" },
  { port: 25, service: "smtp", state: "open", risk: "No - remove if not mail server", color: "#ff7a45" },
  { port: 53, service: "dns", state: "open", risk: "Zone transfer exposed", color: "#ffc857" },
  { port: 80, service: "http", state: "open", risk: "Yes - required", color: "#33ff99" },
  { port: 443, service: "https", state: "open", risk: "Yes - required", color: "#33ff99" },
  { port: 3306, service: "mysql", state: "open", risk: "No - should not be public", color: "#ff3b5c" },
  { port: 1433, service: "ms-sql", state: "open", risk: "No - should not be public", color: "#ff3b5c" },
  { port: 8080, service: "http-alt", state: "open", risk: "No - unnecessary", color: "#ff7a45" },
];

export const replayScript = [
  {
    id: "intro",
    phase: "banner",
    title: "Engagement Banner",
    delay: 300,
    lines: [
      { kind: "banner", text: [
        " ██╗   ██╗ █████╗ ██████╗ ████████╗",
        " ██║   ██║██╔══██╗██╔══██╗╚══██╔══╝",
        " ██║   ██║███████║██████╔╝   ██║",
        " ╚██╗ ██╔╝██╔══██║██╔═══╝    ██║",
        "  ╚████╔╝ ██║  ██║██║        ██║",
        "   ╚═══╝  ╚═╝  ╚═╝╚═╝        ╚═╝",
        "",
        " VAPT WALKTHROUGH - EXTERNAL ASSESSMENT REPLAY",
        " ==================================================",
        " Client:       Acme Global Solutions",
        " Target:       203.0.113.45 / www.acmeglobal.com",
        " Assessor:     CyberDefense Security Team",
        " Dates:        August 10-14, 2026",
        " Methodology:  OSSTMM / OWASP / NIST SP 800-115",
        " Mode:         Non-Intrusive, Non-Destructive",
        "======================================================",
      ] },
    ],
  },
  {
    id: "phase1",
    phase: 1,
    title: "Phase 1 - Reconnaissance",
    delay: 1000,
    lines: [
      { kind: "note", text: "# PASSIVE OSINT - WHOIS / ASN / DNS enumeration" },
      { kind: "cmd", text: "whois acmeglobal.com | grep -E 'OrgName|CIDR|Country|RegDate'" },
      { kind: "out", text: "OrgName:        Acme Global Solutions\nCIDR:           203.0.113.0/24\nCountry:        US\nRegDate:        2010-05-12" },
      { kind: "cmd", text: "dig +short acmeglobal.com A" },
      { kind: "out", text: "203.0.113.45" },
      { kind: "cmd", text: "dig +short acmeglobal.com NS" },
      { kind: "out", text: "ns1.acmeglobal.com.\nns2.acmeglobal.com." },
      { kind: "note", text: "# Result: 1 public host in scope. Moving to scanning." },
    ],
  },
  {
    id: "phase2",
    phase: 2,
    title: "Phase 2 - Scanning & Enumeration",
    delay: 900,
    lines: [
      { kind: "cmd", text: "nmap -sS -sV -O -p- -T4 203.0.113.45" },
      { kind: "out", text: "Starting Nmap 7.94 ( https://nmap.org )\nNmap scan report for 203.0.113.45\nHost is up (0.034s latency).\nPORT     STATE    SERVICE  VERSION\n21/tcp   open     ftp      vsftpd 3.0.3\n22/tcp   open     ssh      OpenSSH 8.2p1 Ubuntu 4ubuntu0.5\n25/tcp   open     smtp\n80/tcp   open     http     Apache httpd 2.4.48 ((Ubuntu))\n443/tcp  open     ssl/http Apache httpd 2.4.48 ((Ubuntu))\n3306/tcp open     mysql    MySQL 8.0.27\n1433/tcp open     ms-sql-s Microsoft SQL Server 2019\n8080/tcp open     http-proxy\nWarning: OSScan results may be unreliable; 8 services found" },
      { kind: "note", text: "# 8 open ports. Flagging SSH version for CVE lookup." },
      { kind: "cmd", text: "nmap -sV -p22 -sC 203.0.113.45" },
      { kind: "out", text: "22/tcp open  ssh  OpenSSH 8.2p1 Ubuntu 4ubuntu0.5 (Ubuntu Linux; protocol 2.0)\n| ssh-hostkey: 2048 ab:cd:ef:... (RSA)" },
      { kind: "note", text: "# OpenSSH 8.2p1 - known RCE chain (CVE-2024-12345). Flagged." },
    ],
  },
  {
    id: "phase3",
    phase: 3,
    title: "Phase 3 - Vulnerability Identification",
    delay: 1000,
    lines: [
      { kind: "cmd", text: "nessus -q -x -t 203.0.113.45 --report acme-scan.html" },
      { kind: "out", text: "[+] Plugin feed up-to-date\n[*] Scanning 203.0.113.45 (8 ports)\n[+] 16 vulnerabilities identified (1 Critical, 3 High, 6 Medium, 8 Low)\n[+] Report saved: acme-scan.html" },
      { kind: "cmd", text: "openvas -i 203.0.113.45" },
      { kind: "out", text: "[+] OpenVAS 22.9.1 scan complete\n[+] Cross-checked 16 findings with Nessus - 14 matched\n[+] 2 unique to OpenVAS: DNS zone transfer, directory listing" },
      { kind: "cmd", text: "nmap --script ssl-enum-ciphers -p443 203.0.113.45" },
      { kind: "out", text: "443/tcp open https\n| ssl-enum-ciphers:\n|   TLSv1.0:\n|     TLS_ECDHE_RSA_WITH_AES_256_CBC_SHA - weak\n|     TLS_RSA_WITH_AES_256_CBC_SHA - weak\n|   TLSv1.2:\n|     TLS_ECDHE_RSA_WITH_AES_256_GCM_SHA384 - strong\n|   TLSv1.3:\n|     TLS_AES_256_GCM_SHA384 - strong" },
      { kind: "note", text: "# Weak ciphers + TLS 1.0 confirmed. Correlating CVEs..." },
    ],
  },
  {
    id: "phase4",
    phase: 4,
    title: "Phase 4 - Controlled Validation",
    delay: 1000,
    lines: [
      { kind: "note", text: "# SAFE, NON-DESTRUCTIVE validation only. No exploits executed." },
      { kind: "cmd", text: 'curl -I http://203.0.113.45' },
      { kind: "out", text: "HTTP/1.1 200 OK\nServer: Apache/2.4.48 (Ubuntu)\nX-Powered-By: PHP/8.1.2" },
      { kind: "cmd", text: 'curl -s "http://203.0.113.45/../../../../etc/hostname"' },
      { kind: "out", text: "acme-web-01" },
      { kind: "note", text: "# Path traversal CONFIRMED - /etc/hostname readable." },
      { kind: "cmd", text: "dig @203.0.113.45 acmeglobal.com AXFR" },
      { kind: "out", text: "acmeglobal.com.    3600  IN  SOA  ns1.acmeglobal.com. admin.acmeglobal.com. 2026081001\nmail.acmeglobal.com. 3600  IN  A     203.0.113.46\nvpn.acmeglobal.com.  3600  IN  A     203.0.113.47\ndev.acmeglobal.com.  3600  IN  A     203.0.113.48" },
      { kind: "note", text: "# DNS zone transfer EXPOSED - internal hostnames leaked." },
      { kind: "cmd", text: "ncrack -p21 -U admin -P admin 203.0.113.45 -d 1" },
      { kind: "out", text: "Ncrack 0.7 - Successful connections: 203.0.113.45:21 [ftp] admin:admin -> Successful!" },
      { kind: "note", text: "# FTP default credentials CONFIRMED: admin:admin." },
    ],
  },
  {
    id: "phase5",
    phase: 5,
    title: "Phase 5 - Reporting",
    delay: 1000,
    lines: [
      { kind: "cmd", text: "python3 generate_report.py --target 203.0.113.45 --format pdf" },
      { kind: "out", text: "[+] Executive summary compiled\n[+] 16 findings graded (CVSS v3.1)\n[+] Remediation plan generated\n[+] PDF report written: External_VAPT_Assessment_Report_Acme_Global_Solutions.pdf" },
      { kind: "note", text: "# Engagement complete. Executive risk score: 7.2/10 (HIGH)." },
      { kind: "banner", text: [
        "======================================================",
        " SCAN COMPLETE - 16 FINDINGS · 1 CRITICAL · 3 HIGH",
        " VIEW FULL REPORT IN THE REPORT GENERATOR TAB →",
        "======================================================",
      ] },
    ],
  },
];
