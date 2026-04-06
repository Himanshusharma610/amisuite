import { useState, useCallback } from "react";
import { runScheduler, splitEntriesByClass } from "../utils/scheduler";

/**
 * useTimetableGenerator
 *
 * Encapsulates all scheduler state and the generate handler.
 * Returns state values and the trigger function to the App component.
 */
export function useTimetableGenerator({ workloads, grid, masterData }) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [allTimetables, setAllTimetables] = useState(null); // classId → entries[]
  const [schedulerLog, setSchedulerLog] = useState("");
  const [activeTab, setActiveTab] = useState(null);

  const generate = useCallback(() => {
    setIsGenerating(true);
    setSchedulerLog("🔄 Initializing Amity scheduler…");

    setTimeout(() => {
      setSchedulerLog((prev) => prev + "\n📋 Enriching workload mappings…");

      setTimeout(() => {
        // Enrich workloads — normalise ALL ids to string + add subject meta
        const enriched = workloads.map((w) => {
          const subject = masterData.subjects.find((s) => String(s.id) === String(w.subjectId));
          return {
            ...w,
            id:               String(w.id),
            classId:          String(w.classId),
            subjectId:        String(w.subjectId),
            roomId:           w.roomId ? String(w.roomId) : null,
            jointWithClassId: w.jointWithClassId ? String(w.jointWithClassId) : null,
            teacherIds:       (w.teacherIds || []).map(String),
            _subjectCode: subject?.code ?? "?",
            _subjectType: subject?.type ?? "",
          };
        });

        const result     = runScheduler(enriched, grid.workingDays, grid.slots);
        const byClass    = splitEntriesByClass(result.entries, enriched, masterData.classes);

        setAllTimetables(byClass);
        setIsGenerating(false);
        setSchedulerLog(
          `🚀 Greedy CSP Scheduler — Amity University\n\n${result.log}\n\n` +
          `✅ ${result.entries.length} total entries scheduled across ${masterData.classes.length} section(s).`
        );
        setActiveTab(masterData.classes[0]?.id ?? null);

        setTimeout(() => {
          document.getElementById("tt-output")?.scrollIntoView({ behavior: "smooth" });
        }, 150);
      }, 1400);
    }, 600);
  }, [workloads, grid, masterData]);

  return {
    isGenerating,
    allTimetables,
    schedulerLog,
    activeTab,
    setActiveTab,
    generate,
  };
}
