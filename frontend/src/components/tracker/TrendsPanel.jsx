import React, { useMemo, useState } from "react";
import { Droplet, Pencil } from "lucide-react";
import { FLOW_FILL, FLOW_LEVEL, MOOD_EMOJI, addDays, formatDay, has, isoDate, levelColor } from "./trackerUi";

// Quick date ranges for the filter.
export const RANGES = [
  { id: "7", days: 7, key: "trRange7", fallback: "7 days" },
  { id: "30", days: 30, key: "trRange30", fallback: "30 days" },
  { id: "90", days: 90, key: "trRange90", fallback: "3 months" },
  { id: "all", days: null, key: "trRangeAll", fallback: "All" },
];

export function RangePicker({ range, onRange, startDate, endDate, onDates, t }) {
  const [custom, setCustom] = useState(range === "custom");
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        {RANGES.map((r) => (
          <button
            key={r.id}
            type="button"
            onClick={() => {
              setCustom(false);
              onRange(r.id);
            }}
            aria-pressed={range === r.id}
            className={`min-h-[40px] px-4 rounded-full text-sm font-semibold border transition ${
              range === r.id
                ? "bg-brand-700 border-brand-700 text-white"
                : "bg-white dark:bg-slate-900 border-slate-200 dark:border-white/10 text-navy-800 dark:text-slate-200 hover:border-brand-400"
            }`}
          >
            {t?.[r.key] || r.fallback}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setCustom((v) => !v)}
          aria-expanded={custom}
          className={`min-h-[40px] px-4 rounded-full text-sm font-semibold border transition ${
            range === "custom"
              ? "bg-brand-700 border-brand-700 text-white"
              : "bg-white dark:bg-slate-900 border-slate-200 dark:border-white/10 text-navy-800 dark:text-slate-200 hover:border-brand-400"
          }`}
        >
          {t?.trRangeCustom || "Custom"}
        </button>
      </div>
      {custom && (
        <div className="flex flex-wrap items-end gap-3">
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {t?.pcosStartDate || "From"}
            <input
              type="date"
              value={startDate}
              onChange={(e) => onDates(e.target.value, endDate)}
              className="mt-1 block min-h-[40px] rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 px-3 text-sm text-navy-900 dark:text-white dark:[color-scheme:dark]"
            />
          </label>
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {t?.pcosEndDate || "To"}
            <input
              type="date"
              value={endDate}
              onChange={(e) => onDates(startDate, e.target.value)}
              className="mt-1 block min-h-[40px] rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 px-3 text-sm text-navy-900 dark:text-white dark:[color-scheme:dark]"
            />
          </label>
        </div>
      )}
    </div>
  );
}

export function KpiTiles({ kpis, logs, t }) {
  const tiles = [
    { label: t?.pcosKpiPain || "Avg pain", value: has(kpis.avgPain) ? `${kpis.avgPain}` : "—", unit: "/10", tone: "from-rose-50 to-white dark:from-rose-500/15 dark:to-slate-900 text-rose-700 dark:text-rose-200" },
    { label: t?.pcosKpiFatigue || "Avg fatigue", value: has(kpis.avgFatigue) ? `${kpis.avgFatigue}` : "—", unit: "/10", tone: "from-amber-50 to-white dark:from-amber-500/15 dark:to-slate-900 text-amber-700 dark:text-amber-200" },
    { label: t?.pcosKpiSleep || "Avg sleep", value: has(kpis.avgSleep) ? `${kpis.avgSleep}` : "—", unit: "h", tone: "from-sky-50 to-white dark:from-sky-500/15 dark:to-slate-900 text-sky-700 dark:text-sky-200" },
    { label: t?.trBleedingDays || "Bleeding days", value: `${kpis.bleedingDays ?? 0}`, unit: "", tone: "from-pink-50 to-white dark:from-pink-500/15 dark:to-slate-900 text-pink-700 dark:text-pink-200" },
  ];
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {tiles.map((tile) => (
        <div key={tile.label} className={`rounded-3xl bg-gradient-to-br ${tile.tone} border border-slate-200/70 dark:border-white/10 p-4 print:border-slate-300`}>
          <p className="text-xs font-semibold opacity-80">{tile.label}</p>
          <p className="mt-1 text-3xl font-extrabold tabular-nums text-navy-900 dark:text-white">
            {tile.value}
            <span className="text-base font-bold text-slate-400">{tile.value !== "—" ? tile.unit : ""}</span>
          </p>
        </div>
      ))}
      <p className="col-span-full text-xs text-slate-500 dark:text-slate-400">
        {(t?.trBasedOn || "Based on {n} logged days.").replace("{n}", logs.length)}
      </p>
    </div>
  );
}

/** Last 5 weeks as a calendar: pink = bleeding (darker = heavier), dot = pain. Tap a day for details. */
export function CycleCalendar({ logs, onEdit, onLogDay, t, language }) {
  const byDate = useMemo(() => Object.fromEntries(logs.map((l) => [l.logDate, l])), [logs]);
  const today = isoDate();
  const [selected, setSelected] = useState(today);
  // Start on a Monday so weeks line up.
  const start = useMemo(() => {
    const first = addDays(today, -34);
    const [y, m, d] = first.split("-").map(Number);
    const dow = (new Date(y, m - 1, d).getDay() + 6) % 7;
    return addDays(first, -dow);
  }, [today]);
  const days = [];
  for (let iso = start; iso <= today; iso = addDays(iso, 1)) days.push(iso);
  const weekdays = Array.from({ length: 7 }, (_, i) => formatDay(addDays(start, i), language, { weekday: "short" }));
  const sel = byDate[selected];

  return (
    <section className="rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-slate-900 p-4 sm:p-6 print:hidden">
      <div className="flex flex-wrap items-end justify-between gap-2 mb-4">
        <div>
          <h3 className="text-base font-bold text-navy-900 dark:text-white">{t?.trCalendarTitle || "Last 5 weeks"}</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">{t?.trCalendarHint || "Tap a day to see or edit it."}</p>
        </div>
        <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-pink-400" />{t?.trLegendBleeding || "Bleeding"}</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-rose-600" />{t?.trLegendPain || "Pain"}</span>
        </div>
      </div>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:items-start">
      <div className="grid grid-cols-7 gap-1.5">
        {weekdays.map((w, i) => (
          <span key={i} className="truncate text-center text-[11px] font-semibold text-slate-400">{w}</span>
        ))}
        {days.map((iso) => {
          const log = byDate[iso];
          const flow = log?.menstrualFlow ? FLOW_LEVEL[log.menstrualFlow] ?? 0 : null;
          const isSel = iso === selected;
          return (
            <button
              key={iso}
              type="button"
              onClick={() => setSelected(iso)}
              aria-pressed={isSel}
              aria-label={formatDay(iso, language, { weekday: "long", day: "numeric", month: "long" })}
              className={`relative h-11 sm:h-12 rounded-xl text-xs sm:text-sm font-semibold tabular-nums transition motion-safe:active:scale-95 ${
                flow !== null ? FLOW_FILL[flow] : log ? "bg-slate-100 dark:bg-white/5" : "bg-transparent border border-dashed border-slate-200 dark:border-white/10"
              } ${flow >= 3 ? "text-white" : "text-navy-800 dark:text-slate-200"} ${isSel ? "ring-2 ring-brand-500 ring-offset-2 ring-offset-white dark:ring-offset-slate-900" : ""} ${iso === today ? "font-extrabold" : ""}`}
            >
              {Number(iso.slice(8))}
              {has(log?.painLevel) && log.painLevel > 0 && (
                <span
                  aria-hidden="true"
                  className={`absolute bottom-1 left-1/2 -translate-x-1/2 rounded-full ${levelColor(log.painLevel, 10).split(" ")[0]} ${log.painLevel >= 7 ? "w-2 h-2" : "w-1.5 h-1.5"}`}
                />
              )}
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl bg-slate-50 dark:bg-white/5 p-4 motion-safe:animate-msg-in" key={selected}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-bold text-navy-900 dark:text-white">
            {formatDay(selected, language, { weekday: "long", day: "numeric", month: "long" })}
          </p>
          {sel ? (
            <button type="button" onClick={() => onEdit(sel)} className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-full text-sm font-semibold text-brand-700 dark:text-brand-300 hover:bg-brand-50 dark:hover:bg-white/10">
              <Pencil className="w-4 h-4" aria-hidden="true" />
              {t?.pcosEdit || "Edit"}
            </button>
          ) : (
            <button type="button" onClick={() => onLogDay(selected)} className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-full bg-brand-700 text-white text-sm font-semibold hover:bg-brand-800">
              {t?.trLogThisDay || "Log this day"}
            </button>
          )}
        </div>
        {sel ? <EntryChips log={sel} t={t} className="mt-2" /> : (
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t?.trNothingLogged || "Nothing logged for this day."}</p>
        )}
      </div>
      </div>
    </section>
  );
}

export function EntryChips({ log, t, className = "" }) {
  const chip = "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold";
  return (
    <div className={`flex flex-wrap gap-1.5 ${className}`}>
      {log.menstrualFlow && log.menstrualFlow !== "None" && (
        <span className={`${chip} bg-pink-100 text-pink-800 dark:bg-pink-500/20 dark:text-pink-100`}>
          <Droplet className="w-3.5 h-3.5" fill="currentColor" aria-hidden="true" />
          {t?.[`flow${log.menstrualFlow}`] || log.menstrualFlow}
        </span>
      )}
      {has(log.painLevel) && (
        <span className={`${chip} ${levelColor(log.painLevel, 10)}`}>
          {t?.pcosColPain || "Pain"} {log.painLevel}/10
        </span>
      )}
      {has(log.fatigueLevel) && (
        <span className={`${chip} bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-100`}>
          {t?.pcosColFatigue || "Fatigue"} {log.fatigueLevel}/10
        </span>
      )}
      {has(log.sleepHours) && (
        <span className={`${chip} bg-sky-100 text-sky-900 dark:bg-sky-500/20 dark:text-sky-100`}>
          {t?.pcosColSleep || "Sleep"} {Number(log.sleepHours).toFixed(1)}h
        </span>
      )}
      {log.mood && (
        <span className={`${chip} bg-brand-100 text-brand-900 dark:bg-brand-500/20 dark:text-brand-100`}>
          <span aria-hidden="true">{MOOD_EMOJI[log.mood]}</span>
          {t?.[`mood${log.mood}`] || log.mood}
        </span>
      )}
      {has(log.cycleDay) && (
        <span className={`${chip} bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-200`}>
          {t?.pcosDayPrefix || "Day"} {log.cycleDay}
        </span>
      )}
      {has(log.acneSeverity) && (
        <span className={`${chip} bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-200`}>
          {t?.pcosColAcne || "Acne"} {log.acneSeverity}/5
        </span>
      )}
      {log.focusMode && (
        <span className={`${chip} bg-violet-50 text-violet-800 dark:bg-violet-500/15 dark:text-violet-200 border border-violet-200/70 dark:border-violet-400/20`}>
          {log.focusMode === "Cycle" || log.focusMode === "Cycle & PCOS"
            ? t?.focusModeCycleOnly || "Cycle"
            : log.focusMode === "PCOS"
            ? t?.focusModePcos || "PCOS"
            : log.focusMode === "Perimenopause"
            ? t?.focusModePerimenopause || "Perimenopause"
            : log.focusMode === "Postpartum"
            ? t?.focusModePostpartum || "Postpartum"
            : log.focusMode}
        </span>
      )}
    </div>
  );
}

/** Pain & fatigue over time. Tap or hover a day to see its values; tap the legend to hide a line. */
export function PainFatigueChart({ chronological, t, language }) {
  const [show, setShow] = useState({ pain: true, fatigue: true });
  const [active, setActive] = useState(null);
  const points = chronological.filter((l) => has(l.painLevel) || has(l.fatigueLevel));
  if (points.length < 2) return null;
  const W = 640;
  const H = 220;
  const pad = { l: 30, r: 12, t: 14, b: 28 };
  const x = (i) => pad.l + (i * (W - pad.l - pad.r)) / (points.length - 1);
  const y = (v) => pad.t + ((10 - v) * (H - pad.t - pad.b)) / 10;
  const path = (key) =>
    points
      .map((p, i) => (has(p[key]) ? `${x(i)},${y(Number(p[key]))}` : null))
      .reduce((acc, pt) => {
        if (!pt) return { d: acc.d, gap: true };
        return { d: `${acc.d}${acc.gap ? "M" : "L"}${pt} `, gap: false };
      }, { d: "", gap: true }).d;
  const step = Math.max(1, Math.ceil(points.length / 6));
  const sel = active !== null ? points[active] : null;
  const series = [
    { key: "painLevel", id: "pain", color: "#e11d48", label: t?.chartPainLegend || "Pain" },
    { key: "fatigueLevel", id: "fatigue", color: "#f59e0b", label: t?.chartFatigueLegend || "Fatigue" },
  ];

  return (
    <section className="rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-slate-900 p-4 sm:p-6 break-inside-avoid">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-navy-900 dark:text-white">{t?.chartPainFatigueTitle || "Pain & fatigue over time"}</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 print:hidden">{t?.trChartHint || "Tap a day to see the values."}</p>
        </div>
        <div className="flex gap-2">
          {series.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setShow((v) => ({ ...v, [s.id]: !v[s.id] }))}
              aria-pressed={show[s.id]}
              className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-full text-xs font-semibold border transition ${
                show[s.id] ? "border-slate-200 dark:border-white/15 text-navy-900 dark:text-white" : "border-dashed border-slate-300 dark:border-white/15 text-slate-400 line-through"
              }`}
            >
              <span className="w-3 h-1 rounded-full" style={{ background: s.color }} />
              {s.label}
            </button>
          ))}
        </div>
      </div>
      <div className="relative mt-3">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={t?.chartPainFatigueTitle || "Pain and fatigue chart"}>
          {[0, 5, 10].map((v) => (
            <g key={v}>
              <line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} className="stroke-slate-200 dark:stroke-white/10" strokeDasharray={v ? "4 4" : undefined} />
              <text x={pad.l - 8} y={y(v) + 4} textAnchor="end" className="fill-slate-400" fontSize="12">{v}</text>
            </g>
          ))}
          {points.map((p, i) =>
            i % step === 0 || i === points.length - 1 ? (
              <text key={p.logDate} x={x(i)} y={H - 8} textAnchor={i === 0 ? "start" : i === points.length - 1 ? "end" : "middle"} className="fill-slate-400" fontSize="11">
                {formatDay(p.logDate, language, { day: "numeric", month: "short" })}
              </text>
            ) : null
          )}
          {active !== null && <line x1={x(active)} x2={x(active)} y1={pad.t} y2={H - pad.b} className="stroke-brand-300 dark:stroke-brand-400/50" />}
          {series.map((s) =>
            show[s.id] ? (
              <g key={s.id}>
                <path d={path(s.key)} fill="none" stroke={s.color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                {points.map((p, i) =>
                  has(p[s.key]) ? (
                    <circle key={i} cx={x(i)} cy={y(Number(p[s.key]))} r={active === i ? 6 : 3.5} fill={s.color} className="stroke-white dark:stroke-slate-900" strokeWidth="2" />
                  ) : null
                )}
              </g>
            ) : null
          )}
          {points.map((p, i) => (
            <rect
              key={`hit-${i}`}
              x={x(i) - (W - pad.l - pad.r) / (points.length - 1) / 2}
              y={0}
              width={(W - pad.l - pad.r) / (points.length - 1)}
              height={H}
              fill="transparent"
              onMouseEnter={() => setActive(i)}
              onClick={() => setActive(i)}
            />
          ))}
        </svg>
      </div>
      <div className="mt-2 min-h-[44px] rounded-2xl bg-slate-50 dark:bg-white/5 px-4 py-2.5 text-sm print:hidden">
        {sel ? (
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <strong className="text-navy-900 dark:text-white">{formatDay(sel.logDate, language)}</strong>
            <span className="text-rose-600 dark:text-rose-300 font-semibold">{t?.chartPainLegend || "Pain"} {has(sel.painLevel) ? `${sel.painLevel}/10` : "—"}</span>
            <span className="text-amber-600 dark:text-amber-300 font-semibold">{t?.chartFatigueLegend || "Fatigue"} {has(sel.fatigueLevel) ? `${sel.fatigueLevel}/10` : "—"}</span>
          </span>
        ) : (
          <span className="text-slate-500 dark:text-slate-400">{t?.trChartHint || "Tap a day to see the values."}</span>
        )}
      </div>
    </section>
  );
}

export function MoodSummary({ logs, t }) {
  const counts = {};
  logs.forEach((l) => {
    if (l.mood) counts[l.mood] = (counts[l.mood] || 0) + 1;
  });
  const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  if (!entries.length) return null;
  const max = entries[0][1];
  return (
    <section className="rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-slate-900 p-4 sm:p-6 break-inside-avoid">
      <h3 className="text-base font-bold text-navy-900 dark:text-white mb-3">{t?.trMoodTitle || "Your moods"}</h3>
      <ul className="space-y-2">
        {entries.map(([mood, n]) => (
          <li key={mood} className="flex items-center gap-3">
            <span className="w-8 text-2xl text-center" aria-hidden="true">{MOOD_EMOJI[mood]}</span>
            <span className="w-24 shrink-0 text-sm font-semibold text-navy-800 dark:text-slate-200">{t?.[`mood${mood}`] || mood}</span>
            <span className="flex-1 h-3 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
              <span className="block h-full rounded-full bg-gradient-to-r from-brand-400 to-pink-400 transition-all" style={{ width: `${(n / max) * 100}%` }} />
            </span>
            <span className="w-8 text-end text-sm tabular-nums text-slate-500">{n}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
