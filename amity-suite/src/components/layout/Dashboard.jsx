import { M, GOLD, GOLD2 } from "../../constants/theme";
import { Icon } from "../ui/Icon";

export function Dashboard({ stats, onNavigate }) {
  const { students, classrooms, examSubjects, timetableGenerated, seatingGenerated } = stats;

  const modules = [
    {
      group: "📅 Weekly Class Timetable",
      color: M,
      items: [
        { id:"tt-grid",     icon:"🗓", label:"Grid Config",    desc:"Configure working days & time slots" },
        { id:"tt-data",     icon:"🗄", label:"Master Data",    desc:"Rooms, subjects, teachers, sections" },
        { id:"tt-workload", icon:"🔗", label:"Workload Map",   desc:"Assign subjects to teachers" },
        { id:"tt-generate", icon:"⚡", label:"Generate",       desc:"Run scheduler, view & print" },
      ],
    },
    {
      group: "📝 Exam Timetable",
      color: "#1E40AF",
      items: [
        { id:"ex-subjects",    icon:"📚", label:"Subjects",     desc:"Manage exam subjects" },
        { id:"ex-slots",       icon:"⏰", label:"Exam Slots",   desc:"Morning / afternoon slots" },
        { id:"ex-constraints", icon:"🛡", label:"Constraints",  desc:"Dates, holidays, gaps" },
        { id:"ex-generate",    icon:"🚀", label:"Generate",     desc:"Clash-free exam schedule" },
      ],
    },
    {
      group: "🪑 Seating Arrangement",
      color: "#065F46",
      items: [
        { id:"seat-students",   icon:"🎓", label:"Students",      desc:"Manage student roll list" },
        { id:"seat-classrooms", icon:"🏫", label:"Classrooms",    desc:"Configure rooms & benches" },
        { id:"seat-generate",   icon:"🪑", label:"Generate Plan", desc:"Auto seating with mixing" },
      ],
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome banner */}
      <div className="rounded-2xl overflow-hidden" style={{border:`2px solid ${GOLD}`}}>
        <div className="p-6" style={{background:`linear-gradient(135deg,${M} 0%,#4A0D0D 100%)`}}>
          <div className="h-1 -mt-6 -mx-6 mb-5" style={{background:`linear-gradient(90deg,${GOLD},${GOLD2},${GOLD})`}}/>
          <p className="text-[11px] font-black uppercase tracking-widest opacity-50 text-white">Amity University</p>
          <h1 className="text-2xl font-black text-white mt-1">Academic Management Suite</h1>
          <p className="text-white/60 text-sm mt-1">Weekly Timetable · Exam Scheduler · Seating Arrangement</p>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { icon:"🎓", label:"Students",     val: students,          id:"seat-students" },
          { icon:"🏫", label:"Classrooms",   val: classrooms,        id:"seat-classrooms" },
          { icon:"📚", label:"Exam Subjects",val: examSubjects,       id:"ex-subjects" },
          { icon:"✅", label:"Timetables",   val: timetableGenerated ? "Ready" : "—", id:"tt-generate" },
        ].map(({ icon, label, val, id }) => (
          <button key={label} onClick={() => onNavigate(id)}
            className="rounded-2xl border border-slate-200 bg-white p-4 text-left hover:shadow-md transition-all group">
            <div className="text-2xl mb-1">{icon}</div>
            <div className="text-xl font-black group-hover:text-opacity-80" style={{color:M}}>{val}</div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 mt-0.5">{label}</div>
          </button>
        ))}
      </div>

      {/* Module cards */}
      {modules.map((mod) => (
        <div key={mod.group}>
          <h2 className="text-sm font-black uppercase tracking-wider mb-3" style={{color: mod.color}}>
            {mod.group}
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {mod.items.map(({ id, icon, label, desc }) => (
              <button key={id} onClick={() => onNavigate(id)}
                className="rounded-2xl border border-slate-200 bg-white p-4 text-left hover:shadow-md hover:border-slate-300 transition-all group">
                <div className="text-xl mb-2">{icon}</div>
                <div className="font-black text-sm text-slate-800 group-hover:text-slate-900">{label}</div>
                <div className="text-xs text-slate-400 mt-0.5 leading-snug">{desc}</div>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
