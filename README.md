# VAPT://walkthrough

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D18-green)](package.json)
[![React](https://img.shields.io/badge/react-18-61dafb)](client/package.json)

An **educational, interactive walkthrough** of how a real External Vulnerability Assessment and
Penetration Test (VAPT) engagement is performed. It replays a complete demo engagement
end-to-end, lets you run safe, non-intrusive checks against a host you own, and generates a
professional-style PDF report.

> This is a learning platform for the security community. All targets, findings, and credentials
> in the demo are fictitious. Never test a system you do not own or lack written authorization for.

Repo: [github.com/jeretc/vapt-walkthrough](https://github.com/jeretc/vapt-walkthrough)

---

## Features

| Feature | Route | Description |
| --- | --- | --- |
| **Demo Replay** | `/replay` | Animated terminal replay of a 5-phase external engagement (Reconnaissance → Scanning & Enumeration → Vulnerability Identification → Controlled Validation → Reporting), with a live typing effect and an attack-surface port map that lights up as ports are discovered. |
| **Live Scan** | `/scan` | Run safe, connect-level checks against a host you own: open ports, HTTP security headers, TLS protocol posture, and DNS zone-transfer exposure. Authorization-gated, rate-limited, and SSRF-protected. |
| **Report Generator** | `/report` | Renders 16 structured findings with severity/CVSS, methodology, tools, and appendices, and generates a downloadable, enterprise-styled PDF (cover page, table of contents, gridded tables) entirely in the browser. |

---

## Tech stack

- **Frontend** (`client/`): React 18, Vite 5, Tailwind CSS, React Router, `jsPDF` + `jspdf-autotable`, `lucide-react`
- **Backend** (`server/`): Node.js, Express, built-in `net`/`tls`/`dns`/`http(s)` modules (no external scan tools required)
- **Root**: `concurrently` to run both dev servers with one command

---

## Getting started

### 1. Clone and install dependencies

```bash
git clone https://github.com/jeretc/vapt-walkthrough.git
cd vapt-walkthrough
npm install --prefix server
npm install --prefix client
```

### 2. Configure environment (optional)

The app runs on sensible defaults without a `.env` file. To override anything, copy the
template and edit it (never commit a real `.env`):

The API loads `.env` from `server/`, so copy the template there:

```bash
copy .env.example server\.env
```

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `8787` | API server port |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Allowed CORS origin |
| `RATE_LIMIT_MAX` | `20` | Max API requests per IP per window |
| `RATE_LIMIT_WINDOW_MS` | `60000` | Rate-limit window in ms |
| `FORCE_SIMULATION` | `false` | Set `"true"` to return simulated results and run no real checks |
| `LIVE_SCAN_ALLOWLIST` | `scanme.nmap.org` | Comma-separated hosts that still get real checks even when `FORCE_SIMULATION=true` |
| `SCAN_TIMEOUT_MS` | `20000` | Timeout for the HTTP header check |

### 3. Run in development

```bash
npm run dev
```

This starts both servers:

| Server | URL |
| --- | --- |
| Web app (Vite) | http://localhost:5173 |
| API (Express) | http://localhost:8787 |

### 4. Production build

```bash
npm run build      # builds the client into client/dist
npm start          # serves the API (server/src/index.js)
```

---

## API

All endpoints expect `Content-Type: application/json` with a `{ "target": "<host-or-ip>" }`
body. The target must be a public host you own; private, loopback, and link-local addresses are
rejected.

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check |
| `POST` | `/api/scan/ports` | Safe TCP connect scan of common service ports |
| `POST` | `/api/scan/headers` | Checks for 6 key HTTP security headers |
| `POST` | `/api/scan/tls` | TLS protocol negotiation (1.0 - 1.3) on port 443 |
| `POST` | `/api/scan/zone` | DNS NS/SOA lookup for zone-transfer exposure |

Every scan is non-intrusive (connect-level, no exploits), runs with a timeout, and is subject to
the per-IP rate limit.

> **Hosted demo note:** the public deployment of this app runs with `FORCE_SIMULATION=true`, so
> Live Scan returns realistic simulated results with no real network calls for any target you
> enter - except `scanme.nmap.org` (Nmap's own public test host), which is allowlisted and
> returns genuinely live results. Each result card is labeled "Live" or "Simulated" accordingly.
> To run *real* scans against a host you own, clone the repo and run it locally (see above).

---

## Project structure

```
vapt/
├── package.json              # root scripts (dev, build, start)
├── .env.example              # environment template
├── server/
│   └── src/index.js          # Express API: scans, validation, rate limiting
└── client/
    ├── index.html
    ├── vite.config.js        # dev server + /api proxy → :8787
    └── src/
        ├── App.jsx           # routes
        ├── components/       # Navbar, Terminal, PortMap, SeverityBadge, CodeBlock
        ├── data/             # engagement.js (replay script), findings.js (16 findings)
        ├── lib/              # pdfReport.js - enterprise PDF report builder
        └── pages/            # Home, Replay, LiveScan, Report
```

---

## Reference materials

- `External_VAPT_Assessment_Report_Acme_Global_Solutions.pdf` - the sample report the
  Report Generator produces.
- `Generate a professional External VA.md` - the source content used to author that sample
  report.

---

## Disclaimer

This project is for **education only**. It performs connect-level checks and replays simulated
engagement data; it does not exploit anything. Unauthorized scanning is illegal in most
jurisdictions.

---

## License

[MIT](LICENSE)
