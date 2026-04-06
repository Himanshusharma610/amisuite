import { Icon } from "./Icon";
import { M, M2, GOLD, GOLD2 } from "../../constants/theme";

// ── Button ─────────────────────────────────────────────────────
export function Btn({ children, onClick, variant = "primary", size = "md", disabled, className = "" }) {
  const sizes = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-4 py-2 text-sm",
    lg: "px-6 py-2.5 text-sm",
  };
  const base = `inline-flex items-center gap-1.5 font-semibold rounded-lg transition-all active:scale-95
    disabled:opacity-50 disabled:cursor-not-allowed select-none ${sizes[size]} ${className}`;

  if (variant === "primary")
    return (
      <button onClick={onClick} disabled={disabled} className={base}
        style={{ background: `linear-gradient(135deg,${M} 0%,${M2} 100%)`, color: "white", border: `1px solid ${M}` }}>
        {children}
      </button>
    );

  if (variant === "danger")
    return (
      <button onClick={onClick} disabled={disabled}
        className={`${base} bg-red-50 text-red-600 border border-red-200 hover:bg-red-100`}>
        {children}
      </button>
    );

  if (variant === "gold")
    return (
      <button onClick={onClick} disabled={disabled} className={base}
        style={{ background: `linear-gradient(135deg,${GOLD} 0%,${GOLD2} 100%)`, color: M, border: `1px solid ${GOLD}` }}>
        {children}
      </button>
    );

  return (
    <button onClick={onClick} disabled={disabled}
      className={`${base} bg-white border border-slate-200 text-slate-700 hover:bg-slate-50`}>
      {children}
    </button>
  );
}

// ── Text Input ─────────────────────────────────────────────────
export function Inp({ value, onChange, placeholder, type = "text", className = "" }) {
  return (
    <input
      type={type}
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 shadow-sm
        focus:outline-none focus:ring-2 focus:ring-yellow-300 ${className}`}
    />
  );
}

// ── Select Dropdown ────────────────────────────────────────────
export function Sel({ value, onChange, options, placeholder }) {
  return (
    <div className="relative">
      <select
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 py-2 pr-8 text-sm text-slate-700 shadow-sm focus:outline-none"
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      <Icon.ChevDown className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
    </div>
  );
}

// ── Toggle Switch ──────────────────────────────────────────────
export function Tog({ checked, value, onChange, label }) {
  const isOn = checked ?? value ?? false;
  return (
    <label className="flex cursor-pointer items-center gap-2 select-none">
      <div
        onClick={() => onChange(!isOn)}
        className="relative h-5 w-9 rounded-full transition-colors"
        style={{ background: isOn ? M : "#E2E8F0" }}
      >
        <span className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-4" : ""}`} />
      </div>
      <span className="text-sm text-slate-700">{label}</span>
    </label>
  );
}

// ── Table Header Cell ──────────────────────────────────────────
export function TH({ children }) {
  return <th className="px-3 py-3 text-left">{children}</th>;
}

// ── Table Data Cell ────────────────────────────────────────────
export function TD({ children }) {
  return <td className="px-3 py-2">{children}</td>;
}
