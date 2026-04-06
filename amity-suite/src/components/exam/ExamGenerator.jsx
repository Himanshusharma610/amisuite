import { useState } from "react";
import { Btn } from "../ui/Primitives";
import { Icon } from "../ui/Icon";
import { M, GOLD, GOLD2 } from "../../constants/theme";
import { runExamScheduler } from "../../utils/examScheduler";
import { ExamResult } from "./ExamResult";

export function ExamGenerator({ subjects, slots, constraints }) {
  const [result,  setResult]  = useState(null);
  const [log,     setLog]     = useState("");
  const [running, setRunning] = useState(false);
  const [showLog, setShowLog] = useState(false);

  const validate = () => {
    const errs = [];
    if (subjects.length === 0) errs.push("Subjects not added");
    if (slots.length === 0)    errs.push("Exam slots not configured");
    if (!constraints.startDate) errs.push("Start date not set");
    if (!constraints.endDate)   errs.push("End date not set");
    if (constraints.startDate && constraints.endDate && constraints.startDate > constraints.endDate)
      errs.push("Start date must be before end date");
    return errs;
  };

  const generate = () => {
    const errs = validate();
    if (errs.length) { setLog("❌ Errors:\n" + errs.map((e) => `• ${e}`).join("\n")); setResult(null); return; }
    setRunning(true);
    setResult(null);
    setTimeout(() => {
      const cg = constraints.conflictGroups || [];
      const out = runExamScheduler(subjects, slots, constraints, cg);
      setResult(out.scheduled);
      setLog(`🎓 Exam Timetable Generator — Amity University\n\n${out.log}\n\n✅ ${out.scheduled.length}/${subjects.length} subjects scheduled.`);
      setRunning(false);
    }, 800);
  };

  const errs = validate();

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-black" style={{ color: M }}>🚀 Exam Timetable Generator</h2>
        <p className="text-xs text-slate-400 mt-0.5">Review settings then generate clash-free exam schedule</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label:"Subjects",    val: subjects.length,                icon:"📚" },
          { label:"Exam Slots",  val: slots.length,                   icon:"⏰" },
          { label:"Date Range",  val: constraints.startDate ? `${constraints.startDate} → ${constraints.endDate}` : "Not set", icon:"📅" },
          { label:"Min Gap",     val: `${constraints.minGapDays ?? 1} day(s)`, icon:"⚡" },
        ].map(({ label, val, icon }) => (
          <div key={label} className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="text-lg mb-1">{icon}</div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-black">{label}</div>
            <div className="text-sm font-black mt-0.5 truncate" style={{ color: M }}>{val || "—"}</div>
          </div>
        ))}
      </div>

      {/* Errors */}
      {errs.length > 0 && (
        <div className="rounded-xl p-4 bg-red-50 border border-red-200 space-y-1">
          <p className="text-xs font-black text-red-700 uppercase tracking-wide">⚠️ Please fix before generating:</p>
          {errs.map((e) => <p key={e} className="text-xs text-red-600">• {e}</p>)}
        </div>
      )}

      {/* Generate button */}
      <button onClick={generate} disabled={running || errs.length > 0}
        className="w-full py-4 rounded-2xl text-white font-black text-base flex items-center justify-center gap-3 transition-all disabled:opacity-50"
        style={{ background: `linear-gradient(135deg,${M},#9B2335)`, boxShadow:`0 4px 20px ${M}40` }}>
        {running
          ? <><Icon.Loader className="h-5 w-5 animate-spin" /> Generating Exam Timetable…</>
          : <><Icon.Zap className="h-5 w-5" /> Generate Exam Timetable</>
        }
      </button>

      {/* Log */}
      {log && (
        <div className="rounded-xl border border-slate-200 overflow-hidden">
          <button onClick={() => setShowLog((v) => !v)}
            className="w-full flex items-center justify-between px-4 py-2.5 text-xs font-black uppercase tracking-wider bg-slate-50"
            style={{ color: M }}>
            📋 Scheduler Log
            <Icon.ChevDown className={`h-4 w-4 transition-transform ${showLog ? "rotate-180" : ""}`} />
          </button>
          {showLog && (
            <pre className="px-4 py-3 text-[11px] font-mono text-slate-600 bg-white max-h-48 overflow-y-auto whitespace-pre-wrap">
              {log}
            </pre>
          )}
        </div>
      )}

      {/* Result */}
      {result && <ExamResult scheduled={result} subjects={subjects} slots={slots} constraints={constraints} />}
    </div>
  );
}
