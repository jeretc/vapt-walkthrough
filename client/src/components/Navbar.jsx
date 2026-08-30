import { NavLink } from "react-router-dom";
import { Terminal, Radar, FileText, ShieldHalf, Github } from "lucide-react";

const links = [
  { to: "/", label: "Overview", icon: ShieldHalf },
  { to: "/replay", label: "Demo Replay", icon: Terminal },
  { to: "/scan", label: "Live Scan", icon: Radar },
  { to: "/report", label: "Report", icon: FileText },
];

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-edge/80 bg-base/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <NavLink to="/" className="group flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-md border border-phosphor/40 bg-phosphor/10 text-phosphor shadow-glow-sm transition group-hover:bg-phosphor/20">
            <ShieldHalf size={18} />
          </span>
          <span className="font-mono text-sm font-bold tracking-widest text-slate-100">
            VAPT<span className="text-phosphor">://</span>
            <span className="hidden text-slate-400 sm:inline">walkthrough</span>
          </span>
        </NavLink>

        <nav className="flex items-center gap-1 sm:gap-2" aria-label="Main">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                `flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-mono text-xs transition sm:text-sm ${
                  isActive
                    ? "bg-phosphor/10 text-phosphor shadow-glow-sm"
                    : "text-slate-400 hover:bg-panel2 hover:text-slate-200"
                }`
              }
            >
              <Icon size={15} className="sm:hidden" />
              <span className="hidden sm:inline">{label}</span>
            </NavLink>
          ))}
          <a
            href="https://github.com/jeretc/vapt-walkthrough"
            target="_blank"
            rel="noreferrer"
            className="ml-1 hidden rounded-md p-2 text-slate-500 transition hover:bg-panel2 hover:text-slate-200 md:block"
            aria-label="View source on GitHub"
          >
            <Github size={16} />
          </a>
        </nav>
      </div>
    </header>
  );
}
