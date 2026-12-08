import React, { useState } from "react";

function formatShortDate(isoDate) {
  if (!isoDate || typeof isoDate !== "string") return "";
  return isoDate.slice(5);
}

function buildContiguousSegments(points) {
  const segments = [];
  let current = [];
  for (const pt of points) {
    if (pt.yValue === null || pt.yValue === undefined) {
      if (current.length > 0) {
        segments.push(current);
        current = [];
      }
    } else {
      current.push(pt);
    }
  }
  if (current.length > 0) {
    segments.push(current);
  }
  return segments;
}

export function SymptomFrequencyPanel({ frequency = [], totalLogs = 0 }) {
  const maxEntries = Math.max(
    1,
    totalLogs,
    ...frequency.map((item) => item.entries || 0)
  );

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <h2 className="text-base font-bold text-navy-900">Symptom Frequency</h2>
          <p className="text-xs text-slate-500 mt-1">
            Counts recorded non-zero symptom occurrences (pain, fatigue, acne) and logged cycle, sleep, and mood metrics.
          </p>
        </div>
        <span className="text-xs font-medium text-slate-500 tabular-nums shrink-0">
          Baseline: 0 – {maxEntries} {maxEntries === 1 ? "entry" : "entries"}
        </span>
      </div>

      <div className="space-y-4">
        {frequency.map((item) => {
          const widthPct = Math.round(((item.entries || 0) / maxEntries) * 100);
          return (
            <div key={item.key}>
              <div className="flex items-baseline justify-between gap-2 text-xs mb-1.5">
                <div>
                  <span className="font-semibold text-navy-900">{item.label}</span>{" "}
                  <span className="text-slate-500">{item.subtitle}</span>
                </div>
                <span className="font-semibold text-navy-900 tabular-nums shrink-0">
                  {item.entries} {item.entries === 1 ? "entry" : "entries"}
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-brand-700 transition-all duration-300"
                  style={{ width: `${widthPct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function PainFatigueTrendChart({ chronological = [] }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const width = Math.max(460, chronological.length * 76);
  const height = 230;
  const padLeft = 36;
  const padRight = 24;
  const padTop = 18;
  const padBottom = 34;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const getX = (idx) => {
    if (chronological.length <= 1) return padLeft + plotW / 2;
    return padLeft + (idx / (chronological.length - 1)) * plotW;
  };
  const getY = (val) => padTop + ((10 - val) / 10) * plotH;

  const painPoints = chronological.map((row, idx) => ({
    idx,
    x: getX(idx),
    y: row.painLevel !== null && row.painLevel !== undefined ? getY(row.painLevel) : null,
    yValue: row.painLevel,
  }));

  const fatiguePoints = chronological.map((row, idx) => ({
    idx,
    x: getX(idx),
    y:
      row.fatigueLevel !== null && row.fatigueLevel !== undefined
        ? getY(row.fatigueLevel)
        : null,
    yValue: row.fatigueLevel,
  }));

  const painSegments = buildContiguousSegments(painPoints);
  const fatigueSegments = buildContiguousSegments(fatiguePoints);
  const yTicks = [0, 2.5, 5, 7.5, 10];
  const inspected = hoveredIdx !== null ? chronological[hoveredIdx] : null;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <h2 className="text-base font-bold text-navy-900">
            Pain &amp; Fatigue Intensity Trend
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Chronological 0–10 intensity series. Unlogged metrics remain blank rather than zero.
          </p>
        </div>
        <span className="text-xs font-medium text-slate-500 tabular-nums shrink-0">
          Y-axis: 0 – 10 Severity
        </span>
      </div>

      <div className="overflow-x-auto pb-1">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full min-w-[380px] h-56 select-none"
          role="img"
          aria-label="Pain and fatigue intensity trend over time"
        >
          {yTicks.map((tick) => {
            const y = getY(tick);
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="#E2E8F0"
                  strokeDasharray="3 3"
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-400 text-[10px] tabular-nums"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {painSegments.map((seg, sIdx) =>
            seg.length > 1 ? (
              <polyline
                key={`pain-seg-${sIdx}`}
                fill="none"
                stroke="#6D28D9"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={seg.map((p) => `${p.x},${p.y}`).join(" ")}
              />
            ) : null
          )}

          {fatigueSegments.map((seg, sIdx) =>
            seg.length > 1 ? (
              <polyline
                key={`fatigue-seg-${sIdx}`}
                fill="none"
                stroke="#0D9488"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={seg.map((p) => `${p.x},${p.y}`).join(" ")}
              />
            ) : null
          )}

          {chronological.map((row, idx) => {
            const x = getX(idx);
            const painY = painPoints[idx].y;
            const fatigueY = fatiguePoints[idx].y;
            const active = hoveredIdx === idx;
            return (
              <g
                key={row.id ?? `${row.logDate}-${idx}`}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                onFocus={() => setHoveredIdx(idx)}
                onBlur={() => setHoveredIdx(null)}
                tabIndex={0}
                aria-label={`${row.logDate}: Pain ${
                  row.painLevel ?? "unrecorded"
                }, Fatigue ${row.fatigueLevel ?? "unrecorded"}`}
              >
                <rect
                  x={x - 18}
                  y={padTop}
                  width={36}
                  height={plotH}
                  fill="transparent"
                />
                {active && (
                  <line
                    x1={x}
                    y1={padTop}
                    x2={x}
                    y2={padTop + plotH}
                    stroke="#CBD5E1"
                    strokeDasharray="2 2"
                  />
                )}
                {fatigueY !== null && (
                  <circle
                    cx={x}
                    cy={fatigueY}
                    r={active ? 5.5 : 4}
                    fill="#0D9488"
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                  />
                )}
                {painY !== null && (
                  <circle
                    cx={x}
                    cy={painY}
                    r={active ? 5.5 : 4}
                    fill="#6D28D9"
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                  />
                )}
                <text
                  x={x}
                  y={height - 10}
                  textAnchor="middle"
                  className="fill-slate-500 text-[10px] tabular-nums"
                >
                  {formatShortDate(row.logDate)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600 min-h-[42px] flex items-center justify-between gap-2">
        {inspected ? (
          <span className="tabular-nums">
            <strong className="text-navy-900">{inspected.logDate}</strong> · Pain:{" "}
            <strong>
              {inspected.painLevel !== null && inspected.painLevel !== undefined
                ? `${inspected.painLevel}/10`
                : "Unrecorded"}
            </strong>{" "}
            · Fatigue:{" "}
            <strong>
              {inspected.fatigueLevel !== null && inspected.fatigueLevel !== undefined
                ? `${inspected.fatigueLevel}/10`
                : "Unrecorded"}
            </strong>
          </span>
        ) : (
          <span>
            Hover or tab across data points to inspect values. Gaps indicate unrecorded observations, never plotted as zero.
          </span>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-0.5 bg-brand-700 inline-block" />
          Pain Level (0–10)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-0.5 bg-teal-600 inline-block" />
          Fatigue Level (0–10)
        </span>
      </div>
    </div>
  );
}

function getPainDotColor(painLevel) {
  if (painLevel === null || painLevel === undefined || painLevel <= 3) {
    return "#6D28D9";
  }
  if (painLevel <= 6) {
    return "#D97706";
  }
  return "#DC2626";
}

export function CycleDayHistoryChart({ chronological = [] }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const cycleValues = chronological
    .map((r) => r.cycleDay)
    .filter((v) => v !== null && v !== undefined);
  const maxScale = Math.max(35, ...cycleValues);
  const midTick = Math.round(maxScale / 2);

  const width = Math.max(640, chronological.length * 88);
  const height = 220;
  const padLeft = 42;
  const padRight = 28;
  const padTop = 18;
  const padBottom = 34;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const getX = (idx) => {
    if (chronological.length <= 1) return padLeft + plotW / 2;
    return padLeft + (idx / (chronological.length - 1)) * plotW;
  };
  const getY = (day) => padTop + ((maxScale - day) / maxScale) * plotH;
  const baselineY = padTop + plotH;
  const inspected = hoveredIdx !== null ? chronological[hoveredIdx] : null;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 mb-3">
        <div>
          <h2 className="text-base font-bold text-navy-900">
            Menstrual Cycle Day History
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Tracks recorded cycle day progressions over time. Unlogged cycle days remain blank rather than zero.
          </p>
        </div>
        <span className="text-xs font-medium text-slate-500 tabular-nums shrink-0">
          Scale: Day 1 – {maxScale}
        </span>
      </div>

      <div className="overflow-x-auto pb-1">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full min-w-[460px] h-52 select-none"
          role="img"
          aria-label="Menstrual cycle day history chart"
        >
          {[0, midTick, maxScale].map((tick) => {
            const y = getY(tick);
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="#E2E8F0"
                  strokeDasharray={tick === 0 ? undefined : "3 3"}
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-400 text-[10px] tabular-nums"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {chronological.map((row, idx) => {
            const x = getX(idx);
            const hasCycle = row.cycleDay !== null && row.cycleDay !== undefined;
            const y = hasCycle ? getY(row.cycleDay) : null;
            const color = getPainDotColor(row.painLevel);
            const active = hoveredIdx === idx;

            return (
              <g
                key={row.id ?? `${row.logDate}-${idx}`}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                onFocus={() => setHoveredIdx(idx)}
                onBlur={() => setHoveredIdx(null)}
                tabIndex={0}
                aria-label={`${row.logDate}: Cycle Day ${
                  hasCycle ? row.cycleDay : "unrecorded"
                }`}
              >
                <rect
                  x={x - 18}
                  y={padTop}
                  width={36}
                  height={plotH}
                  fill="transparent"
                />
                {hasCycle && (
                  <>
                    <line
                      x1={x}
                      y1={baselineY}
                      x2={x}
                      y2={y}
                      stroke={color}
                      strokeOpacity="0.45"
                      strokeWidth="2"
                    />
                    <circle
                      cx={x}
                      cy={y}
                      r={active ? 6.5 : 5}
                      fill={color}
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                    />
                  </>
                )}
                <text
                  x={x}
                  y={height - 10}
                  textAnchor="middle"
                  className="fill-slate-500 text-[10px] tabular-nums"
                >
                  {formatShortDate(row.logDate)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600 flex flex-wrap items-center justify-between gap-2">
        {inspected ? (
          <span className="tabular-nums">
            <strong className="text-navy-900">{inspected.logDate}</strong> · Cycle Day:{" "}
            <strong>
              {inspected.cycleDay !== null && inspected.cycleDay !== undefined
                ? `Day ${inspected.cycleDay}`
                : "Unrecorded"}
            </strong>{" "}
            · Pain:{" "}
            <strong>
              {inspected.painLevel !== null && inspected.painLevel !== undefined
                ? `${inspected.painLevel}/10`
                : "Unrecorded"}
            </strong>
          </span>
        ) : (
          <span>
            Dot color indicates recorded pain level: Lavender (0–3 / unlogged), Amber (4–6), Crimson (7–10).
          </span>
        )}
      </div>
    </div>
  );
}

export function SeverityDistributionPanel({ severityDistribution }) {
  const panels = [
    {
      title: "Pain Intensity (0–10)",
      data: severityDistribution?.pain || { total: 0, bands: [] },
    },
    {
      title: "Fatigue Intensity (0–10)",
      data: severityDistribution?.fatigue || { total: 0, bands: [] },
    },
    {
      title: "Acne Severity (0–5)",
      data: severityDistribution?.acne || { total: 0, bands: [] },
    },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5">
      <div className="mb-4">
        <h2 className="text-base font-bold text-navy-900">
          Symptom Severity Distribution
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Distribution across None (0), Mild, Moderate, and Severe bands over recorded non-null entries (zero is counted distinctly from unlogged metrics).
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {panels.map((panel) => (
          <div
            key={panel.title}
            className="rounded-xl border border-slate-200 p-4 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold text-navy-900">{panel.title}</h3>
              <span className="text-xs text-slate-500 tabular-nums">
                n = {panel.data.total}
              </span>
            </div>

            <div className="space-y-2.5">
              {panel.data.bands.map((band) => (
                <div key={band.label}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-slate-600">{band.label}</span>
                    <span className="font-semibold text-navy-900 tabular-nums">
                      {band.count} ({band.pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-brand-700 transition-all duration-300"
                      style={{ width: `${band.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
