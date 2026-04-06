/**
 * PrintGrid — pure inline-style timetable for @media print
 * No Tailwind classes used — browser prints inline styles reliably.
 */
import { PALETTE, LIB_PAL, PRAC_PAL, M, GOLD, GOLD2 } from "../../constants/theme";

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

export function PrintGrid({ cls, timetable, workingDays, slots, teachers, subjects, workloads, isLast }) {
  const { teacherById, subjectById, workloadById, colorMap } = buildMaps(teachers, subjects, workloads);

  const cellFor = (day, slotId) =>
    timetable.find((e) => e.day === day && String(e.timeSlotId) === String(slotId));

  const DAY_LABELS = { MON:"MON", TUE:"TUE", WED:"WED", THU:"THU", FRI:"FRI", SAT:"SAT" };

  // ── Cell renderer ──────────────────────────────────────────
  const renderCell = (day, slot) => {
    const entry = cellFor(day, slot.id);

    const tdBase = {
      border: "1px solid #ddd",
      padding: "2px",
      verticalAlign: "top",
      height: "50px",
    };

    if (!entry) return (
      <td key={slot.id} style={tdBase}>
        <div style={{ height: "100%", border: "1px dashed #e2e8f0", borderRadius: "3px",
          display: "flex", alignItems: "center", justifyContent: "center",
          color: "#cbd5e1", fontSize: "8px" }}>—</div>
      </td>
    );

    if (entry._isLibrary || entry.workloadId === "LIB") return (
      <td key={slot.id} style={tdBase}>
        <div style={{ height: "100%", background: LIB_PAL.bg,
          border: `1px solid ${LIB_PAL.border}`, borderRadius: "3px", padding: "3px",
          display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div style={{ fontWeight: 900, color: LIB_PAL.text, fontSize: "9px" }}>📖 Library</div>
          <div style={{ color: LIB_PAL.text, fontSize: "7px", opacity: 0.7 }}>Self Study</div>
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
      <td key={slot.id} style={tdBase}>
        <div style={{ height: "100%", background: pal.bg,
          border: `1px solid ${isJoint ? GOLD : pal.border}`,
          borderRadius: "3px", padding: "3px",
          display: "flex", flexDirection: "column", justifyContent: "space-between",
          overflow: "hidden" }}>
          <div>
            <div style={{ fontWeight: 900, color: pal.text, fontSize: "9px", lineHeight: 1.2 }}>
              {isPrac ? "🔬 " : ""}{isJoint ? "🔗 " : ""}{subject?.code ?? "?"}
            </div>
            <div style={{ color: pal.text, fontSize: "7px", opacity: 0.75,
              overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {subject?.name ?? ""}
            </div>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "2px" }}>
            {facIds.map((tid) => (
              <span key={tid} style={{ background: `${pal.text}25`, color: pal.text,
                fontSize: "7px", fontWeight: 900, padding: "1px 3px", borderRadius: "2px" }}>
                {teacherById[tid]?.shortCode ?? tid}
              </span>
            ))}
          </div>
        </div>
      </td>
    );
  };

  // ── Legend ─────────────────────────────────────────────────
  const Legend = () => (
    <div style={{ marginTop: "6px", display: "flex", flexWrap: "wrap", gap: "3px" }}>
      {subjects.map((s) => {
        const pal = s.type === "PRACTICAL" ? PRAC_PAL : colorMap[String(s.id)];
        return (
          <span key={s.id} style={{ background: pal.bg, border: `1px solid ${pal.border}`,
            color: pal.text, fontSize: "7.5px", fontWeight: 700,
            padding: "2px 5px", borderRadius: "4px" }}>
            {s.type === "PRACTICAL" ? "🔬 " : ""}{s.code} — {s.name}
          </span>
        );
      })}
      <span style={{ background: LIB_PAL.bg, border: `1px solid ${LIB_PAL.border}`,
        color: LIB_PAL.text, fontSize: "7.5px", fontWeight: 700,
        padding: "2px 5px", borderRadius: "4px" }}>
        📖 Library (Auto)
      </span>
      {teachers.map((t) => (
        <span key={t.id} style={{ background: M, color: "white",
          fontSize: "7.5px", fontWeight: 700, padding: "2px 5px", borderRadius: "4px" }}>
          {t.shortCode} — {t.name}
        </span>
      ))}
    </div>
  );

  return (
    <div className={isLast ? "" : "print-section"}
      style={{ fontFamily: "Arial, sans-serif", fontSize: "9px" }}>

      {/* Header */}
      <div style={{ borderRadius: "6px 6px 0 0", overflow: "hidden" }}>
        <div style={{ background: `linear-gradient(135deg,${M} 0%,#4A0D0D 100%)`,
          padding: "8px 12px", textAlign: "center", color: "white" }}>
          <div style={{ fontSize: "8px", fontWeight: 900, textTransform: "uppercase",
            letterSpacing: "0.1em", opacity: 0.6 }}>
            Amity University — Dept. of CSE
          </div>
          <div style={{ fontSize: "14px", fontWeight: 900, marginTop: "2px" }}>
            {cls.name}
          </div>
          <div style={{ fontSize: "8px", opacity: 0.7, marginTop: "2px" }}>
            Even Semester 2024–25 · Weekly Timetable
            {cls.section ? ` · Section ${cls.section}` : ""}
          </div>
        </div>
        <div style={{ height: "4px",
          background: `linear-gradient(90deg,${GOLD} 0%,${GOLD2} 50%,${GOLD} 100%)` }} />
      </div>

      {/* Timetable table */}
      <table style={{ width: "100%", borderCollapse: "collapse",
        tableLayout: "fixed", fontSize: "9px" }}>
        <thead>
          <tr>
            <th style={{ background: M, color: "white", padding: "4px 5px",
              textAlign: "center", border: "1px solid #999",
              fontWeight: 900, fontSize: "8px", width: "46px" }}>
              Day
            </th>
            {slots.map((slot, i) => (
              <th key={slot.id} style={{ background: M, color: "white",
                padding: "3px 2px", textAlign: "center",
                border: "1px solid #999", fontWeight: 900, fontSize: "7.5px" }}>
                <div>S{i + 1}</div>
                <div style={{ fontWeight: 400, opacity: 0.85, fontSize: "6.5px" }}>
                  {slot.label}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {workingDays.map((day, di) => (
            <tr key={day}>
              <td style={{
                background: di % 2 === 0 ? `${M}18` : `${M}08`,
                color: M, fontWeight: 900, padding: "3px 5px",
                textAlign: "center", border: "1px solid #ccc",
                fontSize: "8.5px", whiteSpace: "nowrap" }}>
                {DAY_LABELS[day] ?? day}
              </td>
              {slots.map((slot) => renderCell(day, slot))}
            </tr>
          ))}
        </tbody>
      </table>

      <Legend />
    </div>
  );
}
