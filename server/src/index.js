import "dotenv/config";
import express from "express";
import cors from "cors";
import net from "node:net";
import http from "node:http";
import https from "node:https";
import tls from "node:tls";
import dns from "node:dns/promises";

const PORT = Number(process.env.PORT || 8787);
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";
const RATE_LIMIT_MAX = Number(process.env.RATE_LIMIT_MAX || 20);
const RATE_LIMIT_WINDOW_MS = Number(process.env.RATE_LIMIT_WINDOW_MS || 60000);
const SCAN_TIMEOUT_MS = Number(process.env.SCAN_TIMEOUT_MS || 20000);
const FORCE_SIMULATION = process.env.FORCE_SIMULATION === "true";
// Hosts real scans are still allowed to run against even when FORCE_SIMULATION
// is on - scanme.nmap.org is the Nmap project's own public target, explicitly
// offered for this purpose, so it's safe to hardcode as the public demo target.
const LIVE_TARGETS = new Set(
  (process.env.LIVE_SCAN_ALLOWLIST || "scanme.nmap.org").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean)
);

const app = express();
app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json());

// ── Rate limiting (in-memory, per-IP) ───────────────────────────────
const hits = new Map();
function rateLimit(req, res, next) {
  const ip = req.ip || req.socket.remoteAddress || "unknown";
  const now = Date.now();
  const entry = hits.get(ip) || { count: 0, resetAt: now + RATE_LIMIT_WINDOW_MS };
  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + RATE_LIMIT_WINDOW_MS;
  }
  entry.count += 1;
  hits.set(ip, entry);
  if (entry.count > RATE_LIMIT_MAX) {
    return res.status(429).json({ error: "Rate limit exceeded - slow down." });
  }
  next();
}
app.use("/api", rateLimit);

// Evict stale rate-limit entries so `hits` doesn't grow unbounded on a long-lived process.
setInterval(() => {
  const now = Date.now();
  for (const [ip, entry] of hits) {
    if (now > entry.resetAt) hits.delete(ip);
  }
}, RATE_LIMIT_WINDOW_MS).unref();

// ── Target validation (prevent SSRF to internal/loopback/reserved ranges) ───
// Checked against the *resolved* IP (not just the input string) to close the
// DNS-rebinding gap where a public hostname resolves to a private address.
function isReservedIPv4(ip) {
  const o = ip.split(".").map(Number);
  if (o.length !== 4 || o.some((n) => Number.isNaN(n) || n < 0 || n > 255)) return true; // malformed -> reject
  const [a, b] = o;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT 100.64.0.0/10
  if (a === 169 && b === 254) return true; // link-local incl. cloud metadata (169.254.169.254)
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 192 && b === 0 && o[2] === 2) return true; // TEST-NET
  if (a >= 224) return true; // multicast/reserved
  return false;
}
function isReservedIPv6(ip) {
  const low = ip.toLowerCase();
  if (low === "::1" || low === "::") return true;
  if (low.startsWith("::ffff:")) return isReservedIPv4(low.slice(7)); // IPv4-mapped
  if (/^fe[89ab]/.test(low)) return true; // link-local fe80::/10
  if (/^f[cd]/.test(low)) return true; // unique local fc00::/7
  return false;
}
function isReservedIp(ip) {
  return net.isIPv6(ip) ? isReservedIPv6(ip) : isReservedIPv4(ip);
}

const HOSTNAME_OR_IP = /^([a-z0-9-]+\.)+[a-z]{2,}$|^\d{1,3}(\.\d{1,3}){3}$|^[a-f0-9:]+$/i;

async function validateTarget(req, res, next) {
  const { target } = req.body || {};
  if (!target || typeof target !== "string" || target.length > 255) {
    return res.status(400).json({ error: "A valid host or IPv4 target is required." });
  }
  const host = target.trim().toLowerCase();
  if (host === "localhost" || !HOSTNAME_OR_IP.test(host)) {
    return res.status(400).json({ error: "A valid host or IPv4 target is required." });
  }
  try {
    const ip = net.isIP(host) ? host : (await dns.lookup(host)).address;
    if (isReservedIp(ip)) {
      return res.status(400).json({
        error: "Refusing private/loopback/link-local/reserved targets. This platform only tests public hosts you own.",
      });
    }
    req.target = host;
    req.targetIp = ip;
    next();
  } catch {
    return res.status(400).json({ error: "Could not resolve target host." });
  }
}

// ── Simulated results (demo mode / offline) ─────────────────────────
const simulate = (target) => ({
  ports: {
    status: "warn",
    message: `Simulated open-port report for ${target} (FORCE_SIMULATION=true).`,
    columns: ["Port", "Service", "State", "Risk"],
    rows: [
      { Port: "21", Service: "ftp", State: "open", Risk: "No - use SFTP" },
      { Port: "22", Service: "ssh", State: "open", Risk: "Yes - required" },
      { Port: "25", Service: "smtp", State: "open", Risk: "No - remove" },
      { Port: "80", Service: "http", State: "open", Risk: "Yes - required" },
      { Port: "443", Service: "https", State: "open", Risk: "Yes - required" },
      { Port: "3306", Service: "mysql", State: "open", Risk: "No - not public" },
      { Port: "1433", Service: "ms-sql", State: "open", Risk: "No - not public" },
      { Port: "8080", Service: "http-alt", State: "open", Risk: "No - unnecessary" },
    ],
  },
  headers: {
    status: "warn",
    message: `HTTP headers on ${target} (simulated).`,
    columns: ["Header", "Present"],
    rows: [
      { Header: "X-Frame-Options", Present: "Missing" },
      { Header: "X-Content-Type-Options", Present: "Missing" },
      { Header: "Content-Security-Policy", Present: "Missing" },
      { Header: "Referrer-Policy", Present: "Missing" },
      { Header: "Strict-Transport-Security", Present: "Missing" },
    ],
  },
  tls: {
    status: "warn",
    message: `TLS posture on ${target}:443 (simulated).`,
    columns: ["Protocol", "Supported"],
    rows: [
      { Protocol: "TLS 1.0", Supported: "Yes - weak" },
      { Protocol: "TLS 1.1", Supported: "Yes - weak" },
      { Protocol: "TLS 1.2", Supported: "Yes" },
      { Protocol: "TLS 1.3", Supported: "No" },
    ],
  },
  zone: {
    status: "info",
    message: `Zone transfer check for ${target} (simulated - AXFR not performed).`,
    columns: ["NameServer", "SOA"],
    rows: [{ NameServer: "ns1.example.com", SOA: "present" }],
  },
});

// ── Real checks ─────────────────────────────────────────────────────
// Each check connects to the IP resolved once at validation time (`ip`),
// not by re-resolving `target`, so a DNS record can't change between the
// SSRF check and the actual connection (DNS-rebinding TOCTOU).
async function checkPorts(target, ip) {
  const COMMON = [
    { port: 21, service: "ftp" },
    { port: 22, service: "ssh" },
    { port: 25, service: "smtp" },
    { port: 53, service: "dns" },
    { port: 80, service: "http" },
    { port: 443, service: "https" },
    { port: 3306, service: "mysql" },
    { port: 1433, service: "ms-sql" },
    { port: 8080, service: "http-alt" },
  ];
  const open = [];
  await Promise.all(
    COMMON.map(
      (p) =>
        new Promise((resolve) => {
          const sock = new net.Socket();
          sock.setTimeout(2500);
          sock.once("connect", () => {
            open.push({ ...p, state: "open" });
            sock.destroy();
            resolve();
          });
          sock.once("timeout", () => {
            sock.destroy();
            resolve();
          });
          sock.once("error", () => resolve());
          sock.connect(p.port, ip);
        })
    )
  );
  return {
    status: open.length ? "warn" : "ok",
    message: `Connect scan of ${target} completed.`,
    columns: ["Port", "Service", "State", "Risk"],
    rows: open.map((p) => ({
      Port: String(p.port),
      Service: p.service,
      State: p.state,
      Risk: [21, 25, 3306, 1433, 8080].includes(p.port) ? "No - unnecessary" : "Yes - required",
    })),
  };
}

async function checkHeaders(target, ip) {
  const isHttps = target.startsWith("https");
  const needed = ["x-frame-options", "x-content-type-options", "content-security-policy", "referrer-policy", "strict-transport-security", "x-xss-protection"];
  const rows = [];
  await new Promise((resolve) => {
    const options = {
      host: ip,
      servername: target.replace(/^https?:\/\//, ""),
      path: "/",
      headers: { Host: target.replace(/^https?:\/\//, "") },
      timeout: SCAN_TIMEOUT_MS,
      rejectUnauthorized: false,
    };
    const req = (isHttps ? https : http).get(options, (res) => {
      needed.forEach((h) => {
        rows.push({ Header: h, Present: res.headers[h] ? res.headers[h] : "Missing" });
      });
      res.resume();
      resolve();
    });
    req.on("timeout", () => {
      req.destroy();
      resolve();
    });
    req.on("error", () => resolve());
  });
  if (!rows.length) {
    return { status: "info", message: `Could not reach ${target} over HTTP.` };
  }
  const missing = rows.filter((r) => r.Present === "Missing").length;
  return {
    status: missing > 3 ? "warn" : "ok",
    message: `Security headers on ${target} - ${rows.length - missing}/${rows.length} present.`,
    columns: ["Header", "Present"],
    rows,
  };
}

async function checkTls(target, ip) {
  const rows = [];
  await Promise.all(
    ["TLSv1", "TLSv1.1", "TLSv1.2", "TLSv1.3"].map(
      (version) =>
        new Promise((resolve) => {
          const socket = tls.connect(
            { host: ip, port: 443, minVersion: version, maxVersion: version, timeout: 3000, servername: target, rejectUnauthorized: false },
            () => {
              rows.push({ Protocol: version, Supported: "Yes" });
              socket.end();
              resolve();
            }
          );
          socket.on("timeout", () => {
            socket.destroy();
            resolve();
          });
          socket.on("error", () => resolve());
        })
    )
  );
  if (!rows.length) {
    return { status: "info", message: `No TLS service detected on ${target}:443.` };
  }
  const weak = rows.filter((r) => ["TLSv1", "TLSv1.1"].includes(r.Protocol) && r.Supported === "Yes").length;
  return {
    status: weak ? "warn" : "ok",
    message: `TLS negotiation on ${target}:443.`,
    columns: ["Protocol", "Supported"],
    rows,
  };
}

async function checkZone(target) {
  const withTimeout = (p, ms = 5000) =>
    Promise.race([p, new Promise((_, reject) => setTimeout(() => reject(new Error("dns timeout")), ms))]);
  try {
    const nss = await withTimeout(dns.resolveNs(target));
    const soa = await withTimeout(dns.resolveSoa(target));
    return {
      status: "info",
      message: `Zone transfer (AXFR) is not performed by this platform. NS/SOA records for ${target} shown for reference.`,
      columns: ["NameServer", "SOA"],
      rows: nss.slice(0, 8).map((ns) => ({ NameServer: ns, SOA: soa?.nsname || "present" })),
    };
  } catch {
    return { status: "info", message: `No DNS records resolved for ${target}.` };
  }
}

// ── Routes ──────────────────────────────────────────────────────────
app.get("/api/health", (_req, res) => res.json({ ok: true, name: "vapt-walkthrough-api" }));

function shouldSimulate(target) {
  return FORCE_SIMULATION && !LIVE_TARGETS.has(target);
}

app.post("/api/scan/ports", validateTarget, async (req, res) => {
  try {
    const simulated = shouldSimulate(req.target);
    res.json({ simulated, result: simulated ? simulate(req.target).ports : await checkPorts(req.target, req.targetIp) });
  } catch {
    res.status(500).json({ error: "Port scan failed." });
  }
});

app.post("/api/scan/headers", validateTarget, async (req, res) => {
  try {
    const simulated = shouldSimulate(req.target);
    res.json({ simulated, result: simulated ? simulate(req.target).headers : await checkHeaders(req.target, req.targetIp) });
  } catch {
    res.status(500).json({ error: "Header check failed." });
  }
});

app.post("/api/scan/tls", validateTarget, async (req, res) => {
  try {
    const simulated = shouldSimulate(req.target);
    res.json({ simulated, result: simulated ? simulate(req.target).tls : await checkTls(req.target, req.targetIp) });
  } catch {
    res.status(500).json({ error: "TLS check failed." });
  }
});

app.post("/api/scan/zone", validateTarget, async (req, res) => {
  try {
    const simulated = shouldSimulate(req.target);
    res.json({ simulated, result: simulated ? simulate(req.target).zone : await checkZone(req.target) });
  } catch {
    res.status(500).json({ error: "Zone check failed." });
  }
});

app.use((_req, res) => res.status(404).json({ error: "Not found." }));

app.listen(PORT, () => {
  console.log(`[vapt-api] listening on http://localhost:${PORT}`);
  console.log(`[vapt-api] CORS origin: ${CLIENT_ORIGIN}`);
  console.log(`[vapt-api] simulation mode: ${FORCE_SIMULATION ? "ON" : "OFF"}`);
});
