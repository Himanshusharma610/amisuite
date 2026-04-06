// ── Days of the week ───────────────────────────────────────────
export const DAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT"];

export const DAY_FULL = {
  MON: "Monday",
  TUE: "Tuesday",
  WED: "Wednesday",
  THU: "Thursday",
  FRI: "Friday",
  SAT: "Saturday",
};

// ── Subject types ──────────────────────────────────────────────
export const SUBJECT_TYPES = ["THEORY", "PRACTICAL", "TUTORIAL"];

// ── Room types ─────────────────────────────────────────────────
export const ROOM_TYPES = [
  "CLASSROOM",
  "COMPUTER_LAB",
  "PHYSICS_LAB",
  "DRAWING_HALL",
  "SEMINAR_HALL",
];

// ── Wizard step metadata ───────────────────────────────────────
export const STEP_META = [
  { id: 1, label: "Grid Config",      sub: "Days & time slots",         icon: "Grid"     },
  { id: 2, label: "Master Data",      sub: "Rooms, subjects & faculty",  icon: "Database" },
  { id: 3, label: "Workload Mapping", sub: "Faculty → Subject → Section",icon: "Link"     },
  { id: 4, label: "Generate",         sub: "Constraints & output",       icon: "Sliders"  },
];

// ── Step descriptions (shown in the wizard card) ───────────────
export const STEP_DESCS = [
  "Set up working days and daily time slots with fixed lunch periods.",
  "Add rooms, subjects, faculty members, and class sections (A, B, C…).",
  "Map faculty to subjects per section — assign multiple faculty & set joint classes.",
  "Configure scheduling constraints and generate separate timetables for all sections.",
];
