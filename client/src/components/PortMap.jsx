import { portsOfInterest } from "../data/engagement";

// Visualization of the target with discovered open ports lighting up.
export default function PortMap({ activePorts = [] }) {
  // activePorts: array of port numbers currently "discovered"
  const discovered = new Set(activePorts);

  return (
    <div className="panel-border relative overflow-hidden p-4">
      <div className="absolute inset-0 grid-bg opacity-60" />
      <div className="relative">
        <div className="mb-4 flex items-center justify-between">
          <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">
            Attack surface map
          </p>
          <span className="font-mono text-[10px] text-phosphor">
            {discovered.size}/{portsOfInterest.length} discovered
          </span>
        </div>

        {/* Target node */}
        <div className="mx-auto mb-5 grid h-20 w-20 place-items-center rounded-full border border-phosphor/50 bg-phosphor/10 shadow-glow">
          <div className="text-center">
            <p className="font-mono text-[10px] font-bold text-phosphor">TARGET</p>
            <p className="font-mono text-[8px] text-slate-400">203.0.113.45</p>
          </div>
        </div>

        {/* Ports */}
        <div className="grid grid-cols-3 gap-2">
          {portsOfInterest.map((p) => {
            const on = discovered.has(p.port);
            return (
              <div
                key={p.port}
                className={`rounded-md border p-2 text-center transition-all duration-500 ${
                  on ? "scale-100 opacity-100" : "scale-95 opacity-40"
                }`}
                style={{
                  borderColor: on ? `${p.color}66` : "#1c2b42",
                  backgroundColor: on ? `${p.color}14` : "transparent",
                  boxShadow: on ? `0 0 14px ${p.color}33` : "none",
                }}
              >
                <p className="font-mono text-sm font-bold" style={{ color: on ? p.color : "#64748b" }}>
                  {p.port}
                </p>
                <p className="truncate font-mono text-[9px] uppercase tracking-wide text-slate-500">
                  {p.service}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
