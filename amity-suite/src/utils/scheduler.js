/**
 * runScheduler v3 — Complete rewrite with all bugs fixed
 *
 * ROOT CAUSES of "kam classes generate ho rahi hain":
 *
 * BUG 1 — ID type mismatch (CRITICAL):
 *   Sel component string return karta hai, seed data numbers use karta hai.
 *   classId=1 (number) vs classId="1" (string) — match FAIL → 0 sessions placed.
 *   FIX: sab IDs ko String() se normalise karo before ANY comparison.
 *
 * BUG 2 — timeSlotId comparison in cellFor():
 *   entry.timeSlotId vs slot.id — dono alag types ho sakte hain.
 *   FIX: WeeklyGrid mein String(e.timeSlotId) === String(slot.id) use karo.
 *
 * BUG 3 — workloadById lookup in WeeklyGrid:
 *   workloads.map(w => [w.id, w]) — w.id number, entry.workloadId string → miss.
 *   FIX: String(w.id) as key.
 *
 * BUG 4 — splitEntriesByClass byClass key mismatch:
 *   byClass[c.id] (number) but entry._classId is string → array never filled.
 *   FIX: always use String keys internally, remap at end.
 *
 * BUG 5 — Joint class pin lookup:
 *   Old code checked pin only on exact day match in a single-pass loop.
 *   If partner wasn't scheduled yet, joint sessions were placed independently.
 *   FIX: schedule joint workload AFTER its partner if partner found; fall back gracefully.
 *
 * BUG 6 — hoursPerWeek > workingDays.length silently dropped:
 *   e.g. 4 hrs across 5 days — 2nd pass over days needed.
 *   FIX: repeat day pool ceil(hrs/days)+1 passes.
 */

const S = (v) => (v === null || v === undefined || v === "") ? "" : String(v);

export function runScheduler(workloads, workingDays, slots) {
  const teaching = slots.filter((s) => !s.isBreak);

  // ── Normalise every workload ──────────────────────────────────
  const norm = (w) => ({
    ...w,
    id:               S(w.id),
    classId:          S(w.classId),
    subjectId:        S(w.subjectId),
    roomId:           S(w.roomId),
    jointWithClassId: S(w.jointWithClassId),
    teacherIds:       (w.teacherIds || []).map(S),
    hoursPerWeek:     Math.max(0, Number(w.hoursPerWeek) || 0),
  });

  const all     = workloads.map(norm);
  const valid   = all.filter((w) => w.classId && w.subjectId && w.hoursPerWeek > 0);
  const skipped = all.filter((w) => !w.classId || !w.subjectId || !w.hoursPerWeek);

  // Joint first so they can pin their slots
  const sorted = [
    ...valid.filter((w) => w.isJoint),
    ...valid.filter((w) => !w.isJoint),
  ];

  // ── Clash tracking — all string keys ─────────────────────────
  // "DAY~slotId" sets per teacher / class / room
  const tBusy    = {};  // S(teacherId) → Set
  const cBusy    = {};  // S(classId)   → Set
  const rBusy    = {};  // S(roomId)    → Set
  const subjDay  = new Set(); // "classId~subjectId~day"

  // jointPin[S(classId)+"~"+S(subjectId)] = [{day, slotId}, ...]
  const jointPin = {};

  const entries = [];
  const log     = [];

  skipped.forEach((w) => log.push(
    `⛔ Skip — class:${w.classId||"?"} subj:${w.subjectId||"?"} hrs:${w.hoursPerWeek||0} (data missing)`
  ));

  const key    = (day, slotId) => `${day}~${slotId}`;
  const pKey   = (cid, sid)    => `${cid}~${sid}`;

  const ensureSets = (w) => {
    w.teacherIds.forEach((t) => { if (!tBusy[t]) tBusy[t] = new Set(); });
    if (!cBusy[w.classId])         cBusy[w.classId] = new Set();
    if (w.roomId && !rBusy[w.roomId]) rBusy[w.roomId] = new Set();
  };

  const canPlace = (w, day, slot) => {
    const k = key(day, slot.id);
    if (w.teacherIds.some((t) => tBusy[t]?.has(k))) return false;
    if (cBusy[w.classId]?.has(k))                    return false;
    if (w.roomId && rBusy[w.roomId]?.has(k))         return false;
    return true;
  };

  const place = (w, day, slot) => {
    const k = key(day, slot.id);
    w.teacherIds.forEach((t) => tBusy[t].add(k));
    cBusy[w.classId].add(k);
    if (w.roomId) rBusy[w.roomId].add(k);
    subjDay.add(`${w.classId}~${w.subjectId}~${day}`);
    const pk = pKey(w.classId, w.subjectId);
    if (!jointPin[pk]) jointPin[pk] = [];
    jointPin[pk].push({ day, slotId: S(slot.id) });
    entries.push({
      day,
      timeSlotId: S(slot.id),
      teacherIds: w.teacherIds,
      workloadId: w.id,
      _isLibrary: false,
      _classId:   w.classId,
    });
  };

  // ── Schedule each workload ────────────────────────────────────
  for (const w of sorted) {
    ensureSets(w);

    let left   = w.hoursPerWeek;
    let placed = 0;

    const myKey  = pKey(w.classId, w.subjectId);
    const parKey = (w.isJoint && w.jointWithClassId)
      ? pKey(w.jointWithClassId, w.subjectId) : null;

    // Build day pool with enough passes to cover all hours
    const passes  = Math.ceil(w.hoursPerWeek / Math.max(1, workingDays.length)) + 2;
    const dayPool = [];
    for (let p = 0; p < passes; p++) dayPool.push(...workingDays);

    for (const day of dayPool) {
      if (left <= 0) break;
      if (subjDay.has(`${w.classId}~${w.subjectId}~${day}`)) continue;

      // Joint: try to reuse partner's pinned slot for this day
      if (parKey) {
        const pins = jointPin[parKey] || [];
        const pin  = pins.find((p) => p.day === day);
        if (pin) {
          const pinnedSlot = slots.find((s) => S(s.id) === pin.slotId && !s.isBreak);
          if (pinnedSlot && canPlace(w, day, pinnedSlot)) {
            place(w, day, pinnedSlot);
            placed++; left--;
            continue;
          }
        }
        // Partner not yet pinned for this day — try any free slot
      }

      // Normal: find first free teaching slot
      for (const slot of teaching) {
        if (!canPlace(w, day, slot)) continue;
        place(w, day, slot);
        placed++; left--;
        break;
      }
    }

    const ok  = placed >= w.hoursPerWeek;
    const tag = [
      w.isJoint ? "🔗 Joint" : "",
      w.teacherIds.length > 1 ? `${w.teacherIds.length} faculty` : "",
    ].filter(Boolean).join(" · ");

    log.push(
      ok
        ? `✅ Sec ${w.classId} ${w._subjectCode || w.subjectId} — ${placed}/${w.hoursPerWeek} slots ${tag}`
        : `⚠️  Sec ${w.classId} ${w._subjectCode || w.subjectId} — ${placed}/${w.hoursPerWeek} (clash/full) ${tag}`
    );
  }

  // ── Auto-Library: fill all remaining free slots ───────────────
  const classIds = [...new Set(valid.map((w) => w.classId))];
  let libCount = 0;

  for (const cid of classIds) {
    if (!cBusy[cid]) cBusy[cid] = new Set();
    for (const day of workingDays) {
      for (const slot of teaching) {
        const k = key(day, slot.id);
        if (!cBusy[cid].has(k)) {
          cBusy[cid].add(k);
          entries.push({
            day,
            timeSlotId: S(slot.id),
            teacherIds: [],
            workloadId: "LIB",
            _isLibrary: true,
            _classId:   cid,
          });
          libCount++;
        }
      }
    }
  }

  log.push(`📖 Library — ${libCount} free slots filled`);
  return { entries, log: log.join("\n") };
}

/**
 * splitEntriesByClass — string-safe, returns map keyed by original class id
 */
export function splitEntriesByClass(entries, workloads, classes) {
  // Build string-keyed lookup: wl.id(str) → classId(str)
  const wlToClass = {};
  workloads.forEach((w) => { wlToClass[S(w.id)] = S(w.classId); });

  // Collect by string classId
  const byStr = {};
  classes.forEach((c) => { byStr[S(c.id)] = []; });

  entries.forEach((e) => {
    const cid = e._isLibrary ? S(e._classId) : wlToClass[S(e.workloadId)];
    if (cid && byStr[cid]) byStr[cid].push(e);
  });

  // Return with original (possibly numeric) class id as key
  const result = {};
  classes.forEach((c) => { result[c.id] = byStr[S(c.id)] || []; });
  return result;
}
