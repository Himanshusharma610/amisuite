import { M, GOLD, GOLD2 } from "../../constants/theme";
import { Icon } from "../ui/Icon";

const DAY_NAMES = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const MONTH_NAMES = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
function fmtDate(d) {
  const dt = new Date(d + "T00:00:00");
  return `${DAY_NAMES[dt.getDay()]}, ${dt.getDate()} ${MONTH_NAMES[dt.getMonth()]} ${dt.getFullYear()}`;
}

const TYPE_PAL = {
  THEORY:    { bg:"#DBEAFE", border:"#93C5FD", text:"#1E40AF" },
  PRACTICAL: { bg:"#FEF3C7", border:"#FCD34D", text:"#92400E" },
};

export function ExamResult({ scheduled, subjects, slots, constraints }) {
  // Group by date
  const byDate = {};
  scheduled.forEach((e) => {
    if (!byDate[e.date]) byDate[e.date] = [];
    byDate[e.date].push(e);
  });
  const dates = Object.keys(byDate).sort();

  const exportCSV = () => {
    const rows = [["Date","Day","Slot","Time","Subject Code","Subject Name","Type","Duration"]];
    scheduled.forEach((e) => {
      const dt = new Date(e.date + "T00:00:00");
      rows.push([e.date, DAY_NAMES[dt.getDay()], `Slot ${e.slotIndex+1}`, `${e.slotStart}–${e.slotEnd}`, e.subjectCode, e.subjectName, e.examType, e.duration]);
    });
    const csv = rows.map((r) => r.map((v) => `"${v}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type:"text/csv" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "exam-timetable.csv"; a.click();
  };

  const printTT = () => window.print();

  return (
    <div className="space-y-4">
      {/* Header bar */}
      <div className="rounded-2xl overflow-hidden" style={{ border:`2px solid ${GOLD}` }}>
        <div className="p-4 flex items-center justify-between flex-wrap gap-3"
          style={{ background:`linear-gradient(135deg,${M},#4A0D0D)` }}>
          <div className="text-white">
            <div className="text-[10px] font-black uppercase tracking-widest opacity-60">Amity University</div>
            <div className="text-lg font-black">Examination Timetable</div>
            <div className="text-[11px] opacity-70">
              {constraints.startDate} to {constraints.endDate} · {scheduled.length} Exams
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={exportCSV}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border border-white/30 text-white hover:bg-white/10">
              <Icon.Download className="h-3.5 w-3.5" /> CSV
            </button>
            <button onClick={printTT}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-white hover:bg-white/10"
              style={{ background:`${GOLD}40`, border:`1px solid ${GOLD}` }}>
              <Icon.Print className="h-3.5 w-3.5" /> Print
            </button>
          </div>
        </div>
        <div className="h-1" style={{ background:`linear-gradient(90deg,${GOLD},${GOLD2},${GOLD})` }} />
      </div>

      {/* Calendar-style result */}
      <div className="space-y-3 exam-print-area">
        {dates.map((date) => {
          const exams = byDate[date];
          const dt = new Date(date + "T00:00:00");
          const isWeekend = dt.getDay() === 0 || dt.getDay() === 6;
          return (
            <div key={date} className="rounded-2xl border border-slate-200 overflow-hidden">
              {/* Date header */}
              <div className="flex items-center gap-3 px-4 py-2.5"
                style={{ background: isWeekend ? "#FFF7ED" : `${M}10` }}>
                <div className="w-10 h-10 rounded-xl flex flex-col items-center justify-center flex-shrink-0 text-white font-black"
                  style={{ background: M }}>
                  <span className="text-[10px] leading-none">{MONTH_NAMES[dt.getMonth()]}</span>
                  <span className="text-lg leading-none">{dt.getDate()}</span>
                </div>
                <div>
                  <p className="font-black text-sm" style={{ color: M }}>{fmtDate(date)}</p>
                  <p className="text-[10px] text-slate-400">{exams.length} exam{exams.length>1?"s":""} scheduled</p>
                </div>
              </div>

              {/* Exams */}
              <div className="divide-y divide-slate-100">
                {exams.map((e, i) => {
                  const pal = TYPE_PAL[e.examType] || TYPE_PAL.THEORY;
                  return (
                    <div key={i} className="flex items-center gap-4 px-4 py-3">
                      <div className="text-xs font-black w-24 flex-shrink-0 text-center py-1 rounded-lg"
                        style={{ background:`${M}12`, color: M }}>
                        {e.slotStart}<br />–<br />{e.slotEnd}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-black text-sm" style={{ color: M }}>{e.subjectCode}</span>
                          <span className="text-sm font-semibold text-slate-700">{e.subjectName}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg border"
                            style={{ background: pal.bg, borderColor: pal.border, color: pal.text }}>
                            {e.examType}
                          </span>
                          <span className="text-[10px] text-slate-400">⏱ {e.duration}</span>
                          <span className="text-[10px] text-slate-400">{e.slotLabel}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label:"Theory Exams",    val: scheduled.filter((e) => e.examType==="THEORY").length,    color:"#1E40AF" },
          { label:"Practical Exams", val: scheduled.filter((e) => e.examType==="PRACTICAL").length,  color:"#92400E" },
          { label:"Exam Days",       val: dates.length,                                               color: M },
        ].map(({ label, val, color }) => (
          <div key={label} className="rounded-xl border border-slate-200 bg-white p-4 text-center">
            <div className="text-2xl font-black" style={{ color }}>{val}</div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 mt-1">{label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
