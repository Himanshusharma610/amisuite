// ── Default seed data loaded on first launch ───────────────────

export const seedGrid = {
  workingDays: ["MON", "TUE", "WED", "THU", "FRI"],
  slots: [
    { id: 1, slotIndex: 0, label: "9:00 – 9:55",   isBreak: false },
    { id: 2, slotIndex: 1, label: "10:00 – 10:55",  isBreak: false },
    { id: 3, slotIndex: 2, label: "11:00 – 11:55",  isBreak: false },
    { id: 4, slotIndex: 3, label: "12:00 – 12:30",  isBreak: true,  breakLabel: "Lunch Break" },
    { id: 5, slotIndex: 4, label: "12:30 – 1:00",   isBreak: true,  breakLabel: "Lunch Break" },
    { id: 6, slotIndex: 5, label: "1:00 – 1:55",    isBreak: false },
    { id: 7, slotIndex: 6, label: "2:00 – 2:55",    isBreak: false },
    { id: 8, slotIndex: 7, label: "3:00 – 3:55",    isBreak: false },
  ],
};

export const seedRooms = [
  { id: 1, roomNo: "A-101",    type: "CLASSROOM",    capacity: 60 },
  { id: 2, roomNo: "A-102",    type: "CLASSROOM",    capacity: 60 },
  { id: 3, roomNo: "A-201",    type: "CLASSROOM",    capacity: 60 },
  { id: 4, roomNo: "CS-Lab-1", type: "COMPUTER_LAB", capacity: 30 },
  { id: 5, roomNo: "CS-Lab-2", type: "COMPUTER_LAB", capacity: 30 },
];

export const seedSubjects = [
  { id: 1, code: "CSE301", name: "Data Structures & Algorithms", type: "THEORY",    weeklyHours: 3 },
  { id: 2, code: "CSE302", name: "Database Management Systems",  type: "THEORY",    weeklyHours: 3 },
  { id: 3, code: "CSE303", name: "Operating Systems",            type: "THEORY",    weeklyHours: 4 },
  { id: 4, code: "CSE304", name: "DBMS Lab",                     type: "PRACTICAL", weeklyHours: 2 },
  { id: 5, code: "CSE305", name: "DS Lab",                       type: "PRACTICAL", weeklyHours: 2 },
];

export const seedTeachers = [
  { id: 1, name: "Dr. Anand Kumar",   shortCode: "AK", maxWeeklyHours: 20, subjectIds: [1,2], availability: { MON:[0,1,2,5,6,7], TUE:[0,1,2,5,6,7], WED:[0,1,2,5],     THU:[0,1,2,5,6,7], FRI:[0,1,2,5,6] } },
  { id: 2, name: "Dr. Meera Sharma",  shortCode: "MS", maxWeeklyHours: 20, subjectIds: [2,3], availability: { MON:[0,1,2,5,6,7], TUE:[0,1,2,5,6,7], WED:[0,1,2,5,6,7], THU:[0,1,2,5,6,7], FRI:[0,1,2,5,6,7] } },
  { id: 3, name: "Prof. Ravi Patel",  shortCode: "RP", maxWeeklyHours: 18, subjectIds: [3],   availability: { MON:[0,1,5,6],     TUE:[1,2,5,6],     WED:[0,1,5,6],     THU:[0,1,5,6],     FRI:[0,1,5,6] } },
  { id: 4, name: "Dr. Sunita Verma",  shortCode: "SV", maxWeeklyHours: 20, subjectIds: [4,5], availability: { MON:[0,1,2,5,6,7], TUE:[0,1,2,5,6,7], WED:[0,1,2,5,6,7], THU:[0,1,2,5,6,7], FRI:[0,1,2,5,6,7] } },
  { id: 5, name: "Prof. Neeraj Singh",shortCode: "NS", maxWeeklyHours: 18, subjectIds: [3,4,5],availability: { MON:[0,1,2,5,6],   TUE:[0,1,2,5,6],   WED:[0,1,5,6],     THU:[0,1,2,5,6],   FRI:[0,1,2,5] } },
];

export const seedClasses = [
  { id: 1, name: "B.Tech CSE – Sem 5 Sec A", section: "A", semester: 5, strength: 60, batches: [{ id: 11, label: "G1", strength: 30 }, { id: 12, label: "G2", strength: 30 }] },
  { id: 2, name: "B.Tech CSE – Sem 5 Sec B", section: "B", semester: 5, strength: 60, batches: [{ id: 21, label: "G1", strength: 30 }, { id: 22, label: "G2", strength: 30 }] },
  { id: 3, name: "B.Tech CSE – Sem 5 Sec C", section: "C", semester: 5, strength: 60, batches: [{ id: 31, label: "G1", strength: 30 }, { id: 32, label: "G2", strength: 30 }] },
];

export const seedWorkloads = [
  // Section A
  { id: 1,  teacherIds: [1],    subjectId: 1, classId: 1, batchId: null, roomId: 1, hoursPerWeek: 3, isJoint: false, jointWithClassId: null },
  { id: 2,  teacherIds: [2],    subjectId: 2, classId: 1, batchId: null, roomId: 1, hoursPerWeek: 3, isJoint: false, jointWithClassId: null },
  { id: 3,  teacherIds: [3],    subjectId: 3, classId: 1, batchId: null, roomId: 1, hoursPerWeek: 4, isJoint: false, jointWithClassId: null },
  { id: 4,  teacherIds: [4, 5], subjectId: 4, classId: 1, batchId: 11,   roomId: 4, hoursPerWeek: 2, isJoint: false, jointWithClassId: null },
  { id: 5,  teacherIds: [4],    subjectId: 5, classId: 1, batchId: 12,   roomId: 5, hoursPerWeek: 2, isJoint: false, jointWithClassId: null },
  // Section B
  { id: 6,  teacherIds: [2],    subjectId: 1, classId: 2, batchId: null, roomId: 2, hoursPerWeek: 3, isJoint: false, jointWithClassId: null },
  { id: 7,  teacherIds: [1],    subjectId: 2, classId: 2, batchId: null, roomId: 2, hoursPerWeek: 3, isJoint: false, jointWithClassId: null },
  { id: 8,  teacherIds: [5],    subjectId: 3, classId: 2, batchId: null, roomId: 2, hoursPerWeek: 4, isJoint: false, jointWithClassId: null },
  { id: 9,  teacherIds: [4],    subjectId: 4, classId: 2, batchId: 21,   roomId: 4, hoursPerWeek: 2, isJoint: false, jointWithClassId: null },
  { id: 10, teacherIds: [5],    subjectId: 5, classId: 2, batchId: 22,   roomId: 5, hoursPerWeek: 2, isJoint: false, jointWithClassId: null },
  // Section C — CSE301 is a joint class with Section A
  { id: 11, teacherIds: [1],    subjectId: 1, classId: 3, batchId: null, roomId: 3, hoursPerWeek: 3, isJoint: true,  jointWithClassId: 1 },
  { id: 12, teacherIds: [3],    subjectId: 2, classId: 3, batchId: null, roomId: 3, hoursPerWeek: 3, isJoint: false, jointWithClassId: null },
  { id: 13, teacherIds: [2],    subjectId: 3, classId: 3, batchId: null, roomId: 3, hoursPerWeek: 4, isJoint: false, jointWithClassId: null },
  { id: 14, teacherIds: [5],    subjectId: 4, classId: 3, batchId: 31,   roomId: 4, hoursPerWeek: 2, isJoint: false, jointWithClassId: null },
  { id: 15, teacherIds: [4],    subjectId: 5, classId: 3, batchId: 32,   roomId: 5, hoursPerWeek: 2, isJoint: false, jointWithClassId: null },
];

export const seedConstraints = {
  maxConsecutiveLectures:      3,
  preventTeacherClash:         true,
  preventRoomClash:            true,
  preventClassClash:           true,
  respectTeacherAvailability:  true,
  spreadSubjectsEvenly:        true,
  noLabBeforeLunch:            false,
  maxDailyHoursTeacher:        6,
};
