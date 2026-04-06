import { Btn, Inp } from "../ui/Primitives";
import { Icon } from "../ui/Icon";
import { M, GOLD } from "../../constants/theme";

export function ExamSlots({ slots, setSlots }) {
  const add = () => setSlots((s) => [...s, { id: Date.now(), label:`Slot ${s.length+1}`, start:"09:00", end:"12:00" }]);
  const del = (id) => setSlots((s) => s.filter((x) => x.id !== id));
  const upd = (id, f, v) => setSlots((s) => s.map((x) => x.id === id ? { ...x, [f]: v } : x));

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-black" style={{ color: M }}>⏰ Exam Slot Manager</h2>
          <p className="text-xs text-slate-400 mt-0.5">Configure daily exam time slots</p>
        </div>
        <Btn onClick={add}><Icon.Plus className="h-4 w-4" /> Add Slot</Btn>
      </div>

      {slots.length === 0 ? (
        <div className="py-14 text-center rounded-2xl border-2 border-dashed border-slate-200 text-slate-400">
          <Icon.Clock className="h-10 w-10 mx-auto mb-2 opacity-30" />
          <p>No slots yet. Add at least one exam slot.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {slots.map((slot, i) => (
            <div key={slot.id} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-white text-sm flex-shrink-0"
                style={{ background: M }}>
                {i + 1}
              </div>
              <div className="flex-1 min-w-0">
                <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Slot Label</label>
                <Inp value={slot.label} onChange={(v) => upd(slot.id, "label", v)} placeholder="Morning Slot" />
              </div>
              <div className="w-36">
                <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Start Time</label>
                <input type="time" value={slot.start}
                  onChange={(e) => upd(slot.id, "start", e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-sm focus:outline-none focus:ring-2"
                  style={{ "--tw-ring-color": M }} />
              </div>
              <div className="w-36">
                <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">End Time</label>
                <input type="time" value={slot.end}
                  onChange={(e) => upd(slot.id, "end", e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-sm focus:outline-none focus:ring-2" />
              </div>
              <div className="pt-4">
                <span className="text-xs font-bold px-2 py-1 rounded-lg"
                  style={{ background:`${M}15`, color: M }}>
                  {slot.start} – {slot.end}
                </span>
              </div>
              <button onClick={() => del(slot.id)} className="pt-4 p-1.5 rounded-lg hover:bg-red-50 text-red-400 flex-shrink-0">
                <Icon.Trash className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {slots.length > 0 && (
        <div className="rounded-xl p-4" style={{ background:`${M}08`, border:`1px solid ${M}20` }}>
          <p className="text-xs font-black uppercase tracking-wider mb-2" style={{ color: M }}>Daily Schedule Preview</p>
          <div className="flex flex-wrap gap-2">
            {slots.map((slot, i) => (
              <div key={slot.id} className="text-xs font-semibold px-3 py-1.5 rounded-lg text-white"
                style={{ background: M }}>
                Slot {i+1}: {slot.start} – {slot.end}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
