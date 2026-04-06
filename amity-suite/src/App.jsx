import { useState, useEffect } from "react";
import { M, GOLD, GOLD2, LIGHT } from "./constants/theme";
import { useTimetableGenerator } from "./hooks/useTimetableGenerator";
import { seedGrid, seedRooms, seedSubjects, seedTeachers, seedClasses, seedWorkloads, seedConstraints } from "./data/seedData";
import { WeeklyGrid } from "./components/timetable/WeeklyGrid";
import { PrintGrid }  from "./components/timetable/PrintGrid";
import { ExamGenerator }   from "./components/exam/ExamGenerator";
import { SeatingGenerator } from "./components/seating/SeatingGenerator";
import { generateSeatingPlan } from "./utils/seatingAlgorithm";
import { runExamScheduler }    from "./utils/examScheduler";

// ─── tiny shared primitives ──────────────────────────────────
const F = ({ label, children, hint }) => (
  <div>
    <label className="block text-xs font-bold text-slate-500 mb-1">{label}</label>
    {children}
    {hint && <p className="text-[10px] text-slate-400 mt-0.5">{hint}</p>}
  </div>
);
const Input = ({ value, onChange, placeholder, type = "text", className = "" }) => (
  <input type={type} value={value ?? ""} placeholder={placeholder}
    onChange={e => onChange(e.target.value)}
    className={`w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-red-800 ${className}`} />
);
const Select = ({ value, onChange, options, placeholder }) => (
  <select value={value ?? ""} onChange={e => onChange(e.target.value)}
    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white focus:outline-none">
    {placeholder && <option value="">{placeholder}</option>}
    {options.map(o => <option key={o.v} value={o.v}>{o.l}</option>)}
  </select>
);
const Chip = ({ on, onClick, children }) => (
  <button onClick={onClick}
    className="px-3 py-1.5 rounded-lg text-xs font-bold border transition-all"
    style={{ background: on ? M : "white", color: on ? "white" : "#64748B", borderColor: on ? M : "#E2E8F0" }}>
    {children}
  </button>
);
const AddBtn = ({ onClick, label = "Add" }) => (
  <button onClick={onClick}
    className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-white"
    style={{ background: M }}>＋ {label}</button>
);
const DelBtn = ({ onClick }) => (
  <button onClick={onClick} className="text-red-300 hover:text-red-500 text-lg leading-none px-1">×</button>
);
const Section = ({ title, children, action }) => (
  <div className="mb-8">
    <div className="flex items-center justify-between mb-4">
      <h2 className="text-base font-black" style={{ color: M }}>{title}</h2>
      {action}
    </div>
    {children}
  </div>
);
const Card = ({ children, className = "" }) => (
  <div className={`bg-white rounded-xl border border-slate-200 p-4 ${className}`}>{children}</div>
);
const EmptyState = ({ msg }) => (
  <div className="py-8 text-center text-slate-400 text-sm border-2 border-dashed border-slate-200 rounded-xl">{msg}</div>
);
const Tag = ({ color = M, children }) => (
  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full text-white" style={{ background: color }}>{children}</span>
);
const GreenBtn = ({ onClick, disabled, children }) => (
  <button onClick={onClick} disabled={disabled}
    className="w-full py-3 rounded-xl text-white font-black text-sm flex items-center justify-center gap-2 disabled:opacity-50 transition-all"
    style={{ background: `linear-gradient(135deg,${M},#9B2335)`, boxShadow: `0 4px 16px ${M}40` }}>
    {children}
  </button>
);
const Toggle = ({ on, onChange, label }) => (
  <label className="flex items-center gap-2 cursor-pointer select-none">
    <div onClick={() => onChange(!on)} className="relative h-5 w-9 rounded-full transition-colors cursor-pointer flex-shrink-0"
      style={{ background: on ? M : "#CBD5E1" }}>
      <span className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${on ? "translate-x-4" : ""}`} />
    </div>
    <span className="text-sm text-slate-600">{label}</span>
  </label>
);

// ─── nav pages ───────────────────────────────────────────────
const PAGES = [
  { id: "wtt",  label: "Weekly Timetable", emoji: "📅" },
  { id: "exam", label: "Exam Timetable",   emoji: "📝" },
  { id: "seat", label: "Seating Plan",     emoji: "🪑" },
];

// ─── SEED STUDENTS / ROOMS for seating ───────────────────────
const SEED_STUDENTS = [
  { id:1,  name:"Aryan Sharma",  rollNo:"2021CSE001", branch:"CSE", year:"3", subjectCode:"CSE301", subjectName:"Data Structures" },
  { id:2,  name:"Priya Singh",   rollNo:"2021IT001",  branch:"IT",  year:"3", subjectCode:"CSE301", subjectName:"Data Structures" },
  { id:3,  name:"Rahul Verma",   rollNo:"2022CSE001", branch:"CSE", year:"2", subjectCode:"CSE301", subjectName:"Data Structures" },
  { id:4,  name:"Sneha Patel",   rollNo:"2022IT001",  branch:"IT",  year:"2", subjectCode:"CSE301", subjectName:"Data Structures" },
  { id:5,  name:"Amit Kumar",    rollNo:"2021CSE002", branch:"CSE", year:"3", subjectCode:"CSE301", subjectName:"Data Structures" },
  { id:6,  name:"Neha Gupta",    rollNo:"2022ECE001", branch:"ECE", year:"2", subjectCode:"CSE301", subjectName:"Data Structures" },
];
const SEED_CLASSROOMS = [
  { id:1, name:"Room A-101", benches:20, benchCapacity:2, capacity:40 },
  { id:2, name:"Room A-102", benches:20, benchCapacity:2, capacity:40 },
];

const DAYS = ["MON","TUE","WED","THU","FRI","SAT"];
const BRANCHES = ["CSE","IT","ECE","EEE","ME","CE","BCA","MCA"];
const YEARS = ["1","2","3","4"];

// ═════════════════════════════════════════════════════════════
export default function App() {
  const [page, setPage] = useState("wtt");

  // ── Weekly TT state ──────────────────────────────────────
  const [grid,       setGrid]       = useState(seedGrid);
  const [masterData, setMasterData] = useState({ rooms:seedRooms, subjects:seedSubjects, teachers:seedTeachers, classes:seedClasses });
  const [workloads,  setWorkloads]  = useState(seedWorkloads);
  const [ttCon,      setTtCon]      = useState(seedConstraints);
  const [activeTab,  setActiveTab]  = useState(null);

  const enriched = workloads.map(w => ({
    ...w, id:String(w.id), classId:String(w.classId), subjectId:String(w.subjectId),
    roomId:w.roomId?String(w.roomId):null, batchId:w.batchId?String(w.batchId):null,
    teacherIds:(w.teacherIds||[]).map(String),
    jointWithClassId:w.jointWithClassId?String(w.jointWithClassId):null,
    _subjectCode:masterData.subjects.find(s=>String(s.id)===String(w.subjectId))?.code,
  }));

  const { isGenerating, allTimetables, schedulerLog, generate, activeTab: _at, setActiveTab: _sat } =

  useEffect(() => {
    if (allTimetables && masterData.classes.length > 0 && !activeTab) {
      setActiveTab(masterData.classes[0].id);
    }
  }, [allTimetables]);
    useTimetableGenerator({ workloads, grid, masterData });

  // ── Exam state ───────────────────────────────────────────
  const [examSubjects, setExamSubjects] = useState([
    { id:1, code:"MAT101", name:"Engineering Mathematics", examType:"THEORY",    duration:"3 Hours" },
    { id:2, code:"CSE201", name:"Data Structures",         examType:"THEORY",    duration:"3 Hours" },
    { id:3, code:"CSE203", name:"DS Lab",                  examType:"PRACTICAL", duration:"2 Hours" },
  ]);
  const [examSlots, setExamSlots] = useState([
    { id:1, label:"Morning",   start:"09:00", end:"12:00" },
    { id:2, label:"Afternoon", start:"14:00", end:"17:00" },
  ]);
  const [examCon, setExamCon] = useState({
    startDate:"2025-05-01", endDate:"2025-05-20",
    minGapDays:1, allowSameDay:false, allowWeekends:false,
    holidays:[], conflictGroups:[],
  });
  const [examResult, setExamResult] = useState(null);
  const [examRunning, setExamRunning] = useState(false);

  // ── Seating state ────────────────────────────────────────
  const [students,   setStudents]   = useState(SEED_STUDENTS);
  const [classrooms, setClassrooms] = useState(SEED_CLASSROOMS);
  const [seatSubject, setSeatSubject] = useState("CSE301");
  const [seatResult,  setSeatResult]  = useState(null);

  return (
    <div className="min-h-screen flex flex-col" style={{ background:"#F8FAFC", fontFamily:"Inter,system-ui,sans-serif" }}>
      {/* ── TOP NAV ── */}
      <header className="bg-white border-b border-slate-200 print:hidden sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 flex items-center gap-6 h-14">
          <div className="flex items-center gap-2 mr-4">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black"
              style={{ background: M, color: GOLD }}>A</div>
            <span className="font-black text-sm hidden sm:block" style={{ color: M }}>Amity Suite</span>
          </div>
          {PAGES.map(p => (
            <button key={p.id} onClick={() => setPage(p.id)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-bold transition-all"
              style={{ background: page===p.id ? M : "transparent", color: page===p.id ? "white" : "#64748B" }}>
              <span>{p.emoji}</span><span className="hidden sm:inline">{p.label}</span>
            </button>
          ))}
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">

        {/* ══════════════════════════════════════════════
            PAGE 1 — WEEKLY TIMETABLE
        ══════════════════════════════════════════════ */}
        {page === "wtt" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* LEFT COLUMN — inputs */}
            <div className="lg:col-span-1 space-y-6">

              {/* ── Working Days ── */}
              <Card>
                <Section title="📅 Working Days">
                  <div className="grid grid-cols-3 gap-2">
                    {DAYS.map(d => (
                      <Chip key={d} on={grid.workingDays.includes(d)}
                        onClick={() => setGrid(g => ({ ...g, workingDays: g.workingDays.includes(d) ? g.workingDays.filter(x=>x!==d) : [...g.workingDays, d] }))}>
                        {d}
                      </Chip>
                    ))}
                  </div>
                </Section>

                {/* ── Time Slots ── */}
                <Section title="⏰ Time Slots"
                  action={<AddBtn onClick={() => setGrid(g => ({ ...g, slots: [...g.slots, { id:Date.now(), slotIndex:g.slots.length, label:"", isBreak:false }] }))} />}>
                  <div className="space-y-2">
                    {grid.slots.map((s, i) => (
                      <div key={s.id} className="flex items-center gap-2 rounded-lg border border-slate-200 p-2"
                        style={{ background: s.isBreak ? "#FFFBEB" : "#FAFAFA" }}>
                        <span className="w-5 h-5 rounded text-[10px] font-black text-white flex items-center justify-center flex-shrink-0"
                          style={{ background: s.isBreak ? GOLD : M }}>{i+1}</span>
                        <input value={s.label} onChange={e => setGrid(g => ({ ...g, slots: g.slots.map(x => x.id===s.id ? {...x,label:e.target.value} : x) }))}
                          placeholder="9:00 – 9:55"
                          className="flex-1 text-xs bg-transparent border-none outline-none" />
                        <label className="flex items-center gap-1 cursor-pointer">
                          <div onClick={() => setGrid(g => ({ ...g, slots: g.slots.map(x => x.id===s.id ? {...x,isBreak:!x.isBreak} : x) }))}
                            className="relative h-4 w-7 rounded-full cursor-pointer"
                            style={{ background: s.isBreak ? GOLD : "#CBD5E1" }}>
                            <span className={`absolute top-0.5 left-0.5 h-3 w-3 rounded-full bg-white shadow transition-transform ${s.isBreak?"translate-x-3":""}`} />
                          </div>
                          <span className="text-[10px] text-slate-400">Brk</span>
                        </label>
                        <DelBtn onClick={() => setGrid(g => ({ ...g, slots: g.slots.filter(x => x.id!==s.id) }))} />
                      </div>
                    ))}
                  </div>
                </Section>
              </Card>

              {/* ── Rooms ── */}
              <Card>
                <Section title="🏢 Rooms"
                  action={<AddBtn onClick={() => setMasterData(d => ({ ...d, rooms:[...d.rooms,{id:Date.now(),roomNo:"",type:"CLASSROOM",capacity:60}] }))} />}>
                  <div className="space-y-2">
                    {masterData.rooms.map(r => (
                      <div key={r.id} className="flex items-center gap-2">
                        <Input value={r.roomNo} onChange={v => setMasterData(d=>({...d,rooms:d.rooms.map(x=>x.id===r.id?{...x,roomNo:v}:x)}))} placeholder="A-101" className="flex-1" />
                        <select value={r.type} onChange={e => setMasterData(d=>({...d,rooms:d.rooms.map(x=>x.id===r.id?{...x,type:e.target.value}:x)}))}
                          className="rounded-lg border border-slate-200 px-2 py-2 text-xs bg-white focus:outline-none w-28">
                          <option value="CLASSROOM">Class</option>
                          <option value="COMPUTER_LAB">Lab</option>
                          <option value="SEMINAR_HALL">Hall</option>
                        </select>
                        <Input type="number" value={r.capacity} onChange={v => setMasterData(d=>({...d,rooms:d.rooms.map(x=>x.id===r.id?{...x,capacity:Number(v)}:x)}))} placeholder="60" className="w-16" />
                        <DelBtn onClick={() => setMasterData(d=>({...d,rooms:d.rooms.filter(x=>x.id!==r.id)}))} />
                      </div>
                    ))}
                  </div>
                </Section>
              </Card>

              {/* ── Subjects ── */}
              <Card>
                <Section title="📚 Subjects"
                  action={<AddBtn onClick={() => setMasterData(d=>({...d,subjects:[...d.subjects,{id:Date.now(),code:"",name:"",type:"THEORY",weeklyHours:3}]}))} />}>
                  <div className="space-y-2">
                    {masterData.subjects.map(s => (
                      <div key={s.id} className="flex items-center gap-2">
                        <Input value={s.code} onChange={v => setMasterData(d=>({...d,subjects:d.subjects.map(x=>x.id===s.id?{...x,code:v}:x)}))} placeholder="CSE301" className="w-20" />
                        <Input value={s.name} onChange={v => setMasterData(d=>({...d,subjects:d.subjects.map(x=>x.id===s.id?{...x,name:v}:x)}))} placeholder="Subject name" className="flex-1" />
                        <select value={s.type} onChange={e => setMasterData(d=>({...d,subjects:d.subjects.map(x=>x.id===s.id?{...x,type:e.target.value}:x)}))}
                          className="rounded-lg border border-slate-200 px-2 py-2 text-xs bg-white focus:outline-none w-24">
                          <option value="THEORY">Theory</option>
                          <option value="PRACTICAL">Practical</option>
                          <option value="TUTORIAL">Tutorial</option>
                        </select>
                        <Input type="number" value={s.weeklyHours} onChange={v => setMasterData(d=>({...d,subjects:d.subjects.map(x=>x.id===s.id?{...x,weeklyHours:Number(v)}:x)}))} placeholder="3" className="w-12" />
                        <DelBtn onClick={() => setMasterData(d=>({...d,subjects:d.subjects.filter(x=>x.id!==s.id)}))} />
                      </div>
                    ))}
                  </div>
                </Section>
              </Card>

              {/* ── Teachers ── */}
              <Card>
                <Section title="👨‍🏫 Teachers"
                  action={<AddBtn onClick={() => setMasterData(d=>({...d,teachers:[...d.teachers,{id:Date.now(),name:"",shortCode:"",maxWeeklyHours:18,subjectIds:[],availability:{MON:[0,1,2,5,6,7],TUE:[0,1,2,5,6,7],WED:[0,1,2,5,6,7],THU:[0,1,2,5,6,7],FRI:[0,1,2,5,6,7]}}]}))} />}>
                  <div className="space-y-4">
                    {masterData.teachers.map(t => (
                      <div key={t.id} className="rounded-xl border border-slate-200 p-3 space-y-3">
                        <div className="flex items-center gap-2">
                          <Input value={t.name} onChange={v => setMasterData(d=>({...d,teachers:d.teachers.map(x=>x.id===t.id?{...x,name:v}:x)}))} placeholder="Dr. Name" className="flex-1" />
                          <Input value={t.shortCode} onChange={v => setMasterData(d=>({...d,teachers:d.teachers.map(x=>x.id===t.id?{...x,shortCode:v}:x)}))} placeholder="AK" className="w-14" />
                          <Input type="number" value={t.maxWeeklyHours} onChange={v => setMasterData(d=>({...d,teachers:d.teachers.map(x=>x.id===t.id?{...x,maxWeeklyHours:Number(v)}:x)}))} placeholder="18" className="w-14" />
                          <DelBtn onClick={() => setMasterData(d=>({...d,teachers:d.teachers.filter(x=>x.id!==t.id)}))} />
                        </div>
                        {/* Available days */}
                        <div>
                          <p className="text-[10px] text-slate-400 mb-1 font-bold uppercase">Available Days</p>
                          <div className="flex gap-1 flex-wrap">
                            {["MON","TUE","WED","THU","FRI"].map(day => {
                              const on = !!t.availability?.[day]?.length;
                              return (
                                <Chip key={day} on={on} onClick={() => setMasterData(d=>({...d,teachers:d.teachers.map(x=>{
                                  if(x.id!==t.id) return x;
                                  const av={...(x.availability||{})};
                                  if(av[day]){const{[day]:_,...rest}=av;return{...x,availability:rest};}
                                  return{...x,availability:{...av,[day]:[0,1,2,5,6,7]}};
                                })}))}>
                                  {day}
                                </Chip>
                              );
                            })}
                          </div>
                        </div>
                        {/* Can teach */}
                        {masterData.subjects.length > 0 && (
                          <div>
                            <p className="text-[10px] text-slate-400 mb-1 font-bold uppercase">Can Teach</p>
                            <div className="flex gap-1 flex-wrap">
                              {masterData.subjects.map(s => {
                                const on = (t.subjectIds||[]).includes(s.id);
                                return (
                                  <button key={s.id} onClick={() => setMasterData(d=>({...d,teachers:d.teachers.map(x=>{
                                    if(x.id!==t.id) return x;
                                    const ids=x.subjectIds||[];
                                    return{...x,subjectIds:ids.includes(s.id)?ids.filter(i=>i!==s.id):[...ids,s.id]};
                                  })}))}
                                    className="px-2 py-0.5 rounded text-[10px] font-bold border transition-all"
                                    style={{ background:on?"#DBEAFE":"white", color:on?"#1E40AF":"#94A3B8", borderColor:on?"#93C5FD":"#E2E8F0" }}>
                                    {s.code}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </Section>
              </Card>

              {/* ── Sections ── */}
              <Card>
                <Section title="🏫 Sections"
                  action={<AddBtn onClick={() => setMasterData(d=>({...d,classes:[...d.classes,{id:Date.now(),name:"",section:"",semester:1,strength:60,batches:[]}]}))} />}>
                  <div className="space-y-3">
                    {masterData.classes.map(c => (
                      <div key={c.id} className="rounded-xl border border-slate-200 p-3 space-y-2">
                        <div className="flex items-center gap-2">
                          <Input value={c.name} onChange={v => setMasterData(d=>({...d,classes:d.classes.map(x=>x.id===c.id?{...x,name:v}:x)}))} placeholder="B.Tech CSE Sem 5" className="flex-1" />
                          <Input value={c.section} onChange={v => setMasterData(d=>({...d,classes:d.classes.map(x=>x.id===c.id?{...x,section:v}:x)}))} placeholder="Sec A" className="w-16" />
                          <Input type="number" value={c.strength} onChange={v => setMasterData(d=>({...d,classes:d.classes.map(x=>x.id===c.id?{...x,strength:Number(v)}:x)}))} placeholder="60" className="w-14" />
                          <DelBtn onClick={() => setMasterData(d=>({...d,classes:d.classes.filter(x=>x.id!==c.id)}))} />
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[10px] text-slate-400">Batches:</span>
                          {c.batches.map(b => (
                            <div key={b.id} className="flex items-center gap-1 bg-slate-100 rounded px-2 py-0.5 text-xs">
                              <input value={b.label} onChange={e => setMasterData(d=>({...d,classes:d.classes.map(x=>x.id===c.id?{...x,batches:x.batches.map(bb=>bb.id===b.id?{...bb,label:e.target.value}:bb)}:x)}))} className="w-8 bg-transparent outline-none font-bold" />
                              <button onClick={() => setMasterData(d=>({...d,classes:d.classes.map(x=>x.id===c.id?{...x,batches:x.batches.filter(bb=>bb.id!==b.id)}:x)}))} className="text-red-300 hover:text-red-500">×</button>
                            </div>
                          ))}
                          <button onClick={() => setMasterData(d=>({...d,classes:d.classes.map(x=>x.id===c.id?{...x,batches:[...x.batches,{id:Date.now(),label:`G${x.batches.length+1}`,strength:30}]}:x)}))}
                            className="text-xs text-blue-500 hover:underline">+ batch</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </Section>
              </Card>

              {/* ── Workload ── */}
              <Card>
                <Section title="🔗 Workload Assignments"
                  action={<AddBtn onClick={() => setWorkloads(w=>[...w,{id:Date.now(),teacherIds:[],subjectId:"",classId:"",batchId:"",roomId:"",hoursPerWeek:3,isJoint:false,jointWithClassId:""}])} label="Add" />}>

                  {/* faculty load */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    {masterData.teachers.map(t => {
                      const hrs = workloads.filter(w=>(w.teacherIds||[]).map(String).includes(String(t.id))).reduce((a,w)=>a+Number(w.hoursPerWeek||0),0);
                      const over = hrs > t.maxWeeklyHours;
                      return (
                        <span key={t.id} className="text-[10px] font-bold px-2 py-1 rounded-lg border"
                          style={{ background:over?"#FEE2E2":"#F1F5F9", color:over?"#991B1B":M, borderColor:over?"#FCA5A5":"#E2E8F0" }}>
                          {t.shortCode}: {hrs}/{t.maxWeeklyHours}h
                        </span>
                      );
                    })}
                  </div>

                  <div className="space-y-3">
                    {workloads.map(row => {
                      const cls = masterData.classes.find(c=>String(c.id)===String(row.classId));
                      const batches = cls?.batches||[];
                      return (
                        <div key={row.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
                          {/* selects row */}
                          <div className="flex flex-wrap gap-2">
                            <Select value={row.classId} onChange={v=>setWorkloads(w=>w.map(x=>x.id===row.id?{...x,classId:v}:x))} placeholder="Section…" options={masterData.classes.map(c=>({v:String(c.id),l:`Sec ${c.section||c.name}`}))} />
                            <Select value={row.subjectId} onChange={v=>setWorkloads(w=>w.map(x=>x.id===row.id?{...x,subjectId:v}:x))} placeholder="Subject…" options={masterData.subjects.map(s=>({v:String(s.id),l:`${s.code}`}))} />
                            <Select value={row.roomId} onChange={v=>setWorkloads(w=>w.map(x=>x.id===row.id?{...x,roomId:v}:x))} placeholder="Room" options={masterData.rooms.map(r=>({v:String(r.id),l:r.roomNo}))} />
                            {batches.length>0 && <Select value={row.batchId} onChange={v=>setWorkloads(w=>w.map(x=>x.id===row.id?{...x,batchId:v}:x))} placeholder="All batches" options={batches.map(b=>({v:String(b.id),l:b.label}))} />}
                            <Input type="number" value={row.hoursPerWeek} onChange={v=>setWorkloads(w=>w.map(x=>x.id===row.id?{...x,hoursPerWeek:Number(v)}:x))} placeholder="3h" className="w-14" />
                            <DelBtn onClick={() => setWorkloads(w=>w.filter(x=>x.id!==row.id))} />
                          </div>
                          {/* faculty chips */}
                          <div className="flex flex-wrap gap-1">
                            {masterData.teachers.map(t => {
                              const sel = (row.teacherIds||[]).map(String).includes(String(t.id));
                              return (
                                <button key={t.id} onClick={() => setWorkloads(w=>w.map(x=>{
                                  if(x.id!==row.id) return x;
                                  const ids=(x.teacherIds||[]).map(String);
                                  return{...x,teacherIds:ids.includes(String(t.id))?ids.filter(i=>i!==String(t.id)):[...ids,String(t.id)]};
                                }))}
                                  className="px-2 py-0.5 rounded text-[10px] font-bold border transition-all"
                                  style={{ background:sel?M:"white", color:sel?"white":"#94A3B8", borderColor:sel?M:"#E2E8F0" }}>
                                  {t.shortCode}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </Section>
              </Card>

              {/* ── Constraints + Generate ── */}
              <Card>
                <Section title="⚙️ Settings">
                  <div className="space-y-3 mb-5">
                    {[
                      { k:"preventTeacherClash",        l:"No faculty clashes" },
                      { k:"preventRoomClash",           l:"No room clashes" },
                      { k:"preventClassClash",          l:"No section clashes" },
                      { k:"respectTeacherAvailability", l:"Respect availability" },
                      { k:"spreadSubjectsEvenly",       l:"Spread subjects evenly" },
                    ].map(({k,l}) => (
                      <Toggle key={k} on={ttCon[k]} onChange={v=>setTtCon(c=>({...c,[k]:v}))} label={l} />
                    ))}
                  </div>
                  <GreenBtn onClick={generate} disabled={isGenerating}>
                    {isGenerating ? "⏳ Generating…" : "⚡ Generate Timetable"}
                  </GreenBtn>
                </Section>
              </Card>
            </div>

            {/* RIGHT COLUMN — result */}
            <div className="lg:col-span-2">
              <div className="sticky top-20">
                {!allTimetables ? (
                  <div className="rounded-2xl border-2 border-dashed border-slate-200 p-16 text-center text-slate-400">
                    <div className="text-5xl mb-4">📅</div>
                    <p className="font-bold text-lg mb-1">No timetable yet</p>
                    <p className="text-sm">Fill in the form on the left and click Generate</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex gap-2 flex-wrap">
                        {masterData.classes.map(c => (
                          <button key={c.id} onClick={() => setActiveTab(c.id)}
                            className="px-3 py-1.5 rounded-lg text-sm font-bold border transition-all"
                            style={{ background:activeTab===c.id?M:"white", color:activeTab===c.id?"white":M, borderColor:M }}>
                            Sec {c.section||c.name}
                          </button>
                        ))}
                      </div>
                      <button onClick={()=>window.print()}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold text-white flex items-center gap-1"
                        style={{ background:M }}>🖨 Print</button>
                    </div>
                    {masterData.classes.map(c => activeTab!==c.id ? null : (
                      <div key={c.id}>
                        <WeeklyGrid timetable={allTimetables[c.id]||[]} workingDays={grid.workingDays}
                          slots={grid.slots} teachers={masterData.teachers} subjects={masterData.subjects}
                          workloads={enriched} classInfo={c} />
                      </div>
                    ))}
                    {schedulerLog && (
                      <details className="rounded-xl border border-slate-200 bg-slate-900 overflow-hidden">
                        <summary className="px-4 py-2 text-xs font-bold text-slate-400 cursor-pointer">Scheduler Log</summary>
                        <pre className="px-4 pb-3 text-[11px] text-emerald-400 whitespace-pre-wrap max-h-48 overflow-y-auto">{schedulerLog}</pre>
                      </details>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════
            PAGE 2 — EXAM TIMETABLE
        ══════════════════════════════════════════════ */}
        {page === "exam" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 space-y-5">

              {/* Subjects */}
              <Card>
                <Section title="📚 Exam Subjects"
                  action={<AddBtn onClick={() => setExamSubjects(s=>[...s,{id:Date.now(),code:"",name:"",examType:"THEORY",duration:"3 Hours"}])} />}>
                  <div className="space-y-2">
                    {examSubjects.map(s => (
                      <div key={s.id} className="flex items-center gap-2">
                        <Input value={s.code} onChange={v=>setExamSubjects(a=>a.map(x=>x.id===s.id?{...x,code:v}:x))} placeholder="Code" className="w-20" />
                        <Input value={s.name} onChange={v=>setExamSubjects(a=>a.map(x=>x.id===s.id?{...x,name:v}:x))} placeholder="Subject name" className="flex-1" />
                        <select value={s.examType} onChange={e=>setExamSubjects(a=>a.map(x=>x.id===s.id?{...x,examType:e.target.value}:x))}
                          className="rounded-lg border border-slate-200 px-2 py-2 text-xs bg-white focus:outline-none w-24">
                          <option value="THEORY">Theory</option>
                          <option value="PRACTICAL">Practical</option>
                        </select>
                        <DelBtn onClick={() => setExamSubjects(a=>a.filter(x=>x.id!==s.id))} />
                      </div>
                    ))}
                  </div>
                </Section>
              </Card>

              {/* Slots */}
              <Card>
                <Section title="⏰ Exam Slots"
                  action={<AddBtn onClick={() => setExamSlots(s=>[...s,{id:Date.now(),label:"",start:"09:00",end:"12:00"}])} />}>
                  <div className="space-y-2">
                    {examSlots.map(s => (
                      <div key={s.id} className="flex items-center gap-2">
                        <Input value={s.label} onChange={v=>setExamSlots(a=>a.map(x=>x.id===s.id?{...x,label:v}:x))} placeholder="Morning" className="w-24" />
                        <input type="time" value={s.start} onChange={e=>setExamSlots(a=>a.map(x=>x.id===s.id?{...x,start:e.target.value}:x))}
                          className="rounded-lg border border-slate-200 px-2 py-2 text-xs focus:outline-none" />
                        <span className="text-slate-400 text-xs">–</span>
                        <input type="time" value={s.end} onChange={e=>setExamSlots(a=>a.map(x=>x.id===s.id?{...x,end:e.target.value}:x))}
                          className="rounded-lg border border-slate-200 px-2 py-2 text-xs focus:outline-none" />
                        <DelBtn onClick={() => setExamSlots(a=>a.filter(x=>x.id!==s.id))} />
                      </div>
                    ))}
                  </div>
                </Section>
              </Card>

              {/* Constraints */}
              <Card>
                <Section title="⚙️ Rules">
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <F label="Start Date">
                        <input type="date" value={examCon.startDate} onChange={e=>setExamCon(c=>({...c,startDate:e.target.value}))}
                          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none" />
                      </F>
                      <F label="End Date">
                        <input type="date" value={examCon.endDate} onChange={e=>setExamCon(c=>({...c,endDate:e.target.value}))}
                          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none" />
                      </F>
                    </div>
                    <F label="Min Gap Between Exams (days)">
                      <Input type="number" value={examCon.minGapDays} onChange={v=>setExamCon(c=>({...c,minGapDays:Number(v)}))} placeholder="1" />
                    </F>
                    <Toggle on={examCon.allowSameDay} onChange={v=>setExamCon(c=>({...c,allowSameDay:v}))} label="Allow same-day exams" />
                    <Toggle on={examCon.allowWeekends} onChange={v=>setExamCon(c=>({...c,allowWeekends:v}))} label="Allow weekends" />
                    {/* Holidays */}
                    <div>
                      <p className="text-xs font-bold text-slate-500 mb-1">Holidays</p>
                      <div className="flex gap-2 flex-wrap mb-2">
                        {(examCon.holidays||[]).map(h => (
                          <span key={h} className="flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-lg" style={{background:`${M}15`,color:M}}>
                            {h} <button onClick={()=>setExamCon(c=>({...c,holidays:c.holidays.filter(x=>x!==h)}))} className="hover:opacity-70">×</button>
                          </span>
                        ))}
                      </div>
                      <input type="date" onChange={e=>{if(e.target.value)setExamCon(c=>({...c,holidays:[...(c.holidays||[]),e.target.value]}));e.target.value="";}}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm focus:outline-none w-full" />
                    </div>
                  </div>
                </Section>
                <GreenBtn onClick={() => {
                  setExamRunning(true); setExamResult(null);
                  setTimeout(() => {
                    const r = runExamScheduler(examSubjects, examSlots, examCon, examCon.conflictGroups||[]);
                    setExamResult(r.scheduled); setExamRunning(false);
                  }, 600);
                }} disabled={examRunning}>
                  {examRunning ? "⏳ Generating…" : "⚡ Generate Exam Schedule"}
                </GreenBtn>
              </Card>
            </div>

            {/* Exam result */}
            <div className="lg:col-span-2">
              {!examResult ? (
                <div className="rounded-2xl border-2 border-dashed border-slate-200 p-16 text-center text-slate-400">
                  <div className="text-5xl mb-4">📝</div>
                  <p className="font-bold text-lg mb-1">No exam schedule yet</p>
                  <p className="text-sm">Add subjects, slots, dates and click Generate</p>
                </div>
              ) : (
                <ExamResultTable scheduled={examResult} onPrint={()=>window.print()} />
              )}
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════
            PAGE 3 — SEATING
        ══════════════════════════════════════════════ */}
        {page === "seat" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 space-y-5">

              {/* Students */}
              <Card>
                <Section title="🎓 Students"
                  action={<AddBtn onClick={() => setStudents(s=>[...s,{id:Date.now(),name:"",rollNo:"",branch:"CSE",year:"2",subjectCode:"",subjectName:""}])} />}>
                  {/* CSV import hint */}
                  <p className="text-[10px] text-slate-400 mb-3">Format: Name, Roll No, Branch, Year, Subject Code</p>
                  <label className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-dashed border-slate-300 text-xs text-slate-500 cursor-pointer hover:bg-slate-50 mb-3">
                    📂 Import CSV
                    <input type="file" accept=".csv" className="hidden" onChange={e => {
                      const f = e.target.files[0]; if(!f) return;
                      const r = new FileReader();
                      r.onload = ev => {
                        const lines = ev.target.result.split("\n").filter(Boolean).slice(1);
                        const imported = lines.map((l,i) => {
                          const [name,rollNo,branch,year,subjectCode,subjectName=""]=l.split(",").map(c=>c.trim().replace(/^"|"$/g,""));
                          return{id:Date.now()+i,name,rollNo,branch:branch||"CSE",year:year||"2",subjectCode,subjectName};
                        }).filter(x=>x.rollNo);
                        setStudents(s=>{
                          const ex=new Set(s.map(x=>x.rollNo.toUpperCase()));
                          return[...s,...imported.filter(x=>!ex.has(x.rollNo.toUpperCase()))];
                        });
                      };
                      r.readAsText(f); e.target.value="";
                    }} />
                  </label>
                  <div className="space-y-2 max-h-72 overflow-y-auto">
                    {students.map(s => (
                      <div key={s.id} className="flex items-center gap-1">
                        <Input value={s.name} onChange={v=>setStudents(a=>a.map(x=>x.id===s.id?{...x,name:v}:x))} placeholder="Name" className="flex-1 min-w-0" />
                        <Input value={s.rollNo} onChange={v=>setStudents(a=>a.map(x=>x.id===s.id?{...x,rollNo:v}:x))} placeholder="Roll No" className="w-24" />
                        <select value={s.branch} onChange={e=>setStudents(a=>a.map(x=>x.id===s.id?{...x,branch:e.target.value}:x))}
                          className="rounded-lg border border-slate-200 px-1 py-2 text-xs bg-white focus:outline-none w-16">
                          {BRANCHES.map(b=><option key={b} value={b}>{b}</option>)}
                        </select>
                        <select value={s.year} onChange={e=>setStudents(a=>a.map(x=>x.id===s.id?{...x,year:e.target.value}:x))}
                          className="rounded-lg border border-slate-200 px-1 py-2 text-xs bg-white focus:outline-none w-12">
                          {YEARS.map(y=><option key={y} value={y}>Y{y}</option>)}
                        </select>
                        <Input value={s.subjectCode} onChange={v=>setStudents(a=>a.map(x=>x.id===s.id?{...x,subjectCode:v}:x))} placeholder="Sub" className="w-16" />
                        <DelBtn onClick={()=>setStudents(a=>a.filter(x=>x.id!==s.id))} />
                      </div>
                    ))}
                  </div>
                </Section>
              </Card>

              {/* Classrooms */}
              <Card>
                <Section title="🏫 Classrooms"
                  action={<AddBtn onClick={() => setClassrooms(c=>[...c,{id:Date.now(),name:"",benches:20,benchCapacity:2,capacity:40}])} />}>
                  <div className="space-y-2">
                    {classrooms.map(c => (
                      <div key={c.id} className="flex items-center gap-2">
                        <Input value={c.name} onChange={v=>setClassrooms(a=>a.map(x=>x.id===c.id?{...x,name:v}:x))} placeholder="Room A-101" className="flex-1" />
                        <Input type="number" value={c.benches} onChange={v=>setClassrooms(a=>a.map(x=>x.id===c.id?{...x,benches:Number(v),capacity:Number(v)*x.benchCapacity}:x))} placeholder="Benches" className="w-16" />
                        <Input type="number" value={c.benchCapacity} onChange={v=>setClassrooms(a=>a.map(x=>x.id===c.id?{...x,benchCapacity:Number(v),capacity:x.benches*Number(v)}:x))} placeholder="/bench" className="w-16" />
                        <span className="text-xs text-slate-400 w-12 text-center">{c.capacity} cap</span>
                        <DelBtn onClick={()=>setClassrooms(a=>a.filter(x=>x.id!==c.id))} />
                      </div>
                    ))}
                  </div>
                </Section>
              </Card>

              {/* Generate */}
              <Card>
                <Section title="⚙️ Generate">
                  <F label="Subject to seat">
                    <Select value={seatSubject} onChange={setSeatSubject}
                      placeholder="Select subject…"
                      options={[...new Set(students.map(s=>s.subjectCode).filter(Boolean))].map(c=>({v:c,l:c}))} />
                  </F>
                  <div className="mt-4">
                    <GreenBtn onClick={() => {
                      const sub = students.filter(s=>s.subjectCode.trim().toUpperCase()===seatSubject.trim().toUpperCase());
                      const plan = generateSeatingPlan(sub, classrooms, { subjectCode:seatSubject });
                      setSeatResult(plan);
                    }}>
                      🪑 Generate Seating Plan
                    </GreenBtn>
                  </div>
                </Section>
              </Card>
            </div>

            {/* Seating result */}
            <div className="lg:col-span-2">
              {!seatResult ? (
                <div className="rounded-2xl border-2 border-dashed border-slate-200 p-16 text-center text-slate-400">
                  <div className="text-5xl mb-4">🪑</div>
                  <p className="font-bold text-lg mb-1">No seating plan yet</p>
                  <p className="text-sm">Add students, classrooms and click Generate</p>
                </div>
              ) : !seatResult.success ? (
                <Card><p className="text-red-500 font-bold">❌ {seatResult.errors.join(", ")}</p></Card>
              ) : (
                <SeatingResultView plan={seatResult} />
              )}
            </div>
          </div>
        )}
      </main>

      {/* Print area */}
      {allTimetables && (
        <div className="print-area">
          {masterData.classes.map((c,i) => (
            <PrintGrid key={c.id} cls={c} timetable={allTimetables[c.id]||[]}
              workingDays={grid.workingDays} slots={grid.slots.filter(s=>!s.isBreak)}
              teachers={masterData.teachers} subjects={masterData.subjects}
              workloads={enriched} isLast={i===masterData.classes.length-1} />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Exam result inline table ────────────────────────────────
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const DNAMES  = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

function ExamResultTable({ scheduled, onPrint }) {
  const byDate = {};
  scheduled.forEach(e => { if(!byDate[e.date]) byDate[e.date]=[]; byDate[e.date].push(e); });
  const dates = Object.keys(byDate).sort();

  const csv = () => {
    const rows = [["Date","Slot","Code","Subject","Type","Duration"],...scheduled.map(e=>[e.date,e.slotLabel||`${e.slotStart}–${e.slotEnd}`,e.subjectCode,e.subjectName,e.examType,e.duration])];
    const a = document.createElement("a"); a.href=URL.createObjectURL(new Blob([rows.map(r=>r.join(",")).join("\n")],{type:"text/csv"})); a.download="exam-schedule.csv"; a.click();
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-black" style={{color:M}}>Exam Schedule — {scheduled.length} exams</h3>
        <div className="flex gap-2">
          <button onClick={csv} className="px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-200 text-slate-600 hover:bg-slate-50">📥 CSV</button>
          <button onClick={onPrint} className="px-3 py-1.5 rounded-lg text-xs font-bold text-white" style={{background:M}}>🖨 Print</button>
        </div>
      </div>
      {dates.map(date => {
        const dt = new Date(date+"T00:00:00");
        return (
          <div key={date} className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-2.5 border-b border-slate-100" style={{background:`${M}08`}}>
              <div className="w-10 h-10 rounded-xl flex flex-col items-center justify-center text-white font-black flex-shrink-0" style={{background:M}}>
                <span className="text-[9px]">{MONTHS[dt.getMonth()]}</span>
                <span className="text-base leading-none">{dt.getDate()}</span>
              </div>
              <div>
                <p className="font-black text-sm" style={{color:M}}>{DNAMES[dt.getDay()]}, {date}</p>
                <p className="text-[10px] text-slate-400">{byDate[date].length} exam{byDate[date].length>1?"s":""}</p>
              </div>
            </div>
            {byDate[date].map((e,i) => (
              <div key={i} className="flex items-center gap-3 px-4 py-3 border-b border-slate-50 last:border-0">
                <span className="text-xs font-bold w-28 text-slate-500 flex-shrink-0">{e.slotStart}–{e.slotEnd}</span>
                <span className="font-black text-xs w-16 flex-shrink-0" style={{color:M}}>{e.subjectCode}</span>
                <span className="text-sm text-slate-700 flex-1">{e.subjectName}</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{background:e.examType==="THEORY"?"#DBEAFE":"#FEF3C7",color:e.examType==="THEORY"?"#1E40AF":"#92400E"}}>{e.examType}</span>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}

// ─── Seating result ──────────────────────────────────────────
const BPAL = { CSE:{bg:"#DBEAFE",t:"#1E40AF"}, IT:{bg:"#D1FAE5",t:"#065F46"}, ECE:{bg:"#FCE7F3",t:"#9D174D"}, EEE:{bg:"#FFEDD5",t:"#9A3412"}, ME:{bg:"#CFFAFE",t:"#155E75"} };
const bp = b => BPAL[b] || {bg:"#F1F5F9",t:"#475569"};

function SeatingResultView({ plan }) {
  const csv = () => {
    const rows=[["Room","Bench","Seat","Roll No","Name","Branch","Year"]];
    plan.rooms.forEach(r=>r.benches.forEach(b=>b.seats.forEach((s,i)=>rows.push([r.roomName,b.benchNo,i+1,s.rollNo,s.name,s.branch,s.year]))));
    const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([rows.map(r=>r.join(",")).join("\n")],{type:"text/csv"}));a.download="seating.csv";a.click();
  };
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-black" style={{color:M}}>Seating Plan — {plan.rooms.reduce((a,r)=>a+r.studentsCount,0)} students in {plan.rooms.length} rooms</h3>
        <div className="flex gap-2">
          <button onClick={csv} className="px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-200 text-slate-600 hover:bg-slate-50">📥 CSV</button>
          <button onClick={()=>window.print()} className="px-3 py-1.5 rounded-lg text-xs font-bold text-white" style={{background:M}}>🖨 Print</button>
        </div>
      </div>
      {plan.rooms.map(room => (
        <div key={room.roomName} className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100" style={{background:`${M}08`}}>
            <div>
              <p className="font-black" style={{color:M}}>🏫 {room.roomName}</p>
              <p className="text-xs text-slate-400">{room.studentsCount} students · {room.benches.length} benches · {room.utilisation}% used</p>
            </div>
            <div className="w-24 h-2 rounded-full bg-slate-200 overflow-hidden">
              <div className="h-full rounded-full" style={{width:`${room.utilisation}%`,background:room.utilisation<60?"#F59E0B":"#16A34A"}} />
            </div>
          </div>
          <div className="p-4 grid gap-2" style={{gridTemplateColumns:"repeat(auto-fill,minmax(260px,1fr))"}}>
            {room.benches.map(bench => (
              <div key={bench.benchNo} className="rounded-lg border border-slate-200 overflow-hidden">
                <div className="px-3 py-1 text-[10px] font-black uppercase text-slate-400 bg-slate-50 border-b border-slate-100">
                  Bench {bench.benchNo} {!bench.isFull&&<span className="text-amber-500">· partial</span>}
                </div>
                {bench.seats.map((s,si) => {
                  const p=bp(s.branch);
                  return (
                    <div key={s.rollNo} className="flex items-center gap-2 px-3 py-1.5 border-b border-slate-50 last:border-0">
                      <span className="text-[9px] text-slate-300 w-3">{si+1}</span>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded flex-shrink-0" style={{background:p.bg,color:p.t}}>{s.branch}</span>
                      <span className="text-[10px] text-slate-400 flex-shrink-0">Y{s.year}</span>
                      <span className="text-xs font-bold flex-shrink-0" style={{color:M}}>{s.rollNo}</span>
                      <span className="text-xs text-slate-600 truncate">{s.name}</span>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
