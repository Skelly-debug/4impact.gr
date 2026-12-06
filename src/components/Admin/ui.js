"use client";

import { AlertTriangle, ArrowDownRight, ArrowUpRight, Minus, RefreshCw } from "lucide-react";

export const cx = (...classes) => classes.filter(Boolean).join(" ");

/* ─── formatters ───────────────────────────────────────────── */

export const formatNumber = (value) =>
  value === null || value === undefined ? "—" : new Intl.NumberFormat("en-US").format(value);

export function formatDuration(seconds) {
  if (seconds === null || seconds === undefined || Number.isNaN(seconds)) return "—";
  const total = Math.round(seconds);
  if (total < 60) return `${total}s`;
  const m = Math.floor(total / 60);
  const s = total % 60;
  return s ? `${m}m ${s}s` : `${m}m`;
}

export const formatPercent = (ratio) =>
  ratio === null || ratio === undefined ? "—" : `${Math.round(ratio * 100)}%`;

/** "2026-12-06" → "06/12" */
export const shortDay = (iso) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

export const truncate = (text, max = 36) =>
  !text ? "" : text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;

/** Percentage change vs the previous period, or null when there is nothing to compare. */
export function delta(current, previous) {
  if (previous === null || previous === undefined || previous === 0) return null;
  if (current === null || current === undefined) return null;
  return ((current - previous) / previous) * 100;
}

/* ─── building blocks (kwd-dashboard style cards) ──────────── */

export function Card({ className, children }) {
  return (
    <section
      className={cx(
        "bg-white dark:bg-[#111C2E] border border-slate-200 dark:border-white/10 rounded-xl shadow-sm",
        className
      )}
    >
      {children}
    </section>
  );
}

export function CardHeader({ title, subtitle, action }) {
  return (
    <header className="flex items-start justify-between gap-4 px-5 py-4 border-b border-slate-200 dark:border-white/10">
      <div className="min-w-0">
        <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-100">{title}</h2>
        {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </header>
  );
}

const DELTA_STYLES = {
  up: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  down: "bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-300",
  flat: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
};

export function DeltaBadge({ value }) {
  if (value === null || value === undefined) return null;
  const rounded = Math.round(value * 10) / 10;
  const kind = rounded > 0 ? "up" : rounded < 0 ? "down" : "flat";
  const Icon = kind === "up" ? ArrowUpRight : kind === "down" ? ArrowDownRight : Minus;
  return (
    <span
      className={cx(
        "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-semibold",
        DELTA_STYLES[kind]
      )}
      title="Change vs the previous period"
    >
      <Icon className="h-3 w-3" />
      {Math.abs(rounded)}%
    </span>
  );
}

export function StatCard({ label, value, icon: Icon, change, hint }) {
  return (
    <Card className="px-5 py-4 relative overflow-hidden">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">{label}</p>
          <div className="mt-1.5 flex items-center gap-2.5 flex-wrap">
            <span className="text-2xl font-bold text-slate-800 dark:text-white tabular-nums">{value}</span>
            <DeltaBadge value={change} />
          </div>
          {hint && <p className="text-xs text-slate-400 mt-1">{hint}</p>}
        </div>
        {Icon && <Icon className="h-9 w-9 text-slate-200 dark:text-white/10 flex-shrink-0" strokeWidth={1.5} />}
      </div>
    </Card>
  );
}

export function RangeTabs({ value, onChange, options = [7, 30, 90] }) {
  return (
    <div
      role="tablist"
      aria-label="Date range"
      className="inline-flex rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111C2E] p-0.5"
    >
      {options.map((days) => (
        <button
          key={days}
          role="tab"
          aria-selected={value === days}
          onClick={() => onChange(days)}
          className={cx(
            "px-3 py-1.5 text-xs font-semibold rounded-md transition-colors",
            value === days
              ? "bg-[#1A9EDB] text-white shadow-sm"
              : "text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5"
          )}
        >
          {days} days
        </button>
      ))}
    </div>
  );
}

export function Spinner({ className }) {
  return (
    <div
      className={cx(
        "w-6 h-6 border-2 border-[#1A9EDB] border-t-transparent rounded-full animate-spin",
        className
      )}
    />
  );
}

export function ChartSkeleton({ height = 288 }) {
  return (
    <div className="flex items-center justify-center" style={{ height }}>
      <Spinner />
    </div>
  );
}

export function StatSkeleton() {
  return (
    <div className="bg-white dark:bg-[#111C2E] border border-slate-200 dark:border-white/10 rounded-xl px-5 py-4 h-[92px] animate-pulse" />
  );
}

export function ErrorNotice({ message, onRetry }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 px-4 py-3 text-sm text-red-800 dark:text-red-200">
      <AlertTriangle className="h-4 w-4 mt-0.5 flex-shrink-0" />
      <p className="flex-1">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 text-xs font-semibold hover:underline flex-shrink-0"
        >
          <RefreshCw className="h-3 w-3" /> Retry
        </button>
      )}
    </div>
  );
}

export function EmptyNote({ children }) {
  return <p className="px-5 py-10 text-center text-sm text-slate-400">{children}</p>;
}

/** Row with a proportional bar, used for sources / countries lists. */
export function BarRow({ label, value, max, color = "#1A9EDB" }) {
  const width = max > 0 ? Math.max(2, (value / max) * 100) : 0;
  return (
    <li className="px-5 py-2.5">
      <div className="flex items-center justify-between gap-3 text-sm mb-1.5">
        <span className="text-slate-600 dark:text-slate-200 truncate">{label || "(not set)"}</span>
        <span className="text-slate-500 dark:text-slate-300 tabular-nums font-medium">{formatNumber(value)}</span>
      </div>
      <div className="h-1.5 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${width}%`, backgroundColor: color }} />
      </div>
    </li>
  );
}
