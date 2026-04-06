/**
 * SEATING ARRANGEMENT ALGORITHM
 * ─────────────────────────────────────────────────────────────
 * Step 1 — CLASSROOM ALLOCATION
 *   • Sort classrooms by capacity descending
 *   • Fill rooms greedily; overflow spills to next room
 *   • If last room utilisation < 60%, merge back into previous room
 *     by reducing previous room's count and removing last room
 *
 * Step 2 — STUDENT MIXING
 *   • Group students by (branch + year)
 *   • Interleave groups round-robin so adjacent benches differ
 *     in branch/year (reduces copying)
 *   • Priority: different branch first, different year second
 *
 * Step 3 — BENCH ASSIGNMENT
 *   • Each room has N benches of capacity C
 *   • Walk the mixed list; fill bench seats left→right
 *   • Last bench may have < C students (partial bench)
 *
 * Step 4 — OVERFLOW GUARD
 *   • Hard check: if room capacity exceeded → push to next room
 *   • Validate: roll numbers unique, subject not null
 */

// ── Helpers ──────────────────────────────────────────────────
function groupBy(arr, keyFn) {
  const map = {};
  arr.forEach((item) => {
    const k = keyFn(item);
    if (!map[k]) map[k] = [];
    map[k].push(item);
  });
  return map;
}

function interleave(groups) {
  // Round-robin across groups for maximum mixing
  const queues = Object.values(groups).map((g) => [...g]);
  const result = [];
  let i = 0;
  while (queues.some((q) => q.length > 0)) {
    const q = queues[i % queues.length];
    if (q.length > 0) result.push(q.shift());
    i++;
  }
  return result;
}

// ── Validation ───────────────────────────────────────────────
export function validateSeatingInput(students, classrooms) {
  const errors = [];
  const rollSet = new Set();

  students.forEach((s, idx) => {
    if (!s.rollNo?.trim())   errors.push(`Row ${idx+1}: Roll number is required`);
    else if (rollSet.has(s.rollNo.trim().toUpperCase()))
      errors.push(`Duplicate roll number: ${s.rollNo}`);
    else rollSet.add(s.rollNo.trim().toUpperCase());
    if (!s.subjectCode?.trim()) errors.push(`Row ${idx+1}: Subject must not be empty`);
  });

  classrooms.forEach((c, idx) => {
    if (!c.capacity || Number(c.capacity) <= 0)
      errors.push(`Classroom "${c.name}" capacity must be > 0`);
    if (!c.benches || Number(c.benches) <= 0)
      errors.push(`Classroom "${c.name}" benches must be > 0`);
    if (!c.benchCapacity || Number(c.benchCapacity) <= 0)
      errors.push(`Classroom "${c.name}" bench capacity must be > 0`);
  });

  return errors;
}

// ── Main scheduler ────────────────────────────────────────────
export function generateSeatingPlan(students, classrooms, examInfo = {}) {
  // 1. Validate
  const errors = validateSeatingInput(students, classrooms);
  if (errors.length) return { success: false, errors, rooms: [] };

  // 2. Normalise
  const norm = students.map((s) => ({
    ...s,
    rollNo:      s.rollNo.trim().toUpperCase(),
    branch:      (s.branch || "GEN").trim().toUpperCase(),
    year:        String(s.year || "1"),
    subjectCode: s.subjectCode.trim().toUpperCase(),
  }));

  // 3. Mix students: interleave by (branch-year) group
  const groups   = groupBy(norm, (s) => `${s.branch}-${s.year}`);
  const mixed    = interleave(groups);

  // 4. Sort classrooms by capacity descending
  const rooms    = [...classrooms]
    .filter((c) => Number(c.capacity) > 0)
    .sort((a, b) => Number(b.capacity) - Number(a.capacity))
    .map((c) => ({ ...c, capacity: Number(c.capacity), benches: Number(c.benches), benchCapacity: Number(c.benchCapacity) }));

  if (rooms.length === 0) return { success: false, errors: ["No valid classrooms"], rooms: [] };

  // 5. Classroom allocation — fill greedily
  let pointer     = 0;
  const allocated = []; // { room, students[] }

  for (const room of rooms) {
    if (pointer >= mixed.length) break;
    const chunk = mixed.slice(pointer, pointer + room.capacity);
    pointer    += chunk.length;
    allocated.push({ room, students: chunk });
  }

  // Remaining students → warn (overflow)
  const overflow = pointer < mixed.length ? mixed.slice(pointer) : [];

  // 6. Utilisation optimisation — merge if < 60%
  for (let i = allocated.length - 1; i >= 1; i--) {
    const cur  = allocated[i];
    const util = cur.students.length / cur.room.capacity;
    if (util < 0.6) {
      const prev     = allocated[i - 1];
      const combined = prev.students.length + cur.students.length;
      if (combined <= prev.room.capacity) {
        prev.students = [...prev.students, ...cur.students];
        allocated.splice(i, 1);
      }
    }
  }

  // 7. Assign benches inside each room
  const result = allocated.map(({ room, students }) => {
    const bc     = room.benchCapacity;
    const benches = [];
    for (let i = 0; i < students.length; i += bc) {
      benches.push({
        benchNo:  Math.floor(i / bc) + 1,
        seats:    students.slice(i, i + bc),
        isFull:   students.slice(i, i + bc).length === bc,
      });
    }

    return {
      roomName:      room.name,
      roomCapacity:  room.capacity,
      totalBenches:  room.benches,
      benchCapacity: bc,
      studentsCount: students.length,
      utilisation:   Math.round((students.length / room.capacity) * 100),
      benches,
    };
  });

  // 8. Build log
  const log = [
    `✅ ${mixed.length} students distributed across ${result.length} room(s)`,
    ...result.map((r) => `  📋 ${r.roomName}: ${r.studentsCount}/${r.roomCapacity} (${r.utilisation}% used) — ${r.benches.length} benches`),
    overflow.length ? `⚠️  ${overflow.length} student(s) could not be seated (add more classrooms)` : "",
  ].filter(Boolean).join("\n");

  return {
    success:  true,
    errors:   [],
    rooms:    result,
    overflow,
    log,
    examInfo,
    generatedAt: new Date().toISOString(),
  };
}
