import type { ProjectVisual as VisualId } from "@/lib/projects";
import { Stage } from "./Stage";

/**
 * Composed cover art for each placeholder project, drawn on a 1600×1000
 * artboard. Purely decorative (aria-hidden); numbers shown are UI mock data.
 * The covers stay dark in light mode, so the ink colour is fixed here.
 */
export function ProjectVisual({ id }: { id: VisualId }) {
  return (
    <Stage>
      <div aria-hidden="true" className="relative h-full w-full select-none overflow-hidden font-sans [--color-ink:#f2f1f8]">
        {id === "halcyon" && <Halcyon />}
        {id === "meridian" && <Meridian />}
        {id === "lumen" && <Lumen />}
        {id === "atlas" && <Atlas />}
        {/* soft vignette + grain shared by all covers */}
        <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_220px_rgba(9,11,18,0.9)]" />
      </div>
    </Stage>
  );
}

const move = "transition-transform duration-[1200ms] ease-out-expo";
const glass =
  "border border-white/10 bg-[rgba(17,19,32,0.88)] shadow-[0_40px_120px_-20px_rgba(0,0,0,0.8)]";

/* ───────────────────────────── Halcyon — fintech ───────────────────────────── */
function Halcyon() {
  const pts = [40, 62, 55, 80, 74, 98, 92, 118, 108, 136, 150, 142, 172, 190];
  const w = 700;
  const h = 230;
  const step = w / (pts.length - 1);
  const line = pts.map((v, i) => `${i === 0 ? "M" : "L"}${i * step} ${h - v}`).join(" ");
  return (
    <>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_78%_18%,#3b2d8f_0%,#171a29_45%,#090b12_80%)]" />
      <div className="absolute -right-24 -top-40 h-[620px] w-[620px] rounded-full bg-[radial-gradient(circle_at_40%_40%,rgba(196,181,253,0.85),rgba(118,87,246,0.55)_32%,rgba(118,87,246,0.18)_55%,transparent_72%)] opacity-60" />
      <div className="coord-grid absolute inset-0 opacity-40 [background-size:80px_80px]" />

      <div className="absolute inset-0 [perspective:2200px]">
        <div
          className={`absolute left-[190px] top-[150px] h-[660px] w-[1020px] rounded-[28px] ${glass} ${move} [transform:rotateX(16deg)_rotateY(-18deg)_rotateZ(4deg)] group-hover:[transform:rotateX(10deg)_rotateY(-10deg)_rotateZ(2deg)]`}
        >
          <div className="absolute inset-y-0 left-0 w-[190px] border-r border-white/[0.06] p-7">
            <div className="flex items-center gap-3">
              <div className="h-7 w-7 rounded-full bg-gradient-to-br from-[#c4b5fd] to-[#7657f6]" />
              <span className="font-display text-[22px] tracking-tight text-[#f2f1f8]">Halcyon</span>
            </div>
            {["Overview", "Accounts", "Forecast", "Payments", "Reports"].map((n, i) => (
              <div
                key={n}
                className={`rounded-xl px-4 py-3 text-[16px] ${i === 0 ? "mt-10 bg-white/[0.07] text-[#f2f1f8]" : "mt-3 text-[#8b8da3]"}`}
              >
                {n}
              </div>
            ))}
          </div>
          <div className="absolute left-[230px] right-10 top-8">
            <div className="font-mono text-[13px] uppercase tracking-[0.16em] text-[#8b8da3]">Consolidated cash</div>
            <div className="mt-3 flex items-end gap-5">
              <span className="font-display text-[68px] leading-none tracking-[-0.04em] text-[#f2f1f8]">€48,210,554</span>
              <span className="mb-2 rounded-full bg-[#7657f6]/25 px-3 py-1 text-[15px] text-[#c4b5fd]">+2.4% wk</span>
            </div>
            <svg viewBox={`0 0 ${w} ${h}`} className="mt-8 h-[230px] w-[700px] overflow-visible">
              <defs>
                <linearGradient id="hal-fill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor="#7657f6" stopOpacity="0.55" />
                  <stop offset="1" stopColor="#7657f6" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[0, 1, 2, 3].map((i) => (
                <line key={i} x1="0" x2={w} y1={i * 70 + 10} y2={i * 70 + 10} stroke="rgba(242,241,248,0.06)" />
              ))}
              <path d={`${line} L${w} ${h} L0 ${h} Z`} fill="url(#hal-fill)" />
              <path d={line} fill="none" stroke="#c4b5fd" strokeWidth="3" />
              <circle cx={w} cy={h - 190} r="8" fill="#f2f1f8" />
              <circle cx={w} cy={h - 190} r="20" fill="#a5b4fc" opacity="0.25" />
            </svg>
            <div className="mt-8 grid grid-cols-4 gap-4">
              {[
                ["EUR", "21.4M", 0.8],
                ["USD", "14.9M", 0.6],
                ["GBP", "7.2M", 0.35],
                ["SGD", "4.7M", 0.22],
              ].map(([c, v, p]) => (
                <div key={c as string} className="rounded-2xl border border-white/[0.06] bg-white/[0.03] p-4">
                  <div className="font-mono text-[12px] tracking-[0.14em] text-[#8b8da3]">{c}</div>
                  <div className="mt-2 font-display text-[26px] text-[#f2f1f8]">{v}</div>
                  <div className="mt-3 h-1.5 rounded-full bg-white/[0.06]">
                    <div className="h-full rounded-full bg-[#a5b4fc]" style={{ width: `${(p as number) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div
          className={`absolute right-[150px] top-[500px] h-[290px] w-[390px] rounded-[24px] p-7 ${glass} ${move} [transform:rotateX(10deg)_rotateY(-22deg)_rotateZ(3deg)] group-hover:[transform:rotateX(6deg)_rotateY(-14deg)_rotateZ(1deg)_translateY(-24px)]`}
        >
          <div className="font-mono text-[12px] uppercase tracking-[0.16em] text-[#8b8da3]">13-week forecast</div>
          <div className="mt-6 flex h-[160px] items-end gap-[10px]">
            {[44, 52, 48, 60, 66, 58, 72, 80, 76, 88, 94, 90, 100].map((v, i) => (
              <div
                key={i}
                className={`flex-1 rounded-t-md ${i > 8 ? "bg-[#7657f6]" : "bg-white/15"}`}
                style={{ height: `${v}%` }}
              />
            ))}
          </div>
          <div className="mt-4 flex justify-between text-[13px] text-[#8b8da3]">
            <span>Today</span>
            <span className="text-[#c4b5fd]">Projected</span>
          </div>
        </div>
      </div>

      <div className="absolute bottom-[80px] left-[120px] flex items-center gap-3 rounded-full border border-white/10 bg-[rgba(9,11,18,0.72)] px-5 py-2.5 font-mono text-[14px] uppercase tracking-[0.14em] text-[#c4b5fd]">
        <span className="h-2 w-2 rounded-full bg-[#a5b4fc] shadow-[0_0_12px_#a5b4fc]" /> Live · 214 accounts synced
      </div>
    </>
  );
}

/* ───────────────────────────── Meridian — logistics ───────────────────────────── */
function Meridian() {
  const nodes: [number, number][] = [
    [260, 640], [520, 520], [610, 760], [820, 430], [960, 660], [1180, 500], [1340, 720], [1400, 380],
  ];
  const routes: [number, number, number][] = [
    [0, 1, -120], [1, 3, -140], [3, 5, -120], [5, 7, -100], [2, 4, -110], [4, 6, -130], [1, 2, -60], [3, 4, 80], [5, 6, -90],
  ];
  return (
    <>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_40%_75%,#262556_0%,#121427_45%,#090b12_85%)]" />
      <div
        className="absolute -inset-x-40 -bottom-60 top-40 [transform:perspective(1300px)_rotateX(58deg)] [mask-image:radial-gradient(ellipse_at_50%_40%,black_30%,transparent_70%)]"
        style={{
          backgroundImage: "radial-gradient(rgba(165,180,252,0.45) 1.6px, transparent 1.8px)",
          backgroundSize: "34px 34px",
        }}
      />
      <svg viewBox="0 0 1600 1000" className={`absolute inset-0 h-full w-full ${move} group-hover:scale-[1.03]`}>
        <defs>
          <linearGradient id="mer-route" x1="0" x2="1">
            <stop offset="0" stopColor="#7657f6" />
            <stop offset="1" stopColor="#a5b4fc" />
          </linearGradient>
        </defs>
        {routes.map(([a, b, bend], i) => {
          const [x1, y1] = nodes[a];
          const [x2, y2] = nodes[b];
          const d = `M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + bend} ${x2} ${y2}`;
          return (
            <g key={i}>
              <path d={d} stroke="url(#mer-route)" strokeWidth="16" strokeLinecap="round" fill="none" opacity="0.1" />
              <path
                d={d}
                stroke="url(#mer-route)"
                strokeWidth="2.5"
                fill="none"
                strokeDasharray={i === 3 ? "10 10" : undefined}
              />
            </g>
          );
        })}
        {nodes.map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r={i === 5 ? 26 : 16} fill="#7657f6" opacity="0.18" />
            <circle cx={x} cy={y} r={i === 5 ? 9 : 6} fill={i === 5 ? "#f2f1f8" : "#a5b4fc"} />
          </g>
        ))}
        <style>{`@keyframes dash{to{stroke-dashoffset:-40}}`}</style>
      </svg>

      <div className={`absolute left-[110px] top-[110px] w-[420px] rounded-[24px] p-7 ${glass} ${move} group-hover:-translate-y-4`}>
        <div className="font-mono text-[13px] uppercase tracking-[0.16em] text-[#8b8da3]">Network health</div>
        <div className="mt-3 flex items-end gap-4">
          <span className="font-display text-[64px] leading-none tracking-[-0.04em] text-[#f2f1f8]">96.4%</span>
          <span className="mb-2 text-[16px] text-[#8b8da3]">on time</span>
        </div>
        <div className="mt-6 flex h-[56px] items-end gap-1.5">
          {[60, 72, 68, 80, 77, 85, 90, 82, 94, 88, 96, 92, 98, 95].map((v, i) => (
            <div key={i} className="flex-1 rounded-sm bg-[#a5b4fc]/60" style={{ height: `${v}%` }} />
          ))}
        </div>
      </div>

      <div className={`absolute right-[120px] top-[140px] w-[440px] rounded-[24px] p-7 ${glass} ${move} group-hover:translate-x-3`}>
        <div className="flex items-center justify-between">
          <span className="font-mono text-[13px] uppercase tracking-[0.16em] text-[#c4b5fd]">RT-14 · North corridor</span>
          <span className="rounded-full bg-[#7657f6]/30 px-3 py-1 text-[13px] text-[#f2f1f8]">At risk</span>
        </div>
        <div className="mt-4 font-display text-[34px] leading-tight tracking-tight text-[#f2f1f8]">Delay predicted +42 min</div>
        <div className="mt-2 text-[16px] text-[#8b8da3]">Confidence 0.87 · weather + depot load</div>
        <div className="mt-6 flex gap-3">
          <div className="rounded-full bg-[#f2f1f8] px-5 py-2.5 text-[15px] font-medium text-[#090b12]">Accept re-plan</div>
          <div className="rounded-full border border-white/15 px-5 py-2.5 text-[15px] text-[#f2f1f8]">Review</div>
        </div>
      </div>

      <div className="absolute bottom-[90px] right-[260px] flex items-center gap-3 rounded-full border border-white/10 bg-[rgba(9,11,18,0.78)] px-5 py-2.5 font-mono text-[14px] uppercase tracking-[0.14em] text-[#a5b4fc]">
        3 vehicles reassigned · 0 missed slots
      </div>
    </>
  );
}

/* ───────────────────────────── Lumen — digital health ───────────────────────────── */
function Phone({ children, className }: { children: React.ReactNode; className: string }) {
  return (
    <div
      className={`absolute h-[700px] w-[340px] rounded-[56px] border-[10px] border-[#0d0f1a] bg-[#11131f] shadow-[0_60px_140px_-20px_rgba(0,0,0,0.9),0_0_0_1px_rgba(255,255,255,0.08)] ${className}`}
    >
      <div className="absolute left-1/2 top-3 h-7 w-28 -translate-x-1/2 rounded-full bg-black" />
      <div className="absolute inset-0 overflow-hidden rounded-[46px] px-6 pt-16">{children}</div>
    </div>
  );
}

function Lumen() {
  return (
    <>
      <div className="absolute inset-0 bg-[linear-gradient(140deg,#231d57_0%,#141630_45%,#090b12_100%)]" />
      <div className="absolute left-[40%] top-[10%] h-[700px] w-[700px] rounded-full bg-[radial-gradient(circle,rgba(165,180,252,0.2),rgba(165,180,252,0.06)_45%,transparent_70%)]" />
      <svg viewBox="0 0 1600 1000" className="absolute inset-0 h-full w-full opacity-40">
        {[260, 360, 460].map((r) => (
          <circle key={r} cx="800" cy="520" r={r} fill="none" stroke="#a5b4fc" strokeOpacity="0.14" strokeDasharray="3 8" />
        ))}
      </svg>

      <Phone className={`left-[440px] top-[180px] ${move} [transform:rotate(-8deg)] group-hover:[transform:rotate(-10deg)_translateY(-14px)]`}>
        <div className="font-mono text-[12px] uppercase tracking-[0.16em] text-[#8b8da3]">Tuesday</div>
        <div className="mt-2 font-display text-[30px] leading-tight tracking-tight text-[#f2f1f8]">Good evening</div>
        <svg viewBox="0 0 200 200" className="mx-auto mt-6 h-[210px] w-[210px] -rotate-90">
          {[
            [86, "#7657f6", 0.78],
            [66, "#a5b4fc", 0.62],
            [46, "#f2f1f8", 0.9],
          ].map(([r, c, p]) => {
            const circ = 2 * Math.PI * (r as number);
            return (
              <g key={r as number}>
                <circle cx="100" cy="100" r={r as number} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="14" />
                <circle cx="100" cy="100" r={r as number} fill="none" stroke={c as string} strokeWidth="14" strokeLinecap="round" strokeDasharray={`${circ * (p as number)} ${circ}`} />
              </g>
            );
          })}
        </svg>
        <div className="mt-6 rounded-3xl bg-white/[0.05] p-5">
          <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#c4b5fd]">Today&apos;s focus</div>
          <div className="mt-2 text-[19px] leading-snug text-[#f2f1f8]">A 20-minute walk after dinner</div>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-white/[0.04] p-4">
            <div className="text-[12px] text-[#8b8da3]">Resting HR</div>
            <div className="mt-1 font-display text-[24px] text-[#f2f1f8]">62</div>
          </div>
          <div className="rounded-2xl bg-white/[0.04] p-4">
            <div className="text-[12px] text-[#8b8da3]">Sleep</div>
            <div className="mt-1 font-display text-[24px] text-[#f2f1f8]">7h 40</div>
          </div>
        </div>
      </Phone>

      <Phone className={`left-[820px] top-[120px] ${move} [transform:rotate(6deg)] group-hover:[transform:rotate(8deg)_translateY(-30px)]`}>
        <div className="font-mono text-[12px] uppercase tracking-[0.16em] text-[#8b8da3]">Weekly brief</div>
        <div className="mt-2 font-display text-[28px] leading-tight tracking-tight text-[#f2f1f8]">Steady and improving</div>
        <svg viewBox="0 0 280 120" className="mt-6 w-full">
          <defs>
            <linearGradient id="lum-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#a5b4fc" stopOpacity="0.4" />
              <stop offset="1" stopColor="#a5b4fc" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M0 80 C 30 60, 50 90, 80 70 S 130 40, 160 55 S 220 30, 280 28 L280 120 L0 120 Z" fill="url(#lum-fill)" />
          <path d="M0 80 C 30 60, 50 90, 80 70 S 130 40, 160 55 S 220 30, 280 28" fill="none" stroke="#a5b4fc" strokeWidth="3" />
        </svg>
        {["Sleep consistency up", "Activity on target 5/7", "No readings flagged"].map((t) => (
          <div key={t} className="mt-3 flex items-center gap-3 rounded-2xl bg-white/[0.04] px-4 py-3.5 text-[16px] text-[#f2f1f8]">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#7657f6] text-[12px]">✓</span>
            {t}
          </div>
        ))}
        <div className="mt-5 rounded-full bg-[#f2f1f8] py-3.5 text-center text-[16px] font-medium text-[#090b12]">
          Share with care team
        </div>
      </Phone>

      <div className="absolute bottom-[110px] left-[140px] flex items-center gap-3 rounded-full border border-white/10 bg-[rgba(9,11,18,0.72)] px-5 py-2.5 font-mono text-[14px] uppercase tracking-[0.14em] text-[#c4b5fd]">
        <span className="h-2 w-2 rounded-full bg-[#c4b5fd]" /> On-device · Private by design
      </div>
    </>
  );
}

/* ───────────────────────────── Atlas — enterprise AI ───────────────────────────── */
function Atlas() {
  const pts: [number, number][] = Array.from({ length: 38 }, (_, i) => {
    const a = i * 2.399963; // golden angle spiral
    const r = 120 + Math.sqrt(i) * 110;
    // rounded so server and client render identical attributes
    return [Math.round(800 + Math.cos(a) * r * 1.35), Math.round(520 + Math.sin(a) * r * 0.75)];
  });
  return (
    <>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,#2a2170_0%,#121427_40%,#090b12_80%)]" />
      <svg viewBox="0 0 1600 1000" className={`absolute inset-0 h-full w-full ${move} group-hover:scale-[1.04]`}>
        {pts.map(([x, y], i) =>
          pts.slice(i + 1, i + 4).map(([x2, y2], j) => (
            <line key={`${i}-${j}`} x1={x} y1={y} x2={x2} y2={y2} stroke="#a5b4fc" strokeOpacity="0.12" />
          )),
        )}
        {pts.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i % 7 === 0 ? 6 : 3} fill={i % 7 === 0 ? "#c4b5fd" : "#a5b4fc"} opacity={i % 7 === 0 ? 0.9 : 0.5} />
        ))}
      </svg>

      <div className={`absolute left-1/2 top-[210px] w-[1000px] -translate-x-1/2 ${move} group-hover:-translate-y-3`}>
        <div className={`flex items-center gap-5 rounded-[22px] px-7 py-6 ${glass}`}>
          <div className="h-9 w-9 rounded-full bg-[conic-gradient(from_180deg,#7657f6,#a5b4fc,#f2f1f8,#7657f6)]" />
          <span className="flex-1 text-[26px] text-[#f2f1f8]">What changed in our refund policy since Q2?</span>
          <span className="rounded-lg border border-white/10 px-3 py-1.5 font-mono text-[14px] text-[#8b8da3]">⌘K</span>
        </div>

        <div className={`mt-5 rounded-[26px] p-9 ${glass}`}>
          <div className="flex items-center justify-between">
            <span className="font-mono text-[13px] uppercase tracking-[0.16em] text-[#c4b5fd]">Answer · 3 sources</span>
            <span className="font-mono text-[13px] uppercase tracking-[0.16em] text-[#8b8da3]">Confidence high</span>
          </div>
          <p className="mt-5 text-[23px] leading-[1.55] text-[#e6e4f2]">
            The refund window was extended from 14 to 30 days for annual plans
            <span className="mx-1.5 rounded-md bg-[#7657f6]/35 px-2 py-0.5 text-[16px] text-[#f2f1f8]">1</span>
            and partial refunds now require finance approval above a set threshold
            <span className="mx-1.5 rounded-md bg-[#7657f6]/35 px-2 py-0.5 text-[16px] text-[#f2f1f8]">2</span>
            . Support macros were updated to match
            <span className="mx-1.5 rounded-md bg-[#7657f6]/35 px-2 py-0.5 text-[16px] text-[#f2f1f8]">3</span>.
          </p>
          <div className="mt-7 flex gap-3">
            {["Refund policy v7", "Support macro 112", "Legal review — July"].map((s, i) => (
              <div key={s} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-[16px] text-[#c9c7d9]">
                <span className="font-mono text-[13px] text-[#a5b4fc]">{i + 1}</span>
                {s}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="absolute bottom-[110px] left-[150px] flex items-center gap-3 rounded-full border border-white/10 bg-[rgba(9,11,18,0.78)] px-5 py-2.5 font-mono text-[14px] uppercase tracking-[0.14em] text-[#a5b4fc]">
        <span className="h-2 w-2 rounded-full bg-[#a5b4fc]" /> Permission-aware retrieval
      </div>
    </>
  );
}
