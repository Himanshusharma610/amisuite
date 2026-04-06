import { Tog } from "../ui/Primitives";
import { Icon } from "../ui/Icon";
import { M, M2, GOLD, LIGHT } from "../../constants/theme";

const TOGGLE_CONSTRAINTS = [
  { key: "preventTeacherClash",          label: "Prevent Faculty Clashes",       desc: "No faculty double-booked across sections in the same slot" },
  { key: "preventRoomClash",             label: "Prevent Room Clashes",          desc: "No room assigned to two classes simultaneously" },
  { key: "preventClassClash",            label: "Prevent Section Clashes",       desc: "No section scheduled in two slots at the same time" },
  { key: "respectTeacherAvailability",   label: "Respect Faculty Availability",  desc: "Honor each faculty member's availability matrix" },
  { key: "spreadSubjectsEvenly",         label: "Spread Subjects Evenly",        desc: "Distribute sessions across the week, not bunched together" },
  { key: "noLabBeforeLunch",             label: "No Lab Before Lunch",           desc: "Practical sessions placed only in post-lunch slots" },
];

export function Step4({ constraints, setConstraints, onGenerate, isGenerating, genLog, classes }) {
  const update = (field, value) => setConstraints((c) => ({ ...c, [field]: value }));

  return (
    <div className="space-y-7">
      {/* Numeric sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {[
          { key: "maxConsecutiveLectures", label: "Max Consecutive Lectures", min: 1, max: 6 },
          { key: "maxDailyHoursTeacher",   label: "Max Daily Hours (Faculty)", min: 2, max: 10 },
        ].map(({ key, label, min, max }) => (
          <div key={key} className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-sm font-semibold text-slate-700">{label}</p>
            <input
              type="range"
              min={min}
              max={max}
              value={constraints[key]}
              onChange={(e) => update(key, Number(e.target.value))}
              className="mt-3 w-full"
              style={{ accentColor: M }}
            />
            <div className="mt-1 text-center text-2xl font-black" style={{ color: M }}>
              {constraints[key]}
            </div>
          </div>
        ))}
      </div>

      {/* Toggle constraints */}
      <div className="space-y-2">
        {TOGGLE_CONSTRAINTS.map(({ key, label, desc }) => (
          <div key={key} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3">
            <div>
              <p className="text-sm font-medium text-slate-700">{label}</p>
              <p className="text-xs text-slate-400">{desc}</p>
            </div>
            <Tog checked={constraints[key]} onChange={(v) => update(key, v)} />
          </div>
        ))}
      </div>

      {/* Generate CTA */}
      <div
        className="rounded-2xl border-2 border-dashed p-6 text-center"
        style={{ borderColor: GOLD, background: LIGHT }}
      >
        <div className="text-3xl mb-2">🎓</div>
        <p className="font-bold text-slate-700 mb-1">Ready to Generate</p>
        <p className="text-sm text-slate-500 mb-1">
          Timetable will be generated for{" "}
          <b>{classes.length} section{classes.length !== 1 ? "s" : ""}</b> — each gets a separate page.
        </p>
        <p className="text-xs text-violet-600 mb-5">
          📖 Free slots → Library (auto) &nbsp;·&nbsp; 🔗 Joint classes pinned to same slot &nbsp;·&nbsp; 👥 Multi-faculty shown in cell
        </p>
        <button
          onClick={onGenerate}
          disabled={isGenerating}
          className="inline-flex items-center gap-2 px-8 py-3 rounded-xl text-white font-black text-sm active:scale-95 disabled:opacity-60 shadow-lg transition-all"
          style={{
            background:  `linear-gradient(135deg,${M} 0%,${M2} 100%)`,
            boxShadow:   `0 8px 24px ${M}50`,
          }}
        >
          {isGenerating
            ? <><Icon.Loader className="h-4 w-4 animate-spin" />Generating…</>
            : <><Icon.Zap className="h-4 w-4" />Generate All Timetables</>
          }
        </button>
      </div>

      {/* Scheduler log */}
      {genLog && (
        <div className="rounded-xl bg-slate-900 p-4">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Scheduler Log
          </p>
          <pre className="whitespace-pre-wrap text-[11px] leading-5 text-emerald-400">{genLog}</pre>
        </div>
      )}
    </div>
  );
}
