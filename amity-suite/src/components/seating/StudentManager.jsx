import { useState } from "react";
import { Btn, Inp, Sel } from "../ui/Primitives";
import { Icon } from "../ui/Icon";
import { M, GOLD } from "../../constants/theme";

const YEARS    = ["1","2","3","4"];
const BRANCHES = ["CSE","IT","ECE","EEE","ME","CE","BCA","MCA","MBA"];

export function StudentManager({ students, setStudents }) {
  const [showForm, setShowForm] = useState(false);
  const [editing,  setEditing]  = useState(null);
  const [search,   setSearch]   = useState("");
  const [errors,   setErrors]   = useState({});
  const [form, setForm] = useState({ name:"", rollNo:"", branch:"CSE", year:"2", subjectCode:"", subjectName:"" });

  const reset = () => { setForm({ name:"", rollNo:"", branch:"CSE", year:"2", subjectCode:"", subjectName:"" }); setEditing(null); setShowForm(false); setErrors({}); };

  const validate = (f) => {
    const e = {};
    if (!f.name.trim())        e.name       = "Name required";
    if (!f.rollNo.trim())      e.rollNo     = "Roll No required";
    if (!f.subjectCode.trim()) e.subjectCode= "Subject Code required";
    if (f.rollNo.trim() && students.some((s) =>
      s.rollNo.trim().toUpperCase() === f.rollNo.trim().toUpperCase() && s.id !== editing
    )) e.rollNo = "Roll number already exists";
    return e;
  };

  const save = () => {
    const e = validate(form);
    if (Object.keys(e).length) { setErrors(e); return; }
    if (editing !== null) {
      setStudents((s) => s.map((x) => x.id === editing ? { ...form, id: editing } : x));
    } else {
      setStudents((s) => [...s, { ...form, id: Date.now() }]);
    }
    reset();
  };

  const edit = (s) => { setForm({ name:s.name, rollNo:s.rollNo, branch:s.branch, year:s.year, subjectCode:s.subjectCode, subjectName:s.subjectName||"" }); setEditing(s.id); setShowForm(true); setErrors({}); };
  const del  = (id) => setStudents((s) => s.filter((x) => x.id !== id));

  const filtered = search
    ? students.filter((s) => s.name.toLowerCase().includes(search.toLowerCase()) || s.rollNo.toLowerCase().includes(search.toLowerCase()) || s.subjectCode.toLowerCase().includes(search.toLowerCase()))
    : students;

  const ErrMsg = ({ field }) => errors[field] ? <p className="text-red-500 text-[10px] mt-0.5">{errors[field]}</p> : null;

  // CSV bulk import
  const importCSV = (e) => {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const lines = ev.target.result.split("\n").filter(Boolean);
      const rows  = lines.slice(1).map((l) => l.split(",").map((c) => c.trim().replace(/^"|"$/g,"")));
      const imported = rows.filter((r) => r.length >= 5 && r[1]).map((r, i) => ({
        id: Date.now() + i,
        name: r[0]||"", rollNo: r[1]||"", branch: r[2]||"CSE",
        year: r[3]||"2", subjectCode: r[4]||"", subjectName: r[5]||""
      }));
      setStudents((s) => {
        const existingRolls = new Set(s.map((x) => x.rollNo.toUpperCase()));
        return [...s, ...imported.filter((st) => !existingRolls.has(st.rollNo.toUpperCase()))];
      });
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const exportCSV = () => {
    const rows = [["Name","Roll No","Branch","Year","Subject Code","Subject Name"], ...students.map((s) => [s.name,s.rollNo,s.branch,s.year,s.subjectCode,s.subjectName||""])];
    const csv  = rows.map((r) => r.map((v) => `"${v}"`).join(",")).join("\n");
    const a    = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv],{type:"text/csv"})); a.download="students.csv"; a.click();
  };

  const branchSummary = Object.entries(
    students.reduce((acc,s) => { acc[s.branch]=(acc[s.branch]||0)+1; return acc; }, {})
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-lg font-black" style={{ color: M }}>🎓 Student Management</h2>
          <p className="text-xs text-slate-400 mt-0.5">{students.length} students · {[...new Set(students.map((s)=>s.subjectCode))].length} subjects</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <label className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold cursor-pointer hover:bg-slate-50" style={{color:M}}>
            <Icon.Upload className="h-3.5 w-3.5"/> Import CSV
            <input type="file" accept=".csv" onChange={importCSV} className="hidden"/>
          </label>
          <Btn variant="secondary" onClick={exportCSV}><Icon.Download className="h-3.5 w-3.5"/> Export CSV</Btn>
          <Btn onClick={() => { reset(); setShowForm(true); }}><Icon.Plus className="h-4 w-4"/> Add Student</Btn>
        </div>
      </div>

      {/* Branch summary chips */}
      {branchSummary.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {branchSummary.map(([branch, count]) => (
            <span key={branch} className="text-xs font-bold px-2.5 py-1 rounded-lg" style={{background:`${M}12`,color:M}}>
              {branch}: {count}
            </span>
          ))}
        </div>
      )}

      {/* Form */}
      {showForm && (
        <div className="rounded-2xl border-2 p-5 space-y-4" style={{borderColor:GOLD,background:"#FFFDF5"}}>
          <h3 className="font-black text-sm" style={{color:M}}>{editing ? "✏️ Edit Student" : "➕ New Student"}</h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="col-span-2 sm:col-span-1">
              <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Full Name *</label>
              <Inp value={form.name} onChange={(v) => setForm((f)=>({...f,name:v}))} placeholder="Rahul Kumar"/>
              <ErrMsg field="name"/>
            </div>
            <div>
              <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Roll No *</label>
              <Inp value={form.rollNo} onChange={(v) => setForm((f)=>({...f,rollNo:v}))} placeholder="2021CSE001"/>
              <ErrMsg field="rollNo"/>
            </div>
            <div>
              <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Branch</label>
              <Sel value={form.branch} onChange={(v)=>setForm((f)=>({...f,branch:v}))} options={BRANCHES.map((b)=>({value:b,label:b}))}/>
            </div>
            <div>
              <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Year</label>
              <Sel value={form.year} onChange={(v)=>setForm((f)=>({...f,year:v}))} options={YEARS.map((y)=>({value:y,label:`Year ${y}`}))}/>
            </div>
            <div>
              <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Subject Code *</label>
              <Inp value={form.subjectCode} onChange={(v)=>setForm((f)=>({...f,subjectCode:v}))} placeholder="CSE301"/>
              <ErrMsg field="subjectCode"/>
            </div>
            <div>
              <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Subject Name</label>
              <Inp value={form.subjectName} onChange={(v)=>setForm((f)=>({...f,subjectName:v}))} placeholder="Data Structures"/>
            </div>
          </div>
          <div className="flex gap-2">
            <Btn onClick={save}><Icon.Check className="h-4 w-4"/> {editing?"Update":"Add Student"}</Btn>
            <Btn variant="secondary" onClick={reset}>Cancel</Btn>
          </div>
        </div>
      )}

      {/* Search */}
      {students.length > 0 && (
        <div className="relative">
          <input value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="Search by name, roll no or subject..."
            className="w-full rounded-xl border border-slate-200 px-4 py-2 pl-9 text-sm focus:outline-none focus:ring-2"/>
          <Icon.FileText className="h-4 w-4 absolute left-3 top-2.5 text-slate-300"/>
        </div>
      )}

      {/* CSV hint */}
      <div className="rounded-xl p-3 text-xs text-slate-500 bg-slate-50 border border-slate-200">
        <span className="font-bold">CSV Format:</span> Name, Roll No, Branch, Year, Subject Code, Subject Name
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="py-14 text-center rounded-2xl border-2 border-dashed border-slate-200 text-slate-400">
          <Icon.Users className="h-10 w-10 mx-auto mb-2 opacity-30"/>
          <p className="font-semibold">{search ? "No students match your search" : "No students yet. Click Add Student or Import CSV."}</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[10px] uppercase tracking-wider text-slate-400 bg-slate-50 border-b border-slate-200">
                {["Roll No","Name","Branch","Year","Subject Code","Subject",""].map((h)=>(
                  <th key={h} className="px-3 py-2.5 text-left font-black">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className="px-3 py-2 font-black text-xs" style={{color:M}}>{s.rollNo}</td>
                  <td className="px-3 py-2 font-semibold text-slate-700">{s.name}</td>
                  <td className="px-3 py-2 text-xs">
                    <span className="px-2 py-0.5 rounded-lg font-bold" style={{background:`${M}12`,color:M}}>{s.branch}</span>
                  </td>
                  <td className="px-3 py-2 text-xs text-slate-500">Year {s.year}</td>
                  <td className="px-3 py-2 font-black text-xs text-slate-600">{s.subjectCode}</td>
                  <td className="px-3 py-2 text-xs text-slate-500 max-w-[160px] truncate">{s.subjectName||"—"}</td>
                  <td className="px-3 py-2">
                    <div className="flex gap-1">
                      <button onClick={()=>edit(s)} className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-500"><Icon.Edit className="h-3.5 w-3.5"/></button>
                      <button onClick={()=>del(s.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-400"><Icon.Trash className="h-3.5 w-3.5"/></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="px-3 py-2 bg-slate-50 border-t border-slate-100 text-xs text-slate-400">
            Showing {filtered.length} of {students.length} students
          </div>
        </div>
      )}
    </div>
  );
}
