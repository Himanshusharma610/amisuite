import { useState } from "react";
import { Btn } from "../ui/Primitives";
import { Icon } from "../ui/Icon";
import { M, GOLD, GOLD2, LIGHT } from "../../constants/theme";

// ── Lazy-load SheetJS from CDN ────────────────────────────────
function loadSheetJS() {
  return new Promise((resolve, reject) => {
    if (window._XLSX_) return resolve(window._XLSX_);
    const script = document.createElement("script");
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";
    script.onload  = () => { window._XLSX_ = window.XLSX; resolve(window.XLSX); };
    script.onerror = () => reject(new Error("SheetJS CDN load failed. Internet connection check karein."));
    document.head.appendChild(script);
  });
}

// ── Parse Excel → teacher objects ────────────────────────────
function parseTeachersFromExcel(workbook, existingSubjects) {
  const XLSX = window._XLSX_;

  // Try "Teachers" sheet first, else use first sheet
  const sheetName = workbook.SheetNames.includes("Teachers")
    ? "Teachers"
    : workbook.SheetNames[0];

  const ws   = workbook.Sheets[sheetName];
  // range:1 skips Row 1 (title/merged row) → Row 2 becomes header, Row 3+ becomes data
  const rows = XLSX.utils.sheet_to_json(ws, { defval: "", range: 1 });

  // Subject code → id map (for linking subjectIds)
  const subjectByCode = {};
  existingSubjects.forEach((s) => {
    subjectByCode[s.code.trim().toUpperCase()] = s.id;
  });

  const VALID_DAYS = ["MON","TUE","WED","THU","FRI","SAT"];

  const teachers = [];
  const warnings = [];

  rows.forEach((row, idx) => {
    const rowNum = idx + 3; // approximate Excel row number

    // Read columns — support both starred and non-starred headers
    const name    = String(row["Full Name *"]    || row["Full Name"]    || "").trim();
    const code    = String(row["Short Code *"]   || row["Short Code"]   || "").trim().toUpperCase();
    const maxHrs  = Number(row["Max Weekly Hours *"] || row["Max Weekly Hours"] || 18);
    const daysRaw = String(row["Available Days"] || "").trim();
    const subjRaw = String(row["Subjects Taught"]|| "").trim();

    // Skip empty / header rows
    if (!name || !code) return;

    // Parse available days
    let parsedDays = [];
    if (daysRaw) {
      parsedDays = daysRaw
        .split(",")
        .map((d) => d.trim().toUpperCase())
        .filter((d) => VALID_DAYS.includes(d));
      if (parsedDays.length === 0) {
        warnings.push(`Row ~${rowNum} (${name}): "Available Days" mein valid days nahi mile — sab days assign kar diye.`);
      }
    }
    // Default: Mon–Fri all available
    if (parsedDays.length === 0) parsedDays = ["MON","TUE","WED","THU","FRI"];

    // Build availability object: day → all slots [0..7]
    const availability = {};
    parsedDays.forEach((d) => { availability[d] = [0,1,2,3,4,5,6,7]; });

    // Parse subject codes → ids
    let subjectIds = [];
    if (subjRaw) {
      const codes = subjRaw.split(",").map((c) => c.trim().toUpperCase()).filter(Boolean);
      codes.forEach((c) => {
        if (subjectByCode[c] !== undefined) {
          subjectIds.push(subjectByCode[c]);
        } else {
          warnings.push(`Row ~${rowNum} (${name}): Subject "${c}" app mein nahi mila — skip kar diya.`);
        }
      });
    }

    teachers.push({
      id:             Date.now() + idx * 7,
      name,
      shortCode:      code,
      maxWeeklyHours: isNaN(maxHrs) ? 18 : maxHrs,
      subjectIds,
      availability,
    });
  });

  return { teachers, warnings };
}

// ── TeacherImport Modal ───────────────────────────────────────
export function TeacherImport({ onClose, onApply, existingSubjects }) {
  const [stage,    setStage]    = useState("upload");   // upload | preview | done
  const [parsed,   setParsed]   = useState(null);
  const [warnings, setWarnings] = useState([]);
  const [error,    setError]    = useState("");
  const [loading,  setLoading]  = useState(false);
  const [replaceMode, setReplaceMode] = useState(false); // true=replace, false=append

  // ── Handle file selection ─────────────────────────────────
  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    setError("");

    try {
      const XLSX  = await loadSheetJS();
      const buf   = await file.arrayBuffer();
      const wb    = XLSX.read(buf, { type: "array" });
      const result = parseTeachersFromExcel(wb, existingSubjects);

      if (result.teachers.length === 0) {
        setError("❌ Koi valid teacher data nahi mila. Template format check karein.");
        setLoading(false);
        return;
      }

      setParsed(result.teachers);
      setWarnings(result.warnings);
      setStage("preview");
    } catch (ex) {
      setError("❌ " + ex.message);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = () => {
    onApply(parsed, replaceMode);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.55)" }}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] flex flex-col"
        style={{ border: `2px solid ${GOLD}` }}>

        {/* ── Header ── */}
        <div className="flex items-center justify-between px-5 py-4 rounded-t-2xl flex-shrink-0"
          style={{ background: `linear-gradient(135deg,${M} 0%,#4A0D0D 100%)` }}>
          <div className="flex items-center gap-3">
            <Icon.Upload className="h-5 w-5 flex-shrink-0" style={{ color: GOLD2 }} />
            <div>
              <div className="text-white font-black text-base">Import Teachers from Excel</div>
              <div className="text-[11px]" style={{ color: GOLD2 }}>
                .xlsx file se faculty data import karein
              </div>
            </div>
          </div>
          <button onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 transition-colors flex-shrink-0">
            <Icon.X className="h-5 w-5 text-white" />
          </button>
        </div>

        {/* ── Body ── */}
        <div className="overflow-y-auto flex-1 p-5 space-y-4">

          {/* ── STAGE: UPLOAD ── */}
          {stage === "upload" && (
            <div className="space-y-4">
              {/* Drop zone */}
              <label className="block cursor-pointer">
                <div className="rounded-xl border-2 border-dashed border-slate-200 p-8 text-center hover:border-yellow-400 hover:bg-yellow-50 transition-all"
                  style={{ background: "#F8FAFC" }}>
                  <Icon.Upload className="h-10 w-10 mx-auto mb-3 text-slate-300" />
                  <p className="text-sm font-semibold text-slate-600 mb-1">
                    Excel file choose karein ya yahan drop karein
                  </p>
                  <p className="text-xs text-slate-400 mb-4">
                    .xlsx format · Template ke hisaab se bhara hona chahiye
                  </p>
                  <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white font-bold text-sm"
                    style={{ background: `linear-gradient(135deg,${M},#9B2335)` }}>
                    <Icon.Upload className="h-4 w-4" /> Choose File
                  </span>
                  <input type="file" accept=".xlsx,.xls" onChange={handleFile} className="hidden" />
                </div>
              </label>

              {loading && (
                <div className="flex items-center gap-2 text-sm text-slate-500 animate-pulse">
                  <Icon.Loader className="h-4 w-4 animate-spin" style={{ color: M }} />
                  Excel file parse ho rahi hai…
                </div>
              )}
              {error && (
                <div className="rounded-xl p-3 text-sm bg-red-50 border border-red-200 text-red-700">
                  {error}
                </div>
              )}

              {/* Template format guide */}
              <div className="rounded-xl p-4 space-y-2" style={{ background: LIGHT, border: `1px solid ${GOLD}50` }}>
                <p className="text-xs font-black uppercase tracking-wider" style={{ color: M }}>
                  📋 Required Columns
                </p>
                {[
                  ["Full Name *",         "Teacher ka poora naam — e.g. Dr. Anand Kumar"],
                  ["Short Code *",        "2-3 letter code — e.g. AK (timetable mein dikhega)"],
                  ["Max Weekly Hours *",  "Number — e.g. 18 or 20"],
                  ["Available Days",      "Comma-sep — MON,TUE,WED,THU,FRI (blank = sab din)"],
                  ["Subjects Taught",     "Subject codes comma-sep — e.g. CSE301,CSE302"],
                ].map(([col, desc]) => (
                  <div key={col} className="flex gap-2 text-xs">
                    <span className="font-black flex-shrink-0 w-36" style={{ color: M }}>{col}</span>
                    <span className="text-slate-500">{desc}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── STAGE: PREVIEW ── */}
          {stage === "preview" && parsed && (
            <div className="space-y-4">
              {/* Success bar */}
              <div className="flex items-center gap-2 rounded-xl p-3 bg-green-50 border border-green-200">
                <Icon.Check className="h-5 w-5 text-green-600 flex-shrink-0" />
                <span className="text-sm font-semibold text-green-700">
                  {parsed.length} teachers parsed successfully!
                </span>
              </div>

              {/* Warnings */}
              {warnings.length > 0 && (
                <div className="rounded-xl p-3 bg-amber-50 border border-amber-200 space-y-1">
                  <p className="text-xs font-black text-amber-700 uppercase tracking-wide">
                    ⚠️ {warnings.length} Warning{warnings.length > 1 ? "s" : ""}
                  </p>
                  {warnings.map((w, i) => (
                    <p key={i} className="text-xs text-amber-700">• {w}</p>
                  ))}
                </div>
              )}

              {/* Preview table */}
              <div className="rounded-xl border border-slate-200 overflow-hidden">
                <div className="px-3 py-2 text-xs font-black uppercase tracking-wider text-white"
                  style={{ background: M }}>
                  👁️ Preview — {parsed.length} Teachers
                </div>
                <div className="max-h-52 overflow-y-auto divide-y divide-slate-100">
                  {parsed.map((t, i) => {
                    const availDays = Object.keys(t.availability || {}).length;
                    const subjectCount = (t.subjectIds || []).length;
                    return (
                      <div key={i} className="px-3 py-2.5 flex items-center gap-3 hover:bg-slate-50">
                        {/* Badge */}
                        <span className="flex-shrink-0 w-9 h-9 flex items-center justify-center rounded-lg text-xs font-black text-white"
                          style={{ background: M }}>
                          {t.shortCode}
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-slate-800 truncate">{t.name}</p>
                          <p className="text-xs text-slate-400">
                            Max {t.maxWeeklyHours}h/wk &nbsp;·&nbsp;
                            {availDays} din available &nbsp;·&nbsp;
                            {subjectCount} subject{subjectCount !== 1 ? "s" : ""}
                          </p>
                        </div>
                        {/* Day chips */}
                        <div className="flex gap-0.5 flex-shrink-0">
                          {["MON","TUE","WED","THU","FRI"].map((d) => {
                            const on = (t.availability?.[d]?.length || 0) > 0;
                            return (
                              <span key={d} className="text-[8px] font-black px-1 py-0.5 rounded"
                                style={{ background: on ? `${M}20` : "#F1F5F9", color: on ? M : "#CBD5E1" }}>
                                {d[0]}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Replace / Append toggle */}
              <div className="rounded-xl border border-slate-200 p-3">
                <p className="text-xs font-black uppercase tracking-wider mb-2" style={{ color: M }}>
                  Import Mode
                </p>
                <div className="flex gap-2">
                  {[
                    { val: false, label: "➕ Append",  desc: "Existing teachers rakhenge, naye add honge" },
                    { val: true,  label: "🔄 Replace", desc: "Existing teachers hatenge, sirf imported aayenge" },
                  ].map(({ val, label, desc }) => (
                    <button
                      key={String(val)}
                      onClick={() => setReplaceMode(val)}
                      className="flex-1 rounded-lg p-2.5 text-left border-2 transition-all"
                      style={{
                        borderColor: replaceMode === val ? (val ? "#EF4444" : M) : "#E2E8F0",
                        background:  replaceMode === val ? (val ? "#FEF2F2" : `${M}10`) : "white",
                      }}
                    >
                      <p className="text-xs font-black" style={{ color: replaceMode === val ? (val ? "#EF4444" : M) : "#64748B" }}>
                        {label}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ── Footer ── */}
        <div className="px-5 py-4 border-t border-slate-100 flex justify-between items-center flex-shrink-0">
          <Btn variant="secondary"
            onClick={stage === "preview" ? () => { setStage("upload"); setParsed(null); setWarnings([]); } : onClose}>
            {stage === "preview" ? "← Back" : "Cancel"}
          </Btn>

          {stage === "preview" && parsed && (
            <Btn onClick={handleApply}>
              <Icon.Check className="h-4 w-4" />
              Apply — Import {parsed.length} Teachers
            </Btn>
          )}
        </div>
      </div>
    </div>
  );
}
