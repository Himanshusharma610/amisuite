/**
 * Exam Timetable Scheduler
 * Greedy algorithm with constraint satisfaction:
 * 1. Sort subjects by conflict count (most conflicted first)
 * 2. For each subject, find earliest available slot that:
 *    - Is not a holiday
 *    - Is not a weekend (if disallowed)
 *    - Respects minimum gap from previous exam for conflicting subjects
 *    - Doesn't double-book a slot (if same-day disallowed)
 * 3. Assign and mark conflicts
 */

function dateRange(start, end) {
  const dates = [];
  const cur = new Date(start);
  const fin = new Date(end);
  while (cur <= fin) {
    dates.push(cur.toISOString().slice(0, 10));
    cur.setDate(cur.getDate() + 1);
  }
  return dates;
}

function dayOfWeek(dateStr) {
  return new Date(dateStr).getDay(); // 0=Sun,6=Sat
}

function addDays(dateStr, n) {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

function dateDiff(a, b) {
  return Math.abs((new Date(a) - new Date(b)) / 86400000);
}

export function runExamScheduler(subjects, slots, constraints, conflictGroups) {
  const {
    startDate,
    endDate,
    minGapDays      = 1,
    allowSameDay    = false,
    allowWeekends   = false,
    holidays        = [],
  } = constraints;

  const holidaySet = new Set(holidays);
  const log        = [];
  const scheduled  = []; // { subjectId, date, slotIndex, slotLabel }

  // Build conflict map: subjectId → Set of conflicting subjectIds
  const conflictMap = {};
  subjects.forEach((s) => { conflictMap[String(s.id)] = new Set(); });
  conflictGroups.forEach((g) => {
    g.subjectIds.forEach((a) => {
      g.subjectIds.forEach((b) => {
        if (a !== b) {
          conflictMap[String(a)] = conflictMap[String(a)] || new Set();
          conflictMap[String(a)].add(String(b));
        }
      });
    });
  });

  // Sort subjects: most conflicts first
  const sorted = [...subjects].sort(
    (a, b) => (conflictMap[String(b.id)]?.size || 0) - (conflictMap[String(a.id)]?.size || 0)
  );

  const allDates = dateRange(startDate, endDate);

  // Helper: is date valid?
  const isValid = (date) => {
    if (holidaySet.has(date)) return false;
    const dow = dayOfWeek(date);
    if (!allowWeekends && (dow === 0 || dow === 6)) return false;
    return true;
  };

  // Helper: does placing subject on date+slot violate gap/conflict constraints?
  const canPlace = (subj, date, slotIdx) => {
    const sid = String(subj.id);
    const conflicts = conflictMap[sid] || new Set();

    for (const placed of scheduled) {
      const pid = String(placed.subjectId);

      // Same subject already placed
      if (pid === sid) return false;

      // Conflicting subject: must respect minGapDays
      if (conflicts.has(pid)) {
        if (dateDiff(date, placed.date) < minGapDays) return false;
        if (date === placed.date) return false;
      }

      // Same day: if not allowed, no two exams on same date
      if (!allowSameDay && placed.date === date) return false;

      // Same slot same day: never allowed
      if (placed.date === date && placed.slotIndex === slotIdx) return false;
    }
    return true;
  };

  // Main scheduling loop
  for (const subj of sorted) {
    let placed = false;
    for (const date of allDates) {
      if (!isValid(date)) continue;
      for (let si = 0; si < slots.length; si++) {
        if (canPlace(subj, date, si)) {
          scheduled.push({
            subjectId:  subj.id,
            subjectCode:subj.code,
            subjectName:subj.name,
            examType:   subj.examType,
            duration:   subj.duration,
            date,
            slotIndex:  si,
            slotLabel:  slots[si].label,
            slotStart:  slots[si].start,
            slotEnd:    slots[si].end,
          });
          log.push(`✅ ${subj.code} → ${date} | ${slots[si].label}`);
          placed = true;
          break;
        }
      }
      if (placed) break;
    }
    if (!placed) {
      log.push(`⚠️  ${subj.code} — could not be scheduled (relax constraints)`);
    }
  }

  // Sort result by date then slot
  scheduled.sort((a, b) =>
    a.date.localeCompare(b.date) || a.slotIndex - b.slotIndex
  );

  return { scheduled, log: log.join("\n") };
}
