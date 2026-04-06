import { M, GOLD, GOLD2 } from "../../constants/theme";

export function Header({ sectionCount }) {
  return (
    <header>
      <div className="h-1.5" style={{ background: `linear-gradient(90deg,${GOLD} 0%,${GOLD2} 50%,${GOLD} 100%)` }} />

      <div style={{ background: `linear-gradient(135deg,${M} 0%,#4A0D0D 100%)` }}>
        <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
          {/* Brand */}
          <div className="flex items-center gap-4">
            <div
              className="flex h-12 w-12 items-center justify-center rounded-xl font-black text-2xl border-2 border-white/20"
              style={{ background: "rgba(255,255,255,0.1)", color: GOLD2 }}
            >
              A
            </div>
            <div>
              <div className="text-white font-black text-xl tracking-wide leading-tight">Amity University</div>
              <div className="text-[11px] font-semibold tracking-wide" style={{ color: GOLD2 }}>
                Timetable Management System
              </div>
            </div>
          </div>

          {/* Badges */}
          <div className="hidden sm:flex items-center gap-2">
            <span className="rounded-lg px-3 py-1 text-xs font-semibold border border-white/20 text-white/70">
              Even Sem 2024–25
            </span>
            <span className="rounded-lg px-3 py-1 text-xs font-black" style={{ background: GOLD, color: M }}>
              CSE Dept
            </span>
            {sectionCount > 0 && (
              <span className="rounded-lg px-3 py-1 text-xs font-black text-white/80 border border-white/20">
                {sectionCount} Section{sectionCount !== 1 ? "s" : ""}
              </span>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
