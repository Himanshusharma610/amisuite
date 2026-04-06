import { useState } from "react";
import { M, GOLD } from "../../constants/theme";
import { Icon } from "../ui/Icon";

function Sel({ value, onChange, options, placeholder }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white focus:outline-none">
      {placeholder && <option value="">{placeholder}</option>}
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

export function Step3({ workloads, setWorkloads, teachers, subjects, classes, rooms }) {
  const [filterClass, setFilterClass] = useState("all");

  const addRow = () => setWorkloads((w) => [
    ...w,
    { id: Date.now(), teacherIds: [], subjectId: "", classId: "", batchId: "", roomId: "", hoursPerWeek: 3, isJoint: false, jointWithClassId: "" },
  ]);
  const del = (id) => setWorkloads((w) => w.filter((r) => r.id !== id));
  const upd = (id, f, v) => setWorkloads((w) => w.map((r) => r.id === id ? { ...r, [f]: v } : r));
  const toggleTeacher = (wid, tid) => setWorkloads((w) => w.map((r) => {
    if (r.id !== wid) return r;
    const ids = (r.teacherIds || []).map(String);
    const already = ids.includes(String(tid));
    return { ...r, teacherIds: already ? ids.filter((x) => x !== String(tid)) : [...ids, String(tid)] };
  }));

  const filtered = filterClass === "all" ? workloads : workloads.filter((w) => String(w.classId) === filterClass);

  // Faculty load
  const load = {};
  teachers.forEach((t) => { load[String(t.id)] = 0; });
  workloads.forEach((w) => (w.teacherIds || []).forEach((tid) => { if (load[String(tid)] !== undefined) load[String(tid)] += Number(w.hoursPerWeek) || 0; }));

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-black mb-1" style={{ color: M }}>Step 3 — Workload</h2>
        <p className="text-sm text-slate-400">Assign subjects to teachers for each section.</p>
      </div>

      {/* Faculty load chips */}
      {teachers.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-black uppercase tracking-wide text-slate-400 mb-3">Faculty Load Summary</p>
          <div className="flex flex-wrap gap-2">
            {teachers.map((t) => {
              const hrs = load[String(t.id)] || 0;
              const over = hrs > t.maxWeeklyHours;
              return (
                <div key={t.id} className="flex items-center gap-2 rounded-xl border px-3 py-2"
                  style={{ borderColor: over ? "#FCA5A5" : "#E2E8F0", background: over ? "#FEF2F2" : "#FAFAFA" }}>
                  <span className="font-black text-xs" style={{ color: M }}>{t.shortCode}</span>
                  <span className="text-xs text-slate-500">{t.name}</span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-lg"
                    style={{ background: over ? "#FCA5A5" : `${M}15`, color: over ? "#991B1B" : M }}>
                    {hrs}/{t.maxWeeklyHours}h
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Filter + Add */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-slate-600">Filter:</span>
          <select value={filterClass} onChange={(e) => setFilterClass(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm bg-white focus:outline-none">
            <option value="all">All Sections ({workloads.length})</option>
            {classes.map((c) => <option key={c.id} value={String(c.id)}>Sec {c.section || c.name}</option>)}
          </select>
        </div>
        <button onClick={addRow}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold text-white"
          style={{ background: M }}>
          <Icon.Plus className="h-4 w-4" /> Add Assignment
        </button>
      </div>

      {/* Assignment cards */}
      {filtered.length === 0 ? (
        <div className="py-12 text-center rounded-2xl border-2 border-dashed border-slate-200 text-slate-400">
          <div className="text-3xl mb-2">🔗</div>
          <p className="text-sm">No assignments yet — click <b>Add Assignment</b></p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((row) => {
            const cls      = classes.find((c) => String(c.id) === String(row.classId));
            const batches  = cls?.batches || [];
            const otherCls = classes.filter((c) => String(c.id) !== String(row.classId));
            return (
              <div key={row.id} className="rounded-2xl border bg-white overflow-hidden"
                style={{ borderColor: row.isJoint ? GOLD : "#E2E8F0", borderWidth: row.isJoint ? "2px" : "1px" }}>

                {/* Row 1: Core selects */}
                <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-5 border-b border-slate-100">
                  <div className="col-span-2 sm:col-span-1">
                    <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Section</label>
                    <Sel value={row.classId} onChange={(v) => upd(row.id, "classId", v)}
                      placeholder="Select…"
                      options={classes.map((c) => ({ value: String(c.id), label: `Sec ${c.section || c.name}` }))} />
                  </div>
                  <div className="col-span-2">
                    <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Subject</label>
                    <Sel value={row.subjectId} onChange={(v) => upd(row.id, "subjectId", v)}
                      placeholder="Select subject…"
                      options={subjects.map((s) => ({ value: String(s.id), label: `${s.code} – ${s.name}` }))} />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Room</label>
                    <Sel value={row.roomId} onChange={(v) => upd(row.id, "roomId", v)}
                      placeholder="Any"
                      options={rooms.map((r) => ({ value: String(r.id), label: r.roomNo }))} />
                  </div>
                  <div className="flex items-end gap-2">
                    <div className="w-20">
                      <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Hrs/Wk</label>
                      <input type="number" value={row.hoursPerWeek} onChange={(e) => upd(row.id, "hoursPerWeek", Number(e.target.value))}
                        className="w-full rounded-lg border border-slate-200 px-2 py-2 text-sm text-center focus:outline-none" />
                    </div>
                    <button onClick={() => del(row.id)} className="text-red-400 hover:bg-red-50 p-2 rounded-lg mb-0.5">
                      <Icon.Trash className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Row 2: Batch + Faculty */}
                <div className="px-4 py-3 border-b border-slate-100 flex flex-wrap gap-4 items-start">
                  {batches.length > 0 && (
                    <div className="w-36">
                      <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Batch</label>
                      <Sel value={row.batchId} onChange={(v) => upd(row.id, "batchId", v)}
                        placeholder="All batches"
                        options={batches.map((b) => ({ value: String(b.id), label: b.label }))} />
                    </div>
                  )}
                  <div className="flex-1">
                    <label className="text-[10px] font-black uppercase text-slate-400 mb-2 block">Assign Faculty</label>
                    <div className="flex flex-wrap gap-2">
                      {teachers.map((t) => {
                        const sel = (row.teacherIds || []).map(String).includes(String(t.id));
                        return (
                          <button key={t.id} onClick={() => toggleTeacher(row.id, t.id)}
                            className="px-3 py-1.5 rounded-xl text-xs font-bold border transition-all"
                            style={{ background: sel ? M : "white", color: sel ? "white" : "#475569", borderColor: sel ? M : "#E2E8F0" }}>
                            {t.shortCode} · {t.name}
                          </button>
                        );
                      })}
                      {teachers.length === 0 && <span className="text-xs text-slate-400 italic">Add teachers in Step 2 first</span>}
                    </div>
                    {(row.teacherIds || []).length === 0 && <p className="text-[10px] text-amber-500 mt-1">⚠ No faculty assigned</p>}
                  </div>
                </div>

                {/* Row 3: Joint toggle */}
                <div className="px-4 py-3 flex flex-wrap items-center gap-4"
                  style={{ background: row.isJoint ? "#FFFBEB" : "#FAFAFA" }}>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <div onClick={() => upd(row.id, "isJoint", !row.isJoint)}
                      className="relative h-5 w-9 rounded-full transition-colors cursor-pointer"
                      style={{ background: row.isJoint ? GOLD : "#E2E8F0" }}>
                      <span className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${row.isJoint ? "translate-x-4" : ""}`} />
                    </div>
                    <span className="text-xs font-semibold text-slate-600">Joint Class</span>
                  </label>
                  {row.isJoint && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-500">with:</span>
                      <div className="w-44">
                        <Sel value={row.jointWithClassId} onChange={(v) => upd(row.id, "jointWithClassId", v)}
                          placeholder="Select section"
                          options={otherCls.map((c) => ({ value: String(c.id), label: `Sec ${c.section || c.name}` }))} />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
