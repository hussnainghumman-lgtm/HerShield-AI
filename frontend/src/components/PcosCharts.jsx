import React, { useState } from "react";
import { useRegion } from "../context/RegionContext";
import { healthPillarImg } from "../assets/pillarImages";
import ModuleArtworkCard from "./ModuleArtworkCard";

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

function getFrequencyLabel(item, t) {
  const map = {
    pain: t?.chartFreqPain,
    fatigue: t?.chartFreqFatigue,
    acne: t?.chartFreqAcne,
    menstrualFlow: t?.chartFreqFlow,
    cycleDay: t?.chartFreqCycle,
    sleepHours: t?.chartFreqSleep,
    mood: t?.chartFreqMood,
  };
  return map[item.key] || item.label;
}

function getFrequencySubtitle(item, language, t) {
  if (!language || language === "en") return item.subtitle;
  if (!item.loggedCount) {
    return t?.chartNoEntriesWord || item.subtitle;
  }
  if (item.key === "menstrualFlow") {
    return `${item.entries} ${t?.chartBleedingWord || "bleeding"} · ${item.loggedCount} ${
      t?.chartLoggedWord || "logged"
    }`;
  }
  if (item.key === "mood") {
    return `${item.loggedCount} ${t?.chartEntriesWord || "entries logged"}`;
  }
  const avgMatch =
    typeof item.subtitle === "string"
      ? item.subtitle.match(/Avg\s+(Day\s+\d+|[^\s]+)/i)
      : null;
  if (avgMatch) {
    const val = avgMatch[1].replace(/^Day\s+/i, `${t?.pcosDayPrefix || "Day"} `);
    return `${t?.chartAvgWord || "Avg"} ${val} · ${item.loggedCount} ${
      t?.chartLoggedWord || "logged"
    }`;
  }
  return `${item.loggedCount} ${t?.chartLoggedWord || "logged"}`;
}

function getBandLabel(label, t) {
  if (label === "None (0)") return t?.bandNone || label;
  if (label === "Mild") return t?.bandMild || label;
  if (label === "Moderate") return t?.bandModerate || label;
  if (label === "Severe") return t?.bandSevere || label;
  if (label === "None") return t?.flowNone || label;
  if (label === "Spotting") return t?.flowSpotting || label;
  if (label === "Light") return t?.flowLight || label;
  if (label === "Medium") return t?.flowMedium || label;
  if (label === "Heavy") return t?.flowHeavy || label;
  return label;
}

export function SymptomFrequencyPanel({ frequency = [], totalLogs = 0 }) {
  const { language, t } = useRegion() || {};
  const maxEntries = Math.max(
    1,
    totalLogs,
    ...frequency.map((item) => item.entries || 0)
  );
  const entryUnit =
    maxEntries === 1
      ? t?.chartEntrySingular || "entry"
      : t?.chartEntryPlural || "entries";

  return (
    <ModuleArtworkCard
      image={healthPillarImg}
      imagePosition="object-center"
      scrimVariant="deep"
      printable
      className="p-5 break-inside-avoid"
    >
      <div className="h-full flex flex-col justify-between">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold text-white print:text-navy-900">
              {t?.chartFreqTitle || "Symptom Frequency"}
            </h2>
            <p className="text-xs text-slate-300 print:text-slate-600 mt-1">
              {t?.chartFreqDesc ||
                "Counts recorded non-zero symptom occurrences (pain, fatigue, acne) and logged cycle, sleep, and mood metrics."}
            </p>
          </div>
          <span className="text-xs font-medium text-brand-200 print:text-slate-600 tabular-nums shrink-0">
            {t?.chartBaselinePrefix || "Baseline: 0 –"} {maxEntries} {entryUnit}
          </span>
        </div>

        <div className="space-y-4">
          {frequency.map((item) => {
            const widthPct = Math.round(((item.entries || 0) / maxEntries) * 100);
            const itemUnit =
              item.entries === 1
                ? t?.chartEntrySingular || "entry"
                : t?.chartEntryPlural || "entries";
            return (
              <div key={item.key}>
                <div className="flex items-baseline justify-between gap-2 text-xs mb-1.5">
                  <div>
                    <span className="font-semibold text-white print:text-navy-900">
                      {getFrequencyLabel(item, t)}
                    </span>{" "}
                    <span className="text-slate-300 print:text-slate-600">
                      {getFrequencySubtitle(item, language, t)}
                    </span>
                  </div>
                  <span className="font-semibold text-brand-200 print:text-navy-900 tabular-nums shrink-0">
                    {item.entries} {itemUnit}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-white/15 print:bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-brand-400 to-brand-300 print:bg-brand-700 transition-all duration-300"
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </ModuleArtworkCard>
  );
}

export function PainFatigueTrendChart({ chronological = [] }) {
  const { t } = useRegion() || {};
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
  const unrecordedLabel = t?.pcosUnrecorded || "Unrecorded";

  return (
    <ModuleArtworkCard
      image={healthPillarImg}
      imagePosition="object-right"
      scrimVariant="deep"
      printable
      className="p-5 break-inside-avoid"
    >
      <div className="h-full flex flex-col justify-between">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <h2 className="text-base font-bold text-white print:text-navy-900">
              {t?.chartPainFatigueTitle || "Pain & Fatigue Intensity Trend"}
            </h2>
            <p className="text-xs text-slate-300 print:text-slate-600 mt-1">
              {t?.chartPainFatigueDesc ||
                "Chronological 0–10 intensity series. Unlogged metrics remain blank rather than zero."}
            </p>
          </div>
          <span className="text-xs font-medium text-brand-200 print:text-slate-600 tabular-nums shrink-0">
            {t?.chartYAxisSeverity || "Y-axis: 0 – 10 Severity"}
          </span>
        </div>

        <div className="overflow-x-auto pb-1">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full min-w-[380px] h-56 select-none"
            role="img"
            aria-label={t?.chartPainFatigueTitle || "Pain and fatigue intensity trend over time"}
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
                    className="stroke-white/15 print:stroke-slate-200"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={padLeft - 8}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-slate-300 print:fill-slate-500 text-[10px] tabular-nums"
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
                  stroke="#C4B5FD"
                  strokeWidth="2.4"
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
                  stroke="#2DD4BF"
                  strokeWidth="2.4"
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
                  aria-label={`${row.logDate}: ${t?.pcosColPain || "Pain"} ${
                    row.painLevel ?? unrecordedLabel
                  }, ${t?.pcosColFatigue || "Fatigue"} ${row.fatigueLevel ?? unrecordedLabel}`}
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
                      stroke="#94A3B8"
                      strokeDasharray="2 2"
                    />
                  )}
                  {fatigueY !== null && (
                    <circle
                      cx={x}
                      cy={fatigueY}
                      r={active ? 5.5 : 4}
                      fill="#14B8A6"
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                    />
                  )}
                  {painY !== null && (
                    <circle
                      cx={x}
                      cy={painY}
                      r={active ? 5.5 : 4}
                      fill="#A78BFA"
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                    />
                  )}
                  <text
                    x={x}
                    y={height - 10}
                    textAnchor="middle"
                    className="fill-slate-300 print:fill-slate-500 text-[10px] tabular-nums"
                  >
                    {formatShortDate(row.logDate)}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="mt-3 rounded-xl border border-white/15 bg-white/[0.08] backdrop-blur-md px-3.5 py-2.5 text-xs text-slate-200 min-h-[42px] flex items-center justify-between gap-2 print:hidden">
          {inspected ? (
            <span className="tabular-nums">
              <strong className="text-white">{inspected.logDate}</strong> ·{" "}
              {t?.pcosColPain || "Pain"}:{" "}
              <strong className="text-brand-200">
                {inspected.painLevel !== null && inspected.painLevel !== undefined
                  ? `${inspected.painLevel}/10`
                  : unrecordedLabel}
              </strong>{" "}
              · {t?.pcosColFatigue || "Fatigue"}:{" "}
              <strong className="text-teal-300">
                {inspected.fatigueLevel !== null && inspected.fatigueLevel !== undefined
                  ? `${inspected.fatigueLevel}/10`
                  : unrecordedLabel}
              </strong>
            </span>
          ) : (
            <span>
              {t?.chartHoverPrompt ||
                "Hover or tab across data points to inspect values. Gaps indicate unrecorded observations, never plotted as zero."}
            </span>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-200 print:text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-brand-300 print:bg-brand-700 inline-block" />
            {t?.chartPainLegend || "Pain Level (0–10)"}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-teal-400 print:bg-teal-600 inline-block" />
            {t?.chartFatigueLegend || "Fatigue Level (0–10)"}
          </span>
        </div>
      </div>
    </ModuleArtworkCard>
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
  const { t } = useRegion() || {};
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
  const unrecordedLabel = t?.pcosUnrecorded || "Unrecorded";

  return (
    <ModuleArtworkCard
      image={healthPillarImg}
      imagePosition="object-bottom"
      scrimVariant="deep"
      printable
      className="p-5 break-inside-avoid"
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 mb-3">
        <div>
          <h2 className="text-base font-bold text-white print:text-navy-900">
            {t?.chartCycleTitle || "Menstrual Cycle Day History"}
          </h2>
          <p className="text-xs text-slate-300 print:text-slate-600 mt-1">
            {t?.chartCycleDesc ||
              "Tracks recorded cycle day progressions over time. Unlogged cycle days remain blank rather than zero."}
          </p>
        </div>
        <span className="text-xs font-medium text-brand-200 print:text-slate-600 tabular-nums shrink-0">
          {t?.chartCycleScalePrefix || "Scale: Day 1 –"} {maxScale}
        </span>
      </div>

      <div className="overflow-x-auto pb-1">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full min-w-[460px] h-52 select-none"
          role="img"
          aria-label={t?.chartCycleTitle || "Menstrual cycle day history chart"}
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
                  className="stroke-white/15 print:stroke-slate-200"
                  strokeDasharray={tick === 0 ? undefined : "3 3"}
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-300 print:fill-slate-500 text-[10px] tabular-nums"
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
                aria-label={`${row.logDate}: ${t?.pcosColCycle || "Cycle Day"} ${
                  hasCycle ? row.cycleDay : unrecordedLabel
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
                      strokeOpacity="0.65"
                      strokeWidth="2.2"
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
                  className="fill-slate-300 print:fill-slate-500 text-[10px] tabular-nums"
                >
                  {formatShortDate(row.logDate)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="mt-3 rounded-xl border border-white/15 print:border-slate-200 bg-white/[0.08] backdrop-blur-md print:bg-slate-50 px-3.5 py-2.5 text-xs text-slate-200 print:text-slate-600 flex flex-wrap items-center justify-between gap-2">
        {inspected ? (
          <span className="tabular-nums">
            <strong className="text-white print:text-navy-900">{inspected.logDate}</strong> ·{" "}
            {t?.pcosColCycle || "Cycle Day"}:{" "}
            <strong className="text-brand-200 print:text-navy-900">
              {inspected.cycleDay !== null && inspected.cycleDay !== undefined
                ? `${t?.pcosDayPrefix || "Day"} ${inspected.cycleDay}`
                : unrecordedLabel}
            </strong>{" "}
            · {t?.pcosColPain || "Pain"}:{" "}
            <strong className="text-white print:text-navy-900">
              {inspected.painLevel !== null && inspected.painLevel !== undefined
                ? `${inspected.painLevel}/10`
                : unrecordedLabel}
            </strong>
            {inspected.menstrualFlow ? (
              <>
                {" "}· {t?.pcosColFlow || "Flow"}:{" "}
                <strong className="text-white print:text-navy-900">
                  {getBandLabel(inspected.menstrualFlow, t)}
                </strong>
              </>
            ) : null}
          </span>
        ) : (
          <span>
            {t?.chartCycleDotLegend ||
              "Dot color indicates recorded pain level: Lavender (0–3 / unlogged), Amber (4–6), Crimson (7–10)."}
          </span>
        )}
      </div>
    </ModuleArtworkCard>
  );
}

export function SeverityDistributionPanel({ severityDistribution }) {
  const { t } = useRegion() || {};
  const panels = [
    {
      title: t?.chartSeverityPainPanel || "Pain Intensity (0–10)",
      data: severityDistribution?.pain || { total: 0, bands: [] },
    },
    {
      title: t?.chartSeverityFatiguePanel || "Fatigue Intensity (0–10)",
      data: severityDistribution?.fatigue || { total: 0, bands: [] },
    },
    {
      title: t?.chartSeverityAcnePanel || "Acne Severity (0–5)",
      data: severityDistribution?.acne || { total: 0, bands: [] },
    },
    {
      title: t?.chartSeverityFlowPanel || "Menstrual Flow Breakdown",
      data: severityDistribution?.flow || { total: 0, bands: [] },
    },
  ];

  return (
    <ModuleArtworkCard
      image={healthPillarImg}
      imagePosition="object-left"
      scrimVariant="deep"
      printable
      className="p-5 break-inside-avoid"
    >
      <div className="mb-4">
        <h2 className="text-base font-bold text-white print:text-navy-900">
          {t?.chartSeverityTitle || "Symptom Severity Distribution"}
        </h2>
        <p className="text-xs text-slate-300 print:text-slate-600 mt-1">
          {t?.chartSeverityDesc ||
            "Distribution across None (0), Mild, Moderate, and Severe bands over recorded non-null entries (zero is counted distinctly from unlogged metrics)."}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 print:grid-cols-2 gap-4">
        {panels.map((panel) => (
          <div
            key={panel.title}
            className="rounded-xl border border-white/15 bg-white/[0.07] backdrop-blur-md print:bg-white print:border-slate-200 p-4 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold text-white print:text-navy-900">{panel.title}</h3>
              <span className="text-xs text-brand-200 print:text-slate-600 tabular-nums">
                n = {panel.data.total}
              </span>
            </div>

            <div className="space-y-2.5">
              {panel.data.bands.map((band) => (
                <div key={band.label}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-slate-200 print:text-slate-600">{getBandLabel(band.label, t)}</span>
                    <span className="font-semibold text-white print:text-navy-900 tabular-nums">
                      {band.count} ({band.pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/15 print:bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-brand-400 to-brand-300 print:bg-brand-700 transition-all duration-300"
                      style={{ width: `${band.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </ModuleArtworkCard>
  );
}
