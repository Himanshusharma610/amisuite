import { useState } from "react";
import { Btn, Inp, Tog } from "../ui/Primitives";
import { Icon } from "../ui/Icon";
import { M, GOLD } from "../../constants/theme";

export function ExamConstraints({ constraints, setConstraints, subjects }) {
  const [holidayInput, setHolidayInput] = useState("");
  const [cgInput, setCgInput]           = useState({ label:"", subjectIds:[] });
  const [conflictGroups, setConflictGroups] = useState(constraints.conflictGroups || []);

  const upd = (key, val) => setConstraints((c) => ({ ...c, [key]: val }));

  const addHoliday = () => {
    if (!holidayInput) return;
    upd("holidays", [...(constraints.holidays || []), holidayInput]);
    setHolidayInput("");
  };
  const delHoliday = (h) => upd("holidays", (constraints.holidays||[]).filter((x) => x !== h));

  const toggleCgSubject = (id) => {
    const ids = cgInput.subjectIds;
    setCgInput((c) => ({ ...c, subjectIds: ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id] }));
  };
  const addGroup = () => {
    if (cgInput.subjectIds.length < 2) return;
    const g = { id: Date.now(), label: cgInput.label || `Group ${conflictGroups.length+1}`, subjectIds: cgInput.subjectIds };
    const updated = [...conflictGroups, g];
    setConflictGroups(updated);
    setConstraints((c) => ({ ...c, conflictGroups: updated }));
    setCgInput({ label:"", subjectIds:[] });
  };
  const delGroup = (id) => {
    const updated = conflictGroups.filter((g) => g.id !== id);
    setConflictGroups(updated);
    setConstraints((c) => ({ ...c, conflictGroups: updated }));
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-black" style={{ color: M }}>⚙️ Constraint Manager</h2>
        <p className="text-xs text-slate-400 mt-0.5">Configure exam scheduling rules and conflicts</p>
      </div>

      {/* Date Range */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <h3 className="text-sm font-black uppercase tracking-wider" style={{ color: M }}>📅 Exam Date Range</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Start Date</label>
            <input type="date" value={constraints.startDate || ""}
              onChange={(e) => upd("startDate", e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2" />
          </div>
          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">End Date</label>
            <input type="date" value={constraints.endDate || ""}
              onChange={(e) => upd("endDate", e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2" />
          </div>
        </div>
      </div>

      {/* Rules */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <h3 className="text-sm font-black uppercase tracking-wider" style={{ color: M }}>📋 Exam Rules</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Min Gap Between Exams (Days)</label>
            <Inp type="number" value={constraints.minGapDays ?? 1}
              onChange={(v) => upd("minGapDays", Number(v))} />
          </div>
        </div>
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3">
            <Tog value={constraints.allowSameDay || false} onChange={(v) => upd("allowSameDay", v)} />
            <div>
              <p className="text-sm font-semibold text-slate-700">Allow Same-Day Exams</p>
              <p className="text-xs text-slate-400">Multiple exams in different slots on same day</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3">
            <Tog value={constraints.allowWeekends || false} onChange={(v) => upd("allowWeekends", v)} />
            <div>
              <p className="text-sm font-semibold text-slate-700">Allow Weekends</p>
              <p className="text-xs text-slate-400">Schedule exams on Saturday / Sunday</p>
            </div>
          </div>
        </div>
      </div>

      {/* Holidays */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
        <h3 className="text-sm font-black uppercase tracking-wider" style={{ color: M }}>🏖️ Holiday List</h3>
        <div className="flex gap-2">
          <input type="date" value={holidayInput} onChange={(e) => setHolidayInput(e.target.value)}
            className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none" />
          <Btn onClick={addHoliday}><Icon.Plus className="h-4 w-4" /> Add</Btn>
        </div>
        {(constraints.holidays||[]).length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {(constraints.holidays||[]).map((h) => (
              <span key={h} className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold"
                style={{ background:`${M}15`, color: M }}>
                📅 {h}
                <button onClick={() => delHoliday(h)} className="hover:opacity-70"><Icon.X className="h-3 w-3" /></button>
              </span>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400 italic">No holidays added</p>
        )}
      </div>

      {/* Conflict Groups */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <h3 className="text-sm font-black uppercase tracking-wider" style={{ color: M }}>⚡ Subject Conflict Groups</h3>
        <p className="text-xs text-slate-500">Subjects in the same group share students — they cannot be scheduled too close together.</p>

        <div className="rounded-xl p-4 space-y-3" style={{ background:"#F8FAFC", border:"1px solid #E2E8F0" }}>
          <Inp value={cgInput.label} onChange={(v) => setCgInput((c) => ({ ...c, label: v }))} placeholder="Group name (optional)" />
          {subjects.length === 0 ? (
            <p className="text-xs text-slate-400 italic">Add subjects in Subject Management first</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {subjects.map((s) => {
                const sel = cgInput.subjectIds.includes(s.id);
                return (
                  <button key={s.id} onClick={() => toggleCgSubject(s.id)}
                    className="rounded-lg px-2.5 py-1.5 text-xs font-bold border transition-all"
                    style={{ background: sel ? M : "white", color: sel ? "white" : "#475569",
                      borderColor: sel ? M : "#E2E8F0" }}>
                    {s.code}
                  </button>
                );
              })}
            </div>
          )}
          <Btn size="sm" onClick={addGroup} disabled={cgInput.subjectIds.length < 2}>
            <Icon.Plus className="h-3.5 w-3.5" /> Add Conflict Group
          </Btn>
        </div>

        {conflictGroups.length > 0 && (
          <div className="space-y-2">
            {conflictGroups.map((g) => (
              <div key={g.id} className="flex items-center gap-3 rounded-xl border border-slate-200 p-3">
                <div className="flex-1">
                  <p className="text-xs font-black" style={{ color: M }}>{g.label}</p>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {g.subjectIds.map((sid) => {
                      const s = subjects.find((x) => x.id === sid);
                      return s ? (
                        <span key={sid} className="text-[10px] font-bold px-2 py-0.5 rounded"
                          style={{ background:`${M}15`, color: M }}>{s.code}</span>
                      ) : null;
                    })}
                  </div>
                </div>
                <button onClick={() => delGroup(g.id)} className="text-red-400 hover:bg-red-50 p-1.5 rounded-lg">
                  <Icon.Trash className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
