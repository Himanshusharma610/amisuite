import { M, GOLD } from "../../constants/theme";
import { Icon } from "../ui/Icon";

const ALL_DAYS = [
  { key:"MON", label:"Monday" },
  { key:"TUE", label:"Tuesday" },
  { key:"WED", label:"Wednesday" },
  { key:"THU", label:"Thursday" },
  { key:"FRI", label:"Friday" },
  { key:"SAT", label:"Saturday" },
];

export function Step1({ grid, setGrid }) {
  const toggleDay = (day) =>
    setGrid((g) => ({
      ...g,
      workingDays: g.workingDays.includes(day)
        ? g.workingDays.filter((d) => d !== day)
        : [...g.workingDays, day],
    }));

  const addSlot = () =>
    setGrid((g) => ({
      ...g,
      slots: [...g.slots, { id: Date.now(), slotIndex: g.slots.length, label: "", isBreak: false }],
    }));

  const removeSlot = (id) =>
    setGrid((g) => ({ ...g, slots: g.slots.filter((s) => s.id !== id) }));

  const updateSlot = (id, field, value) =>
    setGrid((g) => ({
      ...g,
      slots: g.slots.map((s) => (s.id === id ? { ...s, [field]: value } : s)),
    }));

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-lg font-black mb-1" style={{ color: M }}>Step 1 — Grid Setup</h2>
        <p className="text-sm text-slate-400">Choose working days and define daily time slots.</p>
      </div>

      {/* ── Working Days ── */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h3 className="font-black text-sm uppercase tracking-wider mb-4" style={{ color: M }}>
          📅 Working Days
        </h3>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
          {ALL_DAYS.map(({ key, label }) => {
            const on = grid.workingDays.includes(key);
            return (
              <button key={key} onClick={() => toggleDay(key)}
                className="rounded-xl py-3 flex flex-col items-center gap-1 border-2 font-bold text-sm transition-all"
                style={{ background: on ? M : "white", color: on ? "white" : "#64748B", borderColor: on ? M : "#E2E8F0" }}>
                <span className="text-xs opacity-70">{key}</span>
                <span className="text-[11px]">{on ? "✓" : "○"}</span>
              </button>
            );
          })}
        </div>
        <p className="text-xs text-slate-400 mt-3">
          {grid.workingDays.length} day{grid.workingDays.length !== 1 ? "s" : ""} selected
        </p>
      </div>

      {/* ── Time Slots ── */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-black text-sm uppercase tracking-wider" style={{ color: M }}>
            ⏰ Time Slots
          </h3>
          <button onClick={addSlot}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-white"
            style={{ background: M }}>
            <Icon.Plus className="h-3.5 w-3.5" /> Add Slot
          </button>
        </div>

        {grid.slots.length === 0 ? (
          <div className="py-8 text-center text-slate-400 border-2 border-dashed border-slate-200 rounded-xl">
            No slots yet — click Add Slot
          </div>
        ) : (
          <div className="space-y-2">
            {grid.slots.map((slot, i) => (
              <div key={slot.id}
                className="flex items-center gap-3 rounded-xl border p-3"
                style={{ background: slot.isBreak ? "#FFFBEB" : "#FAFAFA", borderColor: slot.isBreak ? "#FCD34D" : "#E2E8F0" }}>
                <span className="w-7 h-7 flex-shrink-0 flex items-center justify-center rounded-lg text-xs font-black text-white"
                  style={{ background: slot.isBreak ? GOLD : M }}>
                  {i + 1}
                </span>
                <input
                  value={slot.label}
                  onChange={(e) => updateSlot(slot.id, "label", e.target.value)}
                  placeholder={slot.isBreak ? "e.g. 12:00 – 1:00" : "e.g. 9:00 – 9:55"}
                  className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm bg-white focus:outline-none focus:ring-2"
                  style={{ "--tw-ring-color": M }}
                />
                {slot.isBreak && (
                  <input
                    value={slot.breakLabel || ""}
                    onChange={(e) => updateSlot(slot.id, "breakLabel", e.target.value)}
                    placeholder="Break name"
                    className="w-32 rounded-lg border border-yellow-200 px-3 py-1.5 text-sm bg-yellow-50 focus:outline-none"
                  />
                )}
                <label className="flex items-center gap-1.5 cursor-pointer flex-shrink-0">
                  <div onClick={() => updateSlot(slot.id, "isBreak", !slot.isBreak)}
                    className="relative h-5 w-9 rounded-full cursor-pointer transition-colors"
                    style={{ background: slot.isBreak ? GOLD : "#E2E8F0" }}>
                    <span className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${slot.isBreak ? "translate-x-4" : ""}`} />
                  </div>
                  <span className="text-xs text-slate-500">Break</span>
                </label>
                <button onClick={() => removeSlot(slot.id)}
                  className="text-slate-300 hover:text-red-400 p-1 rounded-lg hover:bg-red-50">
                  <Icon.Trash className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-500">
          <span>🟦 <b>{grid.slots.filter(s => !s.isBreak).length}</b> teaching slots</span>
          <span>🟨 <b>{grid.slots.filter(s => s.isBreak).length}</b> break slots</span>
          <span>📅 <b>{grid.workingDays.length}</b> working days</span>
          <span className="text-purple-600">📖 Empty slots → Auto Library</span>
        </div>
      </div>
    </div>
  );
}
