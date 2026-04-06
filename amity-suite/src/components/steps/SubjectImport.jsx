import { useState } from "react";
import { Btn } from "../ui/Primitives";
import { Icon } from "../ui/Icon";
import { M, GOLD, GOLD2, LIGHT } from "../../constants/theme";

// ── Lazy-load SheetJS (shared cache with TeacherImport) ───────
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

// ── Type badge color ──────────────────────────────────────────
const TYPE_STYLE = {
  THEORY:    { bg: "#DBEAFE", color: "#1E40AF", border: "#93C5FD" },
  PRACTICAL: { bg: "#FEF3C7", color: "#92400E", border: "#FCD34D" },
  TUTORIAL:  { bg: "#D1FAE5", color: "#065F46", border: "#6EE7B7" },
};

// ── Parse Excel → subject objects ─────────────────────────────
function parseSubjectsFromExcel(workbook) {
  const XLSX = window._XLSX_;

  // Prefer "Subjects" sheet, fallback to first
  const sheetName = workbook.SheetNames.includes("Subjects")
    ? "Subjects"
    : workbook.SheetNames[0];

  const rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { defval: "", range: 1 });

  const VALID_TYPES = ["THEORY", "PRACTICAL", "TUTORIAL"];
  const subjects  = [];
  const warnings  = [];

  rows.forEach((row, idx) => {
    const code  = String(row["Subject Code *"] || row["Subject Code"] || row["Code"] || "").trim().toUpperCase();
    const name  = String(row["Subject Name *"] || row["Subject Name"] || row["Name"] || "").trim();
    const typeRaw = String(row["Type *"] || row["Type"] || "THEORY").trim().toUpperCase();
    const hrs   = Number(row["Weekly Hours *"] || row["Weekly Hours"] || row["Hrs/Wk"] || 3);

    if (!code && !name) return; // skip blank rows

    if (!code) { warnings.push(`Row ~${idx + 3}: Subject Code missing — skip kar diya.`); return; }
    if (!name) { warnings.push(`Row ~${idx + 3} (${code}): Subject Name missing — skip kar diya.`); return; }

    const type = VALID_TYPES.includes(typeRaw) ? typeRaw : "THEORY";
    if (!VALID_TYPES.includes(typeRaw) && typeRaw) {
      warnings.push(`Row ~${idx + 3} (${code}): Type "${typeRaw}" invalid — "THEORY" set kar diya.`);
    }

    subjects.push({
      id:          Date.now() + idx * 11,
      code,
      name,
      type,
      weeklyHours: isNaN(hrs) || hrs <= 0 ? 3 : hrs,
    });
  });

  // Duplicate code check
  const seen = new Set();
  subjects.forEach((s) => {
    if (seen.has(s.code)) warnings.push(`Subject code "${s.code}" duplicate hai — dono import honge.`);
    seen.add(s.code);
  });

  return { subjects, warnings };
}

// ── SubjectImport Modal ───────────────────────────────────────
export function SubjectImport({ onClose, onApply }) {
  const [stage,       setStage]       = useState("upload");
  const [parsed,      setParsed]      = useState(null);
  const [warnings,    setWarnings]    = useState([]);
  const [error,       setError]       = useState("");
  const [loading,     setLoading]     = useState(false);
  const [replaceMode, setReplaceMode] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true); setError("");
    try {
      await loadSheetJS();
      const buf    = await file.arrayBuffer();
      const wb     = window._XLSX_.read(buf, { type: "array" });
      const result = parseSubjectsFromExcel(wb);
      if (result.subjects.length === 0) {
        setError("❌ Koi valid subject nahi mila. Template format check karein."); setLoading(false); return;
      }
      setParsed(result.subjects); setWarnings(result.warnings); setStage("preview");
    } catch (ex) {
      setError("❌ " + ex.message);
    } finally { setLoading(false); }
  };

  const handleApply = () => { onApply(parsed, replaceMode); onClose(); };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.55)" }}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] flex flex-col"
        style={{ border: `2px solid ${GOLD}` }}>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 rounded-t-2xl flex-shrink-0"
          style={{ background: `linear-gradient(135deg,${M} 0%,#4A0D0D 100%)` }}>
          <div className="flex items-center gap-3">
            <Icon.Upload className="h-5 w-5 flex-shrink-0" style={{ color: GOLD2 }} />
            <div>
              <div className="text-white font-black text-base">Import Subjects from Excel</div>
              <div className="text-[11px]" style={{ color: GOLD2 }}>.xlsx file se subject data import karein</div>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10 transition-colors">
            <Icon.X className="h-5 w-5 text-white" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto flex-1 p-5 space-y-4">

          {/* ── UPLOAD ── */}
          {stage === "upload" && (
            <div className="space-y-4">
              <label className="block cursor-pointer">
                <div className="rounded-xl border-2 border-dashed border-slate-200 p-8 text-center
                  hover:border-yellow-400 hover:bg-yellow-50 transition-all" style={{ background: "#F8FAFC" }}>
                  <Icon.Upload className="h-10 w-10 mx-auto mb-3 text-slate-300" />
                  <p className="text-sm font-semibold text-slate-600 mb-1">Excel file choose karein</p>
                  <p className="text-xs text-slate-400 mb-4">.xlsx format · Template format follow karein</p>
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
                <div className="rounded-xl p-3 text-sm bg-red-50 border border-red-200 text-red-700">{error}</div>
              )}

              {/* Format guide */}
              <div className="rounded-xl p-4 space-y-2" style={{ background: LIGHT, border: `1px solid ${GOLD}50` }}>
                <p className="text-xs font-black uppercase tracking-wider" style={{ color: M }}>📋 Required Columns</p>
                {[
                  ["Subject Code *",  "Unique code — e.g. CSE301"],
                  ["Subject Name *",  "Full subject name — e.g. Data Structures & Algorithms"],
                  ["Type *",          "THEORY / PRACTICAL / TUTORIAL"],
                  ["Weekly Hours *",  "Number — e.g. 3 or 4"],
                ].map(([col, desc]) => (
                  <div key={col} className="flex gap-2 text-xs">
                    <span className="font-black flex-shrink-0 w-32" style={{ color: M }}>{col}</span>
                    <span className="text-slate-500">{desc}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── PREVIEW ── */}
          {stage === "preview" && parsed && (
            <div className="space-y-4">
              {/* Success */}
              <div className="flex items-center gap-2 rounded-xl p-3 bg-green-50 border border-green-200">
                <Icon.Check className="h-5 w-5 text-green-600 flex-shrink-0" />
                <span className="text-sm font-semibold text-green-700">
                  {parsed.length} subjects parsed successfully!
                </span>
              </div>

              {/* Warnings */}
              {warnings.length > 0 && (
                <div className="rounded-xl p-3 bg-amber-50 border border-amber-200 space-y-1">
                  <p className="text-xs font-black text-amber-700 uppercase tracking-wide">
                    ⚠️ {warnings.length} Warning{warnings.length > 1 ? "s" : ""}
                  </p>
                  {warnings.map((w, i) => <p key={i} className="text-xs text-amber-700">• {w}</p>)}
                </div>
              )}

              {/* Preview table */}
              <div className="rounded-xl border border-slate-200 overflow-hidden">
                <div className="px-3 py-2 text-xs font-black uppercase tracking-wider text-white" style={{ background: M }}>
                  👁️ Preview — {parsed.length} Subjects
                </div>
                <div className="max-h-56 overflow-y-auto divide-y divide-slate-100">
                  {parsed.map((s, i) => {
                    const ts = TYPE_STYLE[s.type] || TYPE_STYLE.THEORY;
                    return (
                      <div key={i} className="px-3 py-2.5 flex items-center gap-3 hover:bg-slate-50">
                        {/* Code badge */}
                        <span className="flex-shrink-0 rounded-lg px-2 py-1 text-xs font-black border"
                          style={{ background: ts.bg, color: ts.color, borderColor: ts.border }}>
                          {s.code}
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-slate-800 truncate">{s.name}</p>
                          <p className="text-xs text-slate-400">{s.weeklyHours} hrs/week</p>
                        </div>
                        {/* Type chip */}
                        <span className="flex-shrink-0 rounded-lg px-2 py-1 text-[10px] font-black border"
                          style={{ background: ts.bg, color: ts.color, borderColor: ts.border }}>
                          {s.type}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Replace / Append toggle */}
              <div className="rounded-xl border border-slate-200 p-3">
                <p className="text-xs font-black uppercase tracking-wider mb-2" style={{ color: M }}>Import Mode</p>
                <div className="flex gap-2">
                  {[
                    { val: false, label: "➕ Append",  desc: "Existing subjects rakhenge, naye add honge" },
                    { val: true,  label: "🔄 Replace", desc: "Existing subjects hatenge, sirf imported aayenge" },
                  ].map(({ val, label, desc }) => (
                    <button key={String(val)} onClick={() => setReplaceMode(val)}
                      className="flex-1 rounded-lg p-2.5 text-left border-2 transition-all"
                      style={{
                        borderColor: replaceMode === val ? (val ? "#EF4444" : M) : "#E2E8F0",
                        background:  replaceMode === val ? (val ? "#FEF2F2" : `${M}10`) : "white",
                      }}>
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

        {/* Footer */}
        <div className="px-5 py-4 border-t border-slate-100 flex justify-between items-center flex-shrink-0">
          <Btn variant="secondary"
            onClick={stage === "preview" ? () => { setStage("upload"); setParsed(null); setWarnings([]); } : onClose}>
            {stage === "preview" ? "← Back" : "Cancel"}
          </Btn>
          {stage === "preview" && parsed && (
            <Btn onClick={handleApply}>
              <Icon.Check className="h-4 w-4" /> Apply — Import {parsed.length} Subjects
            </Btn>
          )}
        </div>
      </div>
    </div>
  );
}
