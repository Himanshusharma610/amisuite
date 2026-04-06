import { useState } from "react";
import { Btn, Sel } from "../ui/Primitives";
import { Icon } from "../ui/Icon";
import { M, GOLD, GOLD2 } from "../../constants/theme";
import { generateSeatingPlan } from "../../utils/seatingAlgorithm";
import { SeatingResult } from "./SeatingResult";

export function SeatingGenerator({ students, classrooms }) {
  const [selectedSubject, setSelectedSubject] = useState("");
  const [examDate,        setExamDate]        = useState("");
  const [examSlot,        setExamSlot]        = useState("");
  const [result,          setResult]          = useState(null);
  const [log,             setLog]             = useState("");
  const [running,         setRunning]         = useState(false);
  const [showLog,         setShowLog]         = useState(false);
  const [errors,          setErrors]          = useState([]);

  // Build unique subject options from students
  const subjectOptions = [...new Map(
    students.filter((s) => s.subjectCode).map((s) => [s.subjectCode, s])
  ).values()].map((s) => ({ value: s.subjectCode, label: `${s.subjectCode}${s.subjectName ? " – " + s.subjectName : ""}` }));

  const validate = () => {
    const e = [];
    if (!selectedSubject)       e.push("Select a subject");
    if (!examDate)              e.push("Select exam date");
    if (students.length === 0)  e.push("No students added");
    if (classrooms.length === 0) e.push("No classrooms configured");
    return e;
  };

  const generate = () => {
    const ve = validate();
    if (ve.length) { setErrors(ve); return; }
    setErrors([]);
    setRunning(true);
    setResult(null);

    setTimeout(() => {
      const subjStudents = students.filter((s) =>
        s.subjectCode.trim().toUpperCase() === selectedSubject.trim().toUpperCase()
      );
      if (subjStudents.length === 0) {
        setLog(`⚠️ No students found for subject: ${selectedSubject}`);
        setRunning(false);
        return;
      }
      const examInfo = { subjectCode: selectedSubject, examDate, examSlot };
      const plan     = generateSeatingPlan(subjStudents, classrooms, examInfo);
      setResult(plan);
      setLog(plan.log || "");
      setRunning(false);
    }, 600);
  };

  const subjectStudents = selectedSubject
    ? students.filter((s) => s.subjectCode.trim().toUpperCase() === selectedSubject.trim().toUpperCase())
    : [];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-black" style={{color:M}}>🪑 Seating Arrangement Generator</h2>
        <p className="text-xs text-slate-400 mt-0.5">Generate clash-free exam seating with branch & year mixing</p>
      </div>

      {/* Config cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2">
          <label className="text-[10px] font-black uppercase text-slate-400 block">📚 Subject</label>
          {subjectOptions.length === 0 ? (
            <p className="text-xs text-red-400">Add students with subject codes first</p>
          ) : (
            <Sel value={selectedSubject} onChange={setSelectedSubject}
              options={subjectOptions} placeholder="Select subject…"/>
          )}
          {selectedSubject && (
            <p className="text-xs font-bold" style={{color:M}}>{subjectStudents.length} students appearing</p>
          )}
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2">
          <label className="text-[10px] font-black uppercase text-slate-400 block">📅 Exam Date</label>
          <input type="date" value={examDate} onChange={(e)=>setExamDate(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2"/>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2">
          <label className="text-[10px] font-black uppercase text-slate-400 block">⏰ Exam Slot</label>
          <input value={examSlot} onChange={(e)=>setExamSlot(e.target.value)}
            placeholder="e.g. 09:00 – 12:00"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2"/>
        </div>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { icon:"🎓", label:"Total Students",   val: students.length },
          { icon:"🏫", label:"Classrooms",        val: classrooms.length },
          { icon:"📦", label:"Total Capacity",    val: classrooms.reduce((a,c)=>a+Number(c.capacity),0) },
        ].map(({icon,label,val}) => (
          <div key={label} className="rounded-xl border border-slate-200 bg-white p-4 text-center">
            <div className="text-xl mb-1">{icon}</div>
            <div className="text-lg font-black" style={{color:M}}>{val}</div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Errors */}
      {errors.length > 0 && (
        <div className="rounded-xl p-4 bg-red-50 border border-red-200">
          <p className="text-xs font-black text-red-700 uppercase tracking-wide mb-1">⚠️ Fix these issues:</p>
          {errors.map((e) => <p key={e} className="text-xs text-red-600">• {e}</p>)}
        </div>
      )}

      {/* Generate button */}
      <button onClick={generate} disabled={running}
        className="w-full py-4 rounded-2xl text-white font-black text-base flex items-center justify-center gap-3 transition-all disabled:opacity-50"
        style={{background:`linear-gradient(135deg,${M},#9B2335)`,boxShadow:`0 4px 20px ${M}40`}}>
        {running
          ? <><Icon.Loader className="h-5 w-5 animate-spin"/> Generating Seating Plan…</>
          : <><Icon.Users className="h-5 w-5"/> Generate Seating Arrangement</>}
      </button>

      {/* Log */}
      {log && (
        <div className="rounded-xl border border-slate-200 overflow-hidden">
          <button onClick={()=>setShowLog((v)=>!v)}
            className="w-full flex items-center justify-between px-4 py-2.5 text-xs font-black uppercase tracking-wider bg-slate-50"
            style={{color:M}}>
            📋 Algorithm Log
            <Icon.ChevDown className={`h-4 w-4 transition-transform ${showLog?"rotate-180":""}`}/>
          </button>
          {showLog && (
            <pre className="px-4 py-3 text-[11px] font-mono text-slate-600 bg-white max-h-40 overflow-y-auto whitespace-pre-wrap">{log}</pre>
          )}
        </div>
      )}

      {/* Result */}
      {result && <SeatingResult plan={result}/>}
    </div>
  );
}
