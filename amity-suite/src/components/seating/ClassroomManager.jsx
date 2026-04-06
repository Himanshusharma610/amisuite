import { useState } from "react";
import { Btn, Inp } from "../ui/Primitives";
import { Icon } from "../ui/Icon";
import { M, GOLD } from "../../constants/theme";

export function ClassroomManager({ classrooms, setClassrooms }) {
  const [showForm, setShowForm] = useState(false);
  const [editing,  setEditing]  = useState(null);
  const [errors,   setErrors]   = useState({});
  const [form, setForm] = useState({ name:"", benches:"30", benchCapacity:"2", capacity:"60" });

  const reset = () => { setForm({ name:"", benches:"30", benchCapacity:"2", capacity:"60" }); setEditing(null); setShowForm(false); setErrors({}); };

  // Auto-compute capacity from benches × benchCapacity
  const updateBenches = (v) => {
    const b = Number(v) || 0;
    const bc = Number(form.benchCapacity) || 2;
    setForm((f) => ({ ...f, benches: v, capacity: String(b * bc) }));
  };
  const updateBenchCap = (v) => {
    const bc = Number(v) || 0;
    const b  = Number(form.benches) || 0;
    setForm((f) => ({ ...f, benchCapacity: v, capacity: String(b * bc) }));
  };

  const validate = (f) => {
    const e = {};
    if (!f.name.trim()) e.name = "Room name required";
    if (Number(f.benches) <= 0) e.benches = "Must be > 0";
    if (Number(f.benchCapacity) <= 0) e.benchCapacity = "Must be > 0";
    if (Number(f.capacity) <= 0) e.capacity = "Must be > 0";
    if (f.name.trim() && classrooms.some((c) =>
      c.name.trim().toLowerCase() === f.name.trim().toLowerCase() && c.id !== editing
    )) e.name = "Room name already exists";
    return e;
  };

  const save = () => {
    const e = validate(form);
    if (Object.keys(e).length) { setErrors(e); return; }
    const data = { ...form, benches: Number(form.benches), benchCapacity: Number(form.benchCapacity), capacity: Number(form.capacity) };
    if (editing !== null) setClassrooms((c) => c.map((x) => x.id === editing ? { ...data, id: editing } : x));
    else setClassrooms((c) => [...c, { ...data, id: Date.now() }]);
    reset();
  };

  const edit = (c) => { setForm({ name:c.name, benches:String(c.benches), benchCapacity:String(c.benchCapacity), capacity:String(c.capacity) }); setEditing(c.id); setShowForm(true); setErrors({}); };
  const del  = (id) => setClassrooms((c) => c.filter((x) => x.id !== id));

  const ErrMsg = ({ field }) => errors[field] ? <p className="text-red-500 text-[10px] mt-0.5">{errors[field]}</p> : null;

  const totalCapacity = classrooms.reduce((a, c) => a + Number(c.capacity), 0);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-lg font-black" style={{color:M}}>🏫 Classroom Management</h2>
          <p className="text-xs text-slate-400 mt-0.5">{classrooms.length} rooms · Total capacity: {totalCapacity} students</p>
        </div>
        <Btn onClick={() => { reset(); setShowForm(true); }}><Icon.Plus className="h-4 w-4"/> Add Classroom</Btn>
      </div>

      {/* Form */}
      {showForm && (
        <div className="rounded-2xl border-2 p-5 space-y-4" style={{borderColor:GOLD,background:"#FFFDF5"}}>
          <h3 className="font-black text-sm" style={{color:M}}>{editing ? "✏️ Edit Classroom" : "➕ New Classroom"}</h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="col-span-2 sm:col-span-1">
              <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Room Name *</label>
              <Inp value={form.name} onChange={(v)=>setForm((f)=>({...f,name:v}))} placeholder="Room A-101"/>
              <ErrMsg field="name"/>
            </div>
            <div>
              <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Total Benches *</label>
              <Inp type="number" value={form.benches} onChange={updateBenches} placeholder="30"/>
              <ErrMsg field="benches"/>
            </div>
            <div>
              <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Bench Capacity *</label>
              <Inp type="number" value={form.benchCapacity} onChange={updateBenchCap} placeholder="2"/>
              <ErrMsg field="benchCapacity"/>
            </div>
            <div>
              <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Room Capacity (auto)</label>
              <div className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-black bg-slate-50" style={{color:M}}>
                {form.capacity || 0} students
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Btn onClick={save}><Icon.Check className="h-4 w-4"/> {editing?"Update":"Add Room"}</Btn>
            <Btn variant="secondary" onClick={reset}>Cancel</Btn>
          </div>
        </div>
      )}

      {/* Cards */}
      {classrooms.length === 0 ? (
        <div className="py-14 text-center rounded-2xl border-2 border-dashed border-slate-200 text-slate-400">
          <Icon.Home className="h-10 w-10 mx-auto mb-2 opacity-30"/>
          <p className="font-semibold">No classrooms yet. Click Add Classroom.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {classrooms.map((c) => {
            const util = 0; // runtime utilisation shown in seating result
            return (
              <div key={c.id} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-black text-base" style={{color:M}}>{c.name}</p>
                    <p className="text-xs text-slate-400 mt-0.5">Capacity: {c.capacity} students</p>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={()=>edit(c)} className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-500"><Icon.Edit className="h-3.5 w-3.5"/></button>
                    <button onClick={()=>del(c.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-400"><Icon.Trash className="h-3.5 w-3.5"/></button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {[["🪑 Benches",c.benches],["👥 Per Bench",c.benchCapacity],["📦 Capacity",c.capacity]].map(([label,val])=>(
                    <div key={label} className="rounded-lg p-2 text-center" style={{background:`${M}08`}}>
                      <div className="font-black text-sm" style={{color:M}}>{val}</div>
                      <div className="text-slate-400 mt-0.5">{label}</div>
                    </div>
                  ))}
                  <div className="rounded-lg p-2 text-center" style={{background:`${M}08`}}>
                    <div className="font-black text-sm text-green-600">{c.benches * c.benchCapacity}</div>
                    <div className="text-slate-400 mt-0.5">✅ Total seats</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
