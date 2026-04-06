import { useState } from "react";
import { Btn, Inp, Sel } from "../ui/Primitives";
import { Icon } from "../ui/Icon";
import { M, GOLD } from "../../constants/theme";

const EXAM_TYPES = ["THEORY","PRACTICAL"];
const DURATIONS  = ["1 Hour","2 Hours","3 Hours","4 Hours"];

export function ExamSubjects({ subjects, setSubjects }) {
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ code:"", name:"", course:"", branch:"", semester:"", section:"", examType:"THEORY", duration:"3 Hours" });
  const [showForm, setShowForm] = useState(false);

  const reset = () => { setForm({ code:"", name:"", course:"", branch:"", semester:"", section:"", examType:"THEORY", duration:"3 Hours" }); setEditing(null); setShowForm(false); };

  const save = () => {
    if (!form.code || !form.name) return;
    if (editing !== null) {
      setSubjects((s) => s.map((x) => x.id === editing ? { ...form, id: editing } : x));
    } else {
      setSubjects((s) => [...s, { ...form, id: Date.now() }]);
    }
    reset();
  };

  const edit = (s) => { setForm({ code:s.code, name:s.name, course:s.course||"", branch:s.branch||"", semester:s.semester||"", section:s.section||"", examType:s.examType, duration:s.duration }); setEditing(s.id); setShowForm(true); };
  const del  = (id) => setSubjects((s) => s.filter((x) => x.id !== id));

  const TYPE_COLOR = { THEORY: { bg:"#DBEAFE", color:"#1E40AF" }, PRACTICAL: { bg:"#FEF3C7", color:"#92400E" } };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-black" style={{ color: M }}>📚 Subject Management</h2>
          <p className="text-xs text-slate-400 mt-0.5">{subjects.length} subjects configured</p>
        </div>
        <Btn onClick={() => { reset(); setShowForm(true); }}><Icon.Plus className="h-4 w-4" /> Add Subject</Btn>
      </div>

      {/* Form */}
      {showForm && (
        <div className="rounded-2xl border-2 p-5 space-y-4" style={{ borderColor: GOLD, background:"#FFFDF5" }}>
          <h3 className="font-black text-sm" style={{ color: M }}>{editing ? "✏️ Edit Subject" : "➕ New Subject"}</h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[["Subject Code *","code","CSE301"],["Subject Name *","name","Data Structures"],["Course","course","B.Tech"],["Branch","branch","CSE"]].map(([label,key,ph]) => (
              <div key={key}>
                <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">{label}</label>
                <Inp value={form[key]} onChange={(v) => setForm((f) => ({ ...f, [key]: v }))} placeholder={ph} />
              </div>
            ))}
            <div>
              <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Semester</label>
              <Inp type="number" value={form.semester} onChange={(v) => setForm((f) => ({ ...f, semester: v }))} placeholder="5" />
            </div>
            <div>
              <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Section</label>
              <Inp value={form.section} onChange={(v) => setForm((f) => ({ ...f, section: v }))} placeholder="A (optional)" />
            </div>
            <div>
              <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Exam Type</label>
              <Sel value={form.examType} onChange={(v) => setForm((f) => ({ ...f, examType: v }))} options={EXAM_TYPES.map((t) => ({ value:t, label:t }))} />
            </div>
            <div>
              <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Duration</label>
              <Sel value={form.duration} onChange={(v) => setForm((f) => ({ ...f, duration: v }))} options={DURATIONS.map((d) => ({ value:d, label:d }))} />
            </div>
          </div>
          <div className="flex gap-2">
            <Btn onClick={save}><Icon.Check className="h-4 w-4" /> {editing ? "Update" : "Add Subject"}</Btn>
            <Btn variant="secondary" onClick={reset}>Cancel</Btn>
          </div>
        </div>
      )}

      {/* Table */}
      {subjects.length === 0 ? (
        <div className="py-14 text-center rounded-2xl border-2 border-dashed border-slate-200 text-slate-400">
          <Icon.BookOpen className="h-10 w-10 mx-auto mb-2 opacity-30" />
          <p className="font-semibold">No subjects yet. Click <b>Add Subject</b>.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[10px] uppercase tracking-wider text-slate-400 bg-slate-50 border-b border-slate-200">
                {["Code","Name","Course / Branch","Sem","Type","Duration",""].map((h) => (
                  <th key={h} className="px-3 py-2.5 text-left font-black">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {subjects.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className="px-3 py-2 font-black text-xs" style={{ color: M }}>{s.code}</td>
                  <td className="px-3 py-2 font-semibold text-slate-700">{s.name}</td>
                  <td className="px-3 py-2 text-xs text-slate-500">{[s.course, s.branch].filter(Boolean).join(" / ") || "—"}</td>
                  <td className="px-3 py-2 text-xs text-slate-500">{s.semester || "—"}{s.section ? ` (${s.section})` : ""}</td>
                  <td className="px-3 py-2">
                    <span className="text-[10px] font-black px-2 py-1 rounded-lg"
                      style={TYPE_COLOR[s.examType] || TYPE_COLOR.THEORY}>
                      {s.examType}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-xs text-slate-500">{s.duration}</td>
                  <td className="px-3 py-2">
                    <div className="flex gap-1">
                      <button onClick={() => edit(s)} className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-500"><Icon.Edit className="h-3.5 w-3.5"/></button>
                      <button onClick={() => del(s.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-400"><Icon.Trash className="h-3.5 w-3.5"/></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
