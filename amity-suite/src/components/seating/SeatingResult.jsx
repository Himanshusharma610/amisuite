import { M, GOLD, GOLD2 } from "../../constants/theme";
import { Icon } from "../ui/Icon";

const BRANCH_COLORS = {
  CSE: { bg:"#DBEAFE", text:"#1E40AF" }, IT:  { bg:"#D1FAE5", text:"#065F46" },
  ECE: { bg:"#FCE7F3", text:"#9D174D" }, EEE: { bg:"#FFEDD5", text:"#9A3412" },
  ME:  { bg:"#CFFAFE", text:"#155E75" }, CE:  { bg:"#FEF9C3", text:"#713F12" },
  BCA: { bg:"#F0FDF4", text:"#14532D" }, MCA: { bg:"#FDF2F8", text:"#701A75" },
  MBA: { bg:"#FFF7ED", text:"#9A3412" },
};
const defaultPal = { bg:"#F1F5F9", text:"#475569" };
const pal = (branch) => BRANCH_COLORS[branch?.toUpperCase()] || defaultPal;

export function SeatingResult({ plan }) {
  if (!plan.success) return (
    <div className="rounded-2xl p-5 bg-red-50 border border-red-200 space-y-2">
      <p className="font-black text-red-700">❌ Generation Failed</p>
      {plan.errors.map((e,i) => <p key={i} className="text-sm text-red-600">• {e}</p>)}
    </div>
  );

  const { rooms, overflow, examInfo, generatedAt } = plan;

  const exportCSV = () => {
    const rows = [["Room","Bench No","Seat","Roll No","Name","Branch","Year","Subject"]];
    rooms.forEach((room) => {
      room.benches.forEach((bench) => {
        bench.seats.forEach((s, si) => {
          rows.push([room.roomName, bench.benchNo, si+1, s.rollNo, s.name, s.branch, s.year, s.subjectCode]);
        });
      });
    });
    const csv = rows.map((r) => r.map((v) => `"${v}"`).join(",")).join("\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv],{type:"text/csv"})); a.download="seating-plan.csv"; a.click();
  };

  return (
    <div className="space-y-5">
      {/* Header banner */}
      <div className="rounded-2xl overflow-hidden" style={{border:`2px solid ${GOLD}`}}>
        <div className="p-4 flex items-center justify-between flex-wrap gap-3"
          style={{background:`linear-gradient(135deg,${M},#4A0D0D)`}}>
          <div className="text-white">
            <div className="text-[10px] font-black uppercase tracking-widest opacity-60">Amity University</div>
            <div className="text-lg font-black">Examination Seating Plan</div>
            <div className="text-[11px] opacity-70 flex flex-wrap gap-3 mt-0.5">
              {examInfo?.subjectCode && <span>📚 {examInfo.subjectCode}</span>}
              {examInfo?.examDate    && <span>📅 {examInfo.examDate}</span>}
              {examInfo?.examSlot    && <span>⏰ {examInfo.examSlot}</span>}
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={exportCSV}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border border-white/30 text-white hover:bg-white/10">
              <Icon.Download className="h-3.5 w-3.5"/> CSV
            </button>
            <button onClick={() => window.print()}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-white hover:bg-white/10"
              style={{background:`${GOLD}40`,border:`1px solid ${GOLD}`}}>
              <Icon.Print className="h-3.5 w-3.5"/> Print
            </button>
          </div>
        </div>
        <div className="h-1" style={{background:`linear-gradient(90deg,${GOLD},${GOLD2},${GOLD})`}}/>
      </div>

      {/* Overflow warning */}
      {overflow?.length > 0 && (
        <div className="rounded-xl p-4 bg-amber-50 border border-amber-200">
          <p className="font-black text-amber-700">⚠️ {overflow.length} students could not be seated</p>
          <p className="text-xs text-amber-600 mt-1">Add more classrooms or increase room capacity.</p>
          <div className="flex flex-wrap gap-1 mt-2">
            {overflow.map((s) => <span key={s.rollNo} className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">{s.rollNo}</span>)}
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label:"Rooms Used",     val: rooms.length },
          { label:"Total Seated",   val: rooms.reduce((a,r)=>a+r.studentsCount,0) },
          { label:"Avg Utilisation",val: Math.round(rooms.reduce((a,r)=>a+r.utilisation,0)/(rooms.length||1)) + "%" },
        ].map(({label,val}) => (
          <div key={label} className="rounded-xl border border-slate-200 bg-white p-4 text-center">
            <div className="text-2xl font-black" style={{color:M}}>{val}</div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Room-by-room seating layout */}
      {rooms.map((room) => (
        <div key={room.roomName} className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
          {/* Room header */}
          <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100"
            style={{background:`${M}08`}}>
            <div>
              <p className="font-black text-base" style={{color:M}}>🏫 {room.roomName}</p>
              <p className="text-xs text-slate-400 mt-0.5">
                {room.studentsCount} students · {room.benches.length} benches · {room.utilisation}% utilized
              </p>
            </div>
            {/* Utilisation bar */}
            <div className="w-32">
              <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                <div className="h-full rounded-full transition-all"
                  style={{width:`${room.utilisation}%`, background: room.utilisation < 60 ? "#F59E0B" : "#16A34A"}}/>
              </div>
              <p className="text-[10px] text-right mt-0.5 font-bold"
                style={{color: room.utilisation < 60 ? "#D97706" : "#16A34A"}}>
                {room.utilisation}% used
              </p>
            </div>
          </div>

          {/* Bench grid */}
          <div className="p-5">
            <div className="grid gap-2" style={{gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))"}}>
              {room.benches.map((bench) => (
                <div key={bench.benchNo} className="rounded-xl border overflow-hidden"
                  style={{borderColor: bench.isFull ? "#E2E8F0" : "#FCD34D",
                    background: bench.isFull ? "white" : "#FFFBEB"}}>
                  <div className="flex items-center justify-between px-3 py-1.5 border-b"
                    style={{background:`${M}08`,borderColor:"#E2E8F0"}}>
                    <span className="text-[10px] font-black uppercase tracking-wider" style={{color:M}}>
                      Bench {bench.benchNo}
                    </span>
                    {!bench.isFull && <span className="text-[9px] text-amber-600 font-bold">Partial</span>}
                  </div>
                  <div className="divide-y divide-slate-100">
                    {bench.seats.map((s, si) => {
                      const p = pal(s.branch);
                      return (
                        <div key={s.rollNo} className="flex items-center gap-2 px-3 py-2">
                          <span className="text-[9px] font-black text-slate-400 w-3">{si+1}</span>
                          <span className="text-[10px] font-black px-2 py-0.5 rounded-lg flex-shrink-0"
                            style={{background:p.bg,color:p.text}}>{s.branch}</span>
                          <span className="text-[10px] text-slate-500 flex-shrink-0">Y{s.year}</span>
                          <span className="text-xs font-bold truncate" style={{color:M}}>{s.rollNo}</span>
                          <span className="text-xs text-slate-600 truncate flex-1">{s.name}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}

      {/* Branch legend */}
      <div className="rounded-xl p-4 border border-slate-200 bg-white">
        <p className="text-[10px] font-black uppercase tracking-wider mb-2" style={{color:M}}>Branch Color Legend</p>
        <div className="flex flex-wrap gap-2">
          {Object.entries(BRANCH_COLORS).map(([b,p]) => (
            <span key={b} className="text-[10px] font-bold px-2.5 py-1 rounded-lg"
              style={{background:p.bg,color:p.text}}>{b}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
