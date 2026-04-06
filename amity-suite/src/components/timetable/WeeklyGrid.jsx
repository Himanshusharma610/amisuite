import { PALETTE, LIB_PAL, PRAC_PAL, M, GOLD, GOLD2 } from "../../constants/theme";

// ── ALL lookups use String keys to avoid number/string mismatch ──
function buildMaps(teachers, subjects, workloads) {
  const teacherById  = {};
  const subjectById  = {};
  const workloadById = {};
  const colorMap     = {};

  teachers.forEach((t) => { teacherById[String(t.id)] = t; });
  subjects.forEach((s, i) => {
    subjectById[String(s.id)] = s;
    colorMap[String(s.id)]    = PALETTE[i % PALETTE.length];
  });
  workloads.forEach((w) => { workloadById[String(w.id)] = w; });

  return { teacherById, subjectById, workloadById, colorMap };
}

// ── Single screen cell ─────────────────────────────────────────
function TimetableCell({ entry, workloadById, subjectById, teacherById, colorMap }) {
  if (!entry) return (
    <td className="border border-slate-200 p-0.5 align-top" style={{ minWidth: "88px", height: "56px" }}>
      <div className="h-full rounded border border-dashed border-slate-100 flex items-center justify-center">
        <span className="text-[9px] text-slate-200">—</span>
      </div>
    </td>
  );

  if (entry._isLibrary || entry.workloadId === "LIB") return (
    <td className="border border-slate-200 p-0.5 align-top" style={{ minWidth: "88px", height: "56px" }}>
      <div className="h-full rounded border p-1.5 flex flex-col justify-between"
        style={{ background: LIB_PAL.bg, borderColor: LIB_PAL.border }}>
        <div className="font-black text-[10px]" style={{ color: LIB_PAL.text }}>📖 Library</div>
        <div className="text-[8px] opacity-60" style={{ color: LIB_PAL.text }}>Self Study</div>
        <span className="text-[8px] font-bold px-1 rounded self-start"
          style={{ background: `${LIB_PAL.text}20`, color: LIB_PAL.text }}>AUTO</span>
      </div>
    </td>
  );

  const wl      = workloadById[String(entry.workloadId)];
  const subject = wl ? subjectById[String(wl.subjectId)] : null;
  const isPrac  = subject?.type === "PRACTICAL";
  const isJoint = wl?.isJoint;
  const pal     = isPrac ? PRAC_PAL : (subject ? colorMap[String(subject.id)] : PALETTE[0]);
  const facIds  = (wl?.teacherIds || []).map(String);

  return (
    <td className="border border-slate-200 p-0.5 align-top" style={{ minWidth: "88px", height: "56px" }}>
      <div className="h-full rounded border p-1.5 flex flex-col justify-between"
        style={{ background: pal.bg, borderColor: isJoint ? GOLD : pal.border,
          outline: isJoint ? `2px solid ${GOLD}` : "none", outlineOffset: "-2px" }}>
        <div>
          <div className="font-black text-[10px] leading-tight" style={{ color: pal.text }}>
            {isPrac && "🔬 "}{isJoint && "🔗 "}
            <span>{subject?.code ?? "—"}</span>
          </div>
          <div className="text-[8px] leading-tight opacity-70 line-clamp-1" style={{ color: pal.text }}>
            {subject?.name ?? (wl ? "Unknown subject" : "?")}
          </div>
        </div>
        <div className="flex items-center gap-0.5 flex-wrap mt-0.5">
          {facIds.length > 0
            ? facIds.map((tid) => (
                <span key={tid} className="text-[8px] font-black px-1 py-0.5 rounded"
                  style={{ background: `${pal.text}25`, color: pal.text }}>
                  {teacherById[tid]?.shortCode ?? tid}
                </span>
              ))
            : <span className="text-[8px] text-slate-300">No faculty</span>
          }
          {wl?.batchId && (
            <span className="text-[8px] font-semibold px-1 py-0.5 rounded bg-white/60"
              style={{ color: pal.text }}>Btch</span>
          )}
        </div>
      </div>
    </td>
  );
}

// ── Main WeeklyGrid ────────────────────────────────────────────
export function WeeklyGrid({ timetable, workingDays, slots, teachers, subjects, workloads, classInfo }) {
  const { teacherById, subjectById, workloadById, colorMap } = buildMaps(teachers, subjects, workloads);

  const cellFor = (day, slotId) =>
    timetable.find((e) => e.day === day && String(e.timeSlotId) === String(slotId));

  const teachingSlots = slots.filter((s) => !s.isBreak);

  const DAY_FULL = {
    MON: "Monday", TUE: "Tuesday", WED: "Wednesday",
    THU: "Thursday", FRI: "Friday", SAT: "Saturday",
  };

  // ── Section header ──────────────────────────────────────────
  const SectionHeader = ({ forPrint = false }) => (
    <div style={forPrint ? {} : undefined} className={forPrint ? "" : "rounded-t-xl overflow-hidden"}>
      <div className={forPrint ? "" : "rounded-t-xl"} style={{
        background: `linear-gradient(135deg,${M} 0%,#4A0D0D 100%)`,
        padding: forPrint ? "8px 12px" : "12px",
        textAlign: "center", color: "white",
      }}>
        <div style={{ fontSize: forPrint ? "8px" : "9px", fontWeight: 900,
          textTransform: "uppercase", letterSpacing: "0.1em", opacity: 0.6 }}>
          Amity University — Dept. of CSE
        </div>
        <div style={{ fontSize: forPrint ? "12px" : "15px", fontWeight: 900, marginTop: "2px" }}>
          {classInfo?.name}
        </div>
        <div style={{ fontSize: forPrint ? "8px" : "10px", opacity: 0.7, marginTop: "2px" }}>
          Even Semester 2024–25 · Weekly Timetable
          {classInfo?.section ? ` · Section ${classInfo.section}` : ""}
        </div>
      </div>
      <div style={{ height: "4px",
        background: `linear-gradient(90deg,${GOLD} 0%,${GOLD2} 50%,${GOLD} 100%)` }} />
    </div>
  );

  // ── Legend ──────────────────────────────────────────────────
  const Legend = ({ forPrint = false }) => {
    const sz = forPrint ? "7.5px" : "9px";
    const pad = forPrint ? "2px 5px" : "2px 6px";
    return (
      <div style={{ marginTop: "8px", display: "flex", flexWrap: "wrap", gap: "4px" }}>
        {subjects.map((s) => {
          const pal = s.type === "PRACTICAL" ? PRAC_PAL : colorMap[String(s.id)];
          return (
            <span key={s.id} style={{ background: pal.bg, border: `1px solid ${pal.border}`,
              color: pal.text, fontSize: sz, fontWeight: 700, padding: pad, borderRadius: "4px" }}>
              {s.type === "PRACTICAL" ? "🔬 " : ""}{s.code} — {s.name}
            </span>
          );
        })}
        <span style={{ background: LIB_PAL.bg, border: `1px solid ${LIB_PAL.border}`,
          color: LIB_PAL.text, fontSize: sz, fontWeight: 700, padding: pad, borderRadius: "4px" }}>
          📖 Library (Auto)
        </span>
        {teachers.map((t) => (
          <span key={t.id} style={{ background: M, color: "white",
            fontSize: sz, fontWeight: 700, padding: pad, borderRadius: "4px" }}>
            {t.shortCode} — {t.name}
          </span>
        ))}
        <span style={{ background: "#FFFBEB", border: "1px solid #FCD34D",
          color: "#92400E", fontSize: sz, fontWeight: 700, padding: pad, borderRadius: "4px" }}>
          🔗 Joint Class
        </span>
      </div>
    );
  };

  return (
    <div>
      {/* ══════════════════════════════════════════
          SCREEN VIEW — rows = slots, cols = days
          ══════════════════════════════════════════ */}
      <div className="">
        <SectionHeader />
        <div className="overflow-x-auto border-x border-b border-slate-200 rounded-b-xl">
          <table className="w-full min-w-[680px] text-xs border-collapse">
            <thead>
              <tr>
                <th className="w-28 py-2 px-2 text-center border-b border-r border-slate-200 text-[10px] font-black uppercase"
                  style={{ background: `${M}12`, color: M }}>
                  Time / Day
                </th>
                {workingDays.map((day) => (
                  <th key={day} className="py-2 px-2 text-center border-b border-r last:border-r-0 border-slate-200 text-[10px] font-black uppercase"
                    style={{ background: `${M}12`, color: M }}>
                    {DAY_FULL[day] ?? day}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {slots.map((slot, si) => (
                <tr key={slot.id}>
                  <td className="py-1.5 px-2 border-b border-r border-slate-200 text-center align-middle"
                    style={{ background: slot.isBreak ? "#FFFBEB" : si % 2 === 0 ? "#FAFAFA" : "white" }}>
                    {slot.isBreak ? (
                      <div className="flex flex-col items-center">
                        <span>🍽</span>
                        <span className="text-[9px] font-black" style={{ color: GOLD }}>{slot.breakLabel ?? "Lunch"}</span>
                        <span className="text-[8px] text-slate-400">{slot.label}</span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center">
                        <span className="text-[10px] font-black" style={{ color: M }}>Slot {si + 1}</span>
                        <span className="text-[8px] text-slate-500 whitespace-nowrap">{slot.label}</span>
                      </div>
                    )}
                  </td>
                  {workingDays.map((day) => {
                    if (slot.isBreak) return (
                      <td key={day} className="border-b border-r last:border-r-0 border-slate-200 p-1"
                        style={{ background: "#FFFBEB" }}>
                        <div className="text-center text-[9px] font-semibold" style={{ color: GOLD }}>
                          — {slot.breakLabel ?? "Lunch"} —
                        </div>
                      </td>
                    );
                    return (
                      <TimetableCell
                        key={day}
                        entry={cellFor(day, slot.id)}
                        workloadById={workloadById}
                        subjectById={subjectById}
                        teacherById={teacherById}
                        colorMap={colorMap}
                      />
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Legend />
      </div>


    </div>
  );
}