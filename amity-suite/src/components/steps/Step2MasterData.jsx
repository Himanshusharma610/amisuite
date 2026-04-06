import { useState } from "react";
import { Icon } from "../ui/Icon";
import { M, GOLD } from "../../constants/theme";

const SUBJECT_TYPES = ["THEORY","PRACTICAL","TUTORIAL"];
const ROOM_TYPES    = ["CLASSROOM","COMPUTER_LAB","SEMINAR_HALL"];
const DAYS          = ["MON","TUE","WED","THU","FRI","SAT"];

// ── Tiny reusable field ──────────────────────────────────────
function Field({ label, children }) {
  return (
    <div>
      <label className="block text-[11px] font-black uppercase tracking-wide text-slate-400 mb-1">{label}</label>
      {children}
    </div>
  );
}
function TInput({ value, onChange, placeholder, type = "text", className = "" }) {
  return (
    <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
      className={`w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:border-transparent ${className}`}
      style={{ "--tw-ring-color": M + "80" }} />
  );
}
function TSelect({ value, onChange, options }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white focus:outline-none">
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}
function AddBtn({ onClick, label }) {
  return (
    <button onClick={onClick}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-white"
      style={{ background: M }}>
      <Icon.Plus className="h-3.5 w-3.5" />{label}
    </button>
  );
}
function DelBtn({ onClick }) {
  return (
    <button onClick={onClick} className="p-1.5 rounded-lg text-red-400 hover:bg-red-50">
      <Icon.Trash className="h-4 w-4" />
    </button>
  );
}

// ── Main component ───────────────────────────────────────────
export function Step2({ data, setData }) {
  const [tab, setTab] = useState("rooms");

  // Rooms
  const addRoom = () => setData((d) => ({ ...d, rooms: [...d.rooms, { id: Date.now(), roomNo: "", type: "CLASSROOM", capacity: 60 }] }));
  const delRoom = (id) => setData((d) => ({ ...d, rooms: d.rooms.filter((r) => r.id !== id) }));
  const updRoom = (id, f, v) => setData((d) => ({ ...d, rooms: d.rooms.map((r) => r.id === id ? { ...r, [f]: v } : r) }));

  // Subjects
  const addSubject = () => setData((d) => ({ ...d, subjects: [...d.subjects, { id: Date.now(), code: "", name: "", type: "THEORY", weeklyHours: 3 }] }));
  const delSubject = (id) => setData((d) => ({ ...d, subjects: d.subjects.filter((s) => s.id !== id) }));
  const updSubject = (id, f, v) => setData((d) => ({ ...d, subjects: d.subjects.map((s) => s.id === id ? { ...s, [f]: v } : s) }));

  // Teachers
  const addTeacher = () => setData((d) => ({
    ...d, teachers: [...d.teachers, { id: Date.now(), name: "", shortCode: "", maxWeeklyHours: 18,
      subjectIds: [], availability: { MON:[0,1,2,5,6,7], TUE:[0,1,2,5,6,7], WED:[0,1,2,5,6,7], THU:[0,1,2,5,6,7], FRI:[0,1,2,5,6,7] } }]
  }));
  const delTeacher = (id) => setData((d) => ({ ...d, teachers: d.teachers.filter((t) => t.id !== id) }));
  const updTeacher = (id, f, v) => setData((d) => ({ ...d, teachers: d.teachers.map((t) => t.id === id ? { ...t, [f]: v } : t) }));
  const toggleTeacherDay = (tid, day) => setData((d) => ({
    ...d, teachers: d.teachers.map((t) => {
      if (t.id !== tid) return t;
      const av = { ...(t.availability || {}) };
      if (av[day]) { const { [day]: _, ...rest } = av; return { ...t, availability: rest }; }
      return { ...t, availability: { ...av, [day]: [0,1,2,5,6,7] } };
    })
  }));
  const toggleTeacherSubject = (tid, sid) => setData((d) => ({
    ...d, teachers: d.teachers.map((t) => {
      if (t.id !== tid) return t;
      const ids = t.subjectIds || [];
      return { ...t, subjectIds: ids.includes(sid) ? ids.filter((x) => x !== sid) : [...ids, sid] };
    })
  }));

  // Sections
  const addClass = () => setData((d) => ({ ...d, classes: [...d.classes, { id: Date.now(), name: "", section: "", semester: 1, strength: 60, batches: [] }] }));
  const delClass = (id) => setData((d) => ({ ...d, classes: d.classes.filter((c) => c.id !== id) }));
  const updClass = (id, f, v) => setData((d) => ({ ...d, classes: d.classes.map((c) => c.id === id ? { ...c, [f]: v } : c) }));
  const addBatch = (cid) => setData((d) => ({ ...d, classes: d.classes.map((c) => c.id === cid ? { ...c, batches: [...c.batches, { id: Date.now(), label: "G1", strength: 30 }] } : c) }));
  const delBatch = (cid, bid) => setData((d) => ({ ...d, classes: d.classes.map((c) => c.id === cid ? { ...c, batches: c.batches.filter((b) => b.id !== bid) } : c) }));
  const updBatch = (cid, bid, f, v) => setData((d) => ({ ...d, classes: d.classes.map((c) => c.id === cid ? { ...c, batches: c.batches.map((b) => b.id === bid ? { ...b, [f]: v } : b) } : c) }));

  const TABS = [
    { key:"rooms",    label:"Rooms",    emoji:"🏢", count: data.rooms.length },
    { key:"subjects", label:"Subjects", emoji:"📚", count: data.subjects.length },
    { key:"teachers", label:"Teachers", emoji:"👨‍🏫", count: data.teachers.length },
    { key:"sections", label:"Sections", emoji:"🏫", count: data.classes.length },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-black mb-1" style={{ color: M }}>Step 2 — Master Data</h2>
        <p className="text-sm text-slate-400">Add rooms, subjects, teachers and sections.</p>
      </div>

      {/* Tab bar */}
      <div className="flex gap-1 p-1 rounded-2xl border border-slate-200 bg-slate-50">
        {TABS.map(({ key, label, emoji, count }) => (
          <button key={key} onClick={() => setTab(key)}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-sm font-bold transition-all"
            style={{ background: tab === key ? M : "transparent", color: tab === key ? "white" : "#64748B" }}>
            <span>{emoji}</span>
            <span>{label}</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-full"
              style={{ background: tab === key ? "rgba(255,255,255,0.2)" : "#E2E8F0", color: tab === key ? "white" : "#64748B" }}>
              {count}
            </span>
          </button>
        ))}
      </div>

      {/* ── ROOMS ── */}
      {tab === "rooms" && (
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <p className="text-sm text-slate-500">Classrooms and labs available for scheduling</p>
            <AddBtn onClick={addRoom} label="Add Room" />
          </div>
          {data.rooms.length === 0 && <Empty icon="🏢" text="No rooms yet" />}
          <div className="space-y-2">
            {data.rooms.map((r) => (
              <div key={r.id} className="flex items-end gap-3 p-4 rounded-2xl border border-slate-200 bg-white flex-wrap">
                <div className="flex-1 min-w-28">
                  <Field label="Room No">
                    <TInput value={r.roomNo} onChange={(v) => updRoom(r.id, "roomNo", v)} placeholder="A-101" />
                  </Field>
                </div>
                <div className="w-40">
                  <Field label="Type">
                    <TSelect value={r.type} onChange={(v) => updRoom(r.id, "type", v)}
                      options={ROOM_TYPES.map((t) => ({ value: t, label: t.replace(/_/g," ") }))} />
                  </Field>
                </div>
                <div className="w-28">
                  <Field label="Capacity">
                    <TInput type="number" value={r.capacity} onChange={(v) => updRoom(r.id, "capacity", Number(v))} placeholder="60" />
                  </Field>
                </div>
                <DelBtn onClick={() => delRoom(r.id)} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── SUBJECTS ── */}
      {tab === "subjects" && (
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <p className="text-sm text-slate-500">Subjects to be scheduled in the timetable</p>
            <AddBtn onClick={addSubject} label="Add Subject" />
          </div>
          {data.subjects.length === 0 && <Empty icon="📚" text="No subjects yet" />}
          <div className="space-y-2">
            {data.subjects.map((s) => (
              <div key={s.id} className="flex items-end gap-3 p-4 rounded-2xl border border-slate-200 bg-white flex-wrap">
                <div className="w-28">
                  <Field label="Code">
                    <TInput value={s.code} onChange={(v) => updSubject(s.id, "code", v)} placeholder="CSE301" />
                  </Field>
                </div>
                <div className="flex-1 min-w-40">
                  <Field label="Subject Name">
                    <TInput value={s.name} onChange={(v) => updSubject(s.id, "name", v)} placeholder="Data Structures" />
                  </Field>
                </div>
                <div className="w-36">
                  <Field label="Type">
                    <TSelect value={s.type} onChange={(v) => updSubject(s.id, "type", v)}
                      options={SUBJECT_TYPES.map((t) => ({ value: t, label: t }))} />
                  </Field>
                </div>
                <div className="w-20">
                  <Field label="Hrs/Week">
                    <TInput type="number" value={s.weeklyHours} onChange={(v) => updSubject(s.id, "weeklyHours", Number(v))} placeholder="3" />
                  </Field>
                </div>
                <DelBtn onClick={() => delSubject(s.id)} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── TEACHERS ── */}
      {tab === "teachers" && (
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <p className="text-sm text-slate-500">Faculty members with availability & subjects</p>
            <AddBtn onClick={addTeacher} label="Add Teacher" />
          </div>
          {data.teachers.length === 0 && <Empty icon="👨‍🏫" text="No teachers yet" />}
          <div className="space-y-3">
            {data.teachers.map((t) => {
              const availDays = DAYS.filter((d) => t.availability?.[d]?.length > 0);
              return (
                <div key={t.id} className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
                  {/* Basic info row */}
                  <div className="flex items-end gap-3 p-4 flex-wrap border-b border-slate-100">
                    <div className="flex-1 min-w-40">
                      <Field label="Full Name">
                        <TInput value={t.name} onChange={(v) => updTeacher(t.id, "name", v)} placeholder="Dr. Anand Kumar" />
                      </Field>
                    </div>
                    <div className="w-24">
                      <Field label="Code">
                        <TInput value={t.shortCode} onChange={(v) => updTeacher(t.id, "shortCode", v)} placeholder="AK" />
                      </Field>
                    </div>
                    <div className="w-28">
                      <Field label="Max Hrs/Week">
                        <TInput type="number" value={t.maxWeeklyHours} onChange={(v) => updTeacher(t.id, "maxWeeklyHours", Number(v))} placeholder="18" />
                      </Field>
                    </div>
                    <DelBtn onClick={() => delTeacher(t.id)} />
                  </div>

                  {/* Available Days */}
                  <div className="px-4 py-3 border-b border-slate-100">
                    <p className="text-[11px] font-black uppercase tracking-wide text-slate-400 mb-2">Available Days</p>
                    <div className="flex gap-2 flex-wrap">
                      {DAYS.map((day) => {
                        const on = !!t.availability?.[day]?.length;
                        return (
                          <button key={day} onClick={() => toggleTeacherDay(t.id, day)}
                            className="px-3 py-1.5 rounded-lg text-xs font-bold border transition-all"
                            style={{ background: on ? M : "white", color: on ? "white" : "#64748B", borderColor: on ? M : "#E2E8F0" }}>
                            {day}
                          </button>
                        );
                      })}
                      <span className="text-xs text-slate-400 self-center">{availDays.length}/6 days</span>
                    </div>
                  </div>

                  {/* Subjects */}
                  {data.subjects.length > 0 && (
                    <div className="px-4 py-3">
                      <p className="text-[11px] font-black uppercase tracking-wide text-slate-400 mb-2">Can Teach</p>
                      <div className="flex gap-2 flex-wrap">
                        {data.subjects.map((s) => {
                          const on = (t.subjectIds || []).includes(s.id);
                          return (
                            <button key={s.id} onClick={() => toggleTeacherSubject(t.id, s.id)}
                              className="px-2.5 py-1 rounded-lg text-xs font-bold border transition-all"
                              style={{ background: on ? "#DBEAFE" : "white", color: on ? "#1E40AF" : "#94A3B8", borderColor: on ? "#93C5FD" : "#E2E8F0" }}>
                              {s.code}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── SECTIONS ── */}
      {tab === "sections" && (
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <p className="text-sm text-slate-500">Classes and sections to generate timetables for</p>
            <AddBtn onClick={addClass} label="Add Section" />
          </div>
          {data.classes.length === 0 && <Empty icon="🏫" text="No sections yet" />}
          <div className="space-y-3">
            {data.classes.map((c) => (
              <div key={c.id} className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
                <div className="flex items-end gap-3 p-4 flex-wrap border-b border-slate-100">
                  <div className="flex-1 min-w-44">
                    <Field label="Class Name">
                      <TInput value={c.name} onChange={(v) => updClass(c.id, "name", v)} placeholder="B.Tech CSE Sem 5 Sec A" />
                    </Field>
                  </div>
                  <div className="w-20">
                    <Field label="Section">
                      <TInput value={c.section} onChange={(v) => updClass(c.id, "section", v)} placeholder="A" />
                    </Field>
                  </div>
                  <div className="w-20">
                    <Field label="Semester">
                      <TInput type="number" value={c.semester} onChange={(v) => updClass(c.id, "semester", Number(v))} placeholder="5" />
                    </Field>
                  </div>
                  <div className="w-24">
                    <Field label="Strength">
                      <TInput type="number" value={c.strength} onChange={(v) => updClass(c.id, "strength", Number(v))} placeholder="60" />
                    </Field>
                  </div>
                  <DelBtn onClick={() => delClass(c.id)} />
                </div>
                {/* Batches */}
                <div className="px-4 py-3">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-[11px] font-black uppercase tracking-wide text-slate-400">Lab Batches (optional)</p>
                    <button onClick={() => addBatch(c.id)} className="text-xs font-bold text-blue-500 hover:underline">+ Add Batch</button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {c.batches.map((b) => (
                      <div key={b.id} className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5">
                        <input value={b.label} onChange={(e) => updBatch(c.id, b.id, "label", e.target.value)}
                          className="w-14 text-xs bg-transparent border-none outline-none font-bold" placeholder="G1" />
                        <span className="text-slate-300">|</span>
                        <input type="number" value={b.strength} onChange={(e) => updBatch(c.id, b.id, "strength", Number(e.target.value))}
                          className="w-12 text-xs bg-transparent border-none outline-none text-slate-500" placeholder="30" />
                        <button onClick={() => delBatch(c.id, b.id)} className="text-red-300 hover:text-red-500 text-xs">✕</button>
                      </div>
                    ))}
                    {c.batches.length === 0 && <span className="text-xs text-slate-400 italic">No batches</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Empty({ icon, text }) {
  return (
    <div className="py-10 text-center rounded-2xl border-2 border-dashed border-slate-200 text-slate-400">
      <div className="text-3xl mb-2">{icon}</div>
      <p className="text-sm">{text}</p>
    </div>
  );
}
