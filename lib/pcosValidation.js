export const PCOS_MOOD_OPTIONS = [
  "Steady",
  "Calm",
  "Tired",
  "Anxious",
  "Low",
  "Irritable",
  "Energized",
];

export const PCOS_FLOW_OPTIONS = [
  "None",
  "Spotting",
  "Light",
  "Medium",
  "Heavy",
];

export const PCOS_FOCUS_MODES = [
  "Cycle",
  "PCOS",
  "Perimenopause",
  "Postpartum",
];

function parseOptionalInt(value, label, min, max) {
  if (value === undefined || value === null || value === "") {
    return { ok: true, value: null };
  }
  const num = typeof value === "number" ? value : Number(String(value).trim());
  if (!Number.isInteger(num) || num < min || num > max) {
    return {
      ok: false,
      error: `${label} must be a whole number between ${min} and ${max}.`,
    };
  }
  return { ok: true, value: num };
}

function parseOptionalFloat(value, label, min, max) {
  if (value === undefined || value === null || value === "") {
    return { ok: true, value: null };
  }
  const num = typeof value === "number" ? value : Number(String(value).trim());
  if (!Number.isFinite(num) || num < min || num > max) {
    return {
      ok: false,
      error: `${label} must be between ${min} and ${max}.`,
    };
  }
  return { ok: true, value: Math.round(num * 10) / 10 };
}

function isValidIsoDate(str) {
  if (typeof str !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    return false;
  }
  const [y, m, d] = str.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export function validatePcosLogInput(raw = {}) {
  const logDate =
    typeof raw.logDate === "string" ? raw.logDate.trim() : "";
  if (!isValidIsoDate(logDate)) {
    return { ok: false, error: "Please provide a valid log date (YYYY-MM-DD)." };
  }

  const cycleDay = parseOptionalInt(raw.cycleDay, "Cycle day", 1, 180);
  if (!cycleDay.ok) return cycleDay;

  const painLevel = parseOptionalInt(raw.painLevel, "Pain level", 0, 10);
  if (!painLevel.ok) return painLevel;

  const fatigueLevel = parseOptionalInt(raw.fatigueLevel, "Fatigue level", 0, 10);
  if (!fatigueLevel.ok) return fatigueLevel;

  const acneSeverity = parseOptionalInt(raw.acneSeverity, "Acne severity", 0, 5);
  if (!acneSeverity.ok) return acneSeverity;

  const sleepHours = parseOptionalFloat(raw.sleepHours, "Sleep hours", 0, 24);
  if (!sleepHours.ok) return sleepHours;

  let mood = null;
  if (raw.mood !== undefined && raw.mood !== null && String(raw.mood).trim() !== "") {
    const trimmedMood = String(raw.mood).trim();
    if (!PCOS_MOOD_OPTIONS.includes(trimmedMood)) {
      return { ok: false, error: "Please choose a valid mood category." };
    }
    mood = trimmedMood;
  }

  let menstrualFlow = null;
  if (
    raw.menstrualFlow !== undefined &&
    raw.menstrualFlow !== null &&
    String(raw.menstrualFlow).trim() !== ""
  ) {
    const trimmedFlow = String(raw.menstrualFlow).trim();
    if (!PCOS_FLOW_OPTIONS.includes(trimmedFlow)) {
      return { ok: false, error: "Please choose a valid menstrual flow level." };
    }
    menstrualFlow = trimmedFlow;
  }

  let focusMode = null;
  if (
    raw.focusMode !== undefined &&
    raw.focusMode !== null &&
    String(raw.focusMode).trim() !== ""
  ) {
    const rawMode = String(raw.focusMode).trim();
    const trimmedMode = rawMode === "Cycle & PCOS" ? "Cycle" : rawMode;
    if (!PCOS_FOCUS_MODES.includes(trimmedMode)) {
      return { ok: false, error: "Please choose a valid focus mode." };
    }
    focusMode = trimmedMode;
  }

  const hasAtLeastOneMetric =
    cycleDay.value !== null ||
    painLevel.value !== null ||
    fatigueLevel.value !== null ||
    acneSeverity.value !== null ||
    sleepHours.value !== null ||
    mood !== null ||
    menstrualFlow !== null;

  if (!hasAtLeastOneMetric) {
    return {
      ok: false,
      error: "Please record at least one symptom, cycle day, flow, sleep, or mood value.",
    };
  }

  return {
    ok: true,
    data: {
      logDate,
      cycleDay: cycleDay.value,
      painLevel: painLevel.value,
      fatigueLevel: fatigueLevel.value,
      acneSeverity: acneSeverity.value,
      sleepHours: sleepHours.value,
      mood,
      menstrualFlow,
      focusMode,
    },
  };
}

function averageOf(values) {
  if (!values.length) return null;
  const total = values.reduce((acc, v) => acc + v, 0);
  return Math.round((total / values.length) * 10) / 10;
}

function buildBands(values, bands) {
  const n = values.length;
  return {
    total: n,
    bands: bands.map((band) => {
      const count = values.filter(band.match).length;
      const pct = n > 0 ? Math.round((count / n) * 100) : 0;
      return {
        label: band.label,
        count,
        pct,
      };
    }),
  };
}

export function computePcosAnalytics(logs = []) {
  const chronological = [...logs].sort((a, b) => {
    const dateCmp = String(a.logDate).localeCompare(String(b.logDate));
    if (dateCmp !== 0) return dateCmp;
    return (a.id ?? 0) - (b.id ?? 0);
  });

  const painVals = chronological
    .map((l) => l.painLevel)
    .filter((v) => v !== null && v !== undefined);
  const fatigueVals = chronological
    .map((l) => l.fatigueLevel)
    .filter((v) => v !== null && v !== undefined);
  const acneVals = chronological
    .map((l) => l.acneSeverity)
    .filter((v) => v !== null && v !== undefined);
  const cycleVals = chronological
    .map((l) => l.cycleDay)
    .filter((v) => v !== null && v !== undefined);
  const sleepVals = chronological
    .map((l) => l.sleepHours)
    .filter((v) => v !== null && v !== undefined);
  const moodVals = chronological
    .map((l) => l.mood)
    .filter((v) => typeof v === "string" && v.trim().length > 0);
  const flowVals = chronological
    .map((l) => l.menstrualFlow)
    .filter((v) => typeof v === "string" && PCOS_FLOW_OPTIONS.includes(v));
  const bleedingVals = flowVals.filter((v) => v !== "None");

  const latestWithCycle = [...chronological]
    .reverse()
    .find((l) => l.cycleDay !== null && l.cycleDay !== undefined);
  const latestWithFlow = [...chronological]
    .reverse()
    .find((l) => typeof l.menstrualFlow === "string" && PCOS_FLOW_OPTIONS.includes(l.menstrualFlow));

  const avgPain = averageOf(painVals);
  const avgFatigue = averageOf(fatigueVals);
  const avgAcne = averageOf(acneVals);
  const avgCycleDay = averageOf(cycleVals);
  const avgSleep = averageOf(sleepVals);

  const painNonZero = painVals.filter((v) => v > 0).length;
  const fatigueNonZero = fatigueVals.filter((v) => v > 0).length;
  const acneNonZero = acneVals.filter((v) => v > 0).length;

  return {
    count: chronological.length,
    chronological,
    kpis: {
      count: chronological.length,
      avgPain,
      avgFatigue,
      avgSleep,
      latestCycleDay: latestWithCycle ? latestWithCycle.cycleDay : null,
      latestFlow: latestWithFlow ? latestWithFlow.menstrualFlow : null,
      bleedingDays: bleedingVals.length,
    },
    frequency: [
      {
        key: "pain",
        label: "Pelvic / Body Pain",
        subtitle:
          painVals.length > 0
            ? `Avg ${avgPain}/10 across ${painVals.length} logged`
            : "No pain entries logged",
        entries: painNonZero,
        loggedCount: painVals.length,
      },
      {
        key: "fatigue",
        label: "Fatigue Level",
        subtitle:
          fatigueVals.length > 0
            ? `Avg ${avgFatigue}/10 across ${fatigueVals.length} logged`
            : "No fatigue entries logged",
        entries: fatigueNonZero,
        loggedCount: fatigueVals.length,
      },
      {
        key: "acne",
        label: "Acne Severity",
        subtitle:
          acneVals.length > 0
            ? `Avg ${avgAcne}/5 across ${acneVals.length} logged`
            : "No acne entries logged",
        entries: acneNonZero,
        loggedCount: acneVals.length,
      },
      {
        key: "menstrualFlow",
        label: "Menstrual Flow",
        subtitle:
          flowVals.length > 0
            ? `${bleedingVals.length} bleeding / ${flowVals.length} logged`
            : "No flow entries logged",
        entries: bleedingVals.length,
        loggedCount: flowVals.length,
      },
      {
        key: "cycleDay",
        label: "Cycle Day Logged",
        subtitle:
          cycleVals.length > 0
            ? `Avg Day ${Math.round(avgCycleDay)} across ${cycleVals.length} logged`
            : "No cycle days logged",
        entries: cycleVals.length,
        loggedCount: cycleVals.length,
      },
      {
        key: "sleepHours",
        label: "Sleep Duration",
        subtitle:
          sleepVals.length > 0
            ? `Avg ${avgSleep}h across ${sleepVals.length} logged`
            : "No sleep entries logged",
        entries: sleepVals.length,
        loggedCount: sleepVals.length,
      },
      {
        key: "mood",
        label: "Mood Category",
        subtitle: `${moodVals.length} entries logged`,
        entries: moodVals.length,
        loggedCount: moodVals.length,
      },
    ],
    severityDistribution: {
      pain: buildBands(painVals, [
        { label: "None (0)", match: (v) => v === 0 },
        { label: "Mild", match: (v) => v >= 1 && v <= 3 },
        { label: "Moderate", match: (v) => v >= 4 && v <= 6 },
        { label: "Severe", match: (v) => v >= 7 },
      ]),
      fatigue: buildBands(fatigueVals, [
        { label: "None (0)", match: (v) => v === 0 },
        { label: "Mild", match: (v) => v >= 1 && v <= 3 },
        { label: "Moderate", match: (v) => v >= 4 && v <= 6 },
        { label: "Severe", match: (v) => v >= 7 },
      ]),
      acne: buildBands(acneVals, [
        { label: "None (0)", match: (v) => v === 0 },
        { label: "Mild", match: (v) => v >= 1 && v <= 2 },
        { label: "Moderate", match: (v) => v === 3 },
        { label: "Severe", match: (v) => v >= 4 },
      ]),
      flow: buildBands(flowVals, [
        { label: "None", match: (v) => v === "None" },
        { label: "Spotting", match: (v) => v === "Spotting" },
        { label: "Light", match: (v) => v === "Light" },
        { label: "Medium", match: (v) => v === "Medium" },
        { label: "Heavy", match: (v) => v === "Heavy" },
      ]),
    },
  };
}

function escapeCsvCell(value) {
  if (value === null || value === undefined || value === "") {
    return "";
  }
  if (typeof value === "number" && Number.isFinite(value)) {
    return String(value);
  }
  let text = String(value);
  if (/^[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export function formatPcosLogsCsv(logs = []) {
  const headers = [
    "ID",
    "Date",
    "Focus Mode",
    "Cycle Day",
    "Menstrual Flow",
    "Pain (0-10)",
    "Fatigue (0-10)",
    "Acne (0-5)",
    "Sleep (hrs)",
    "Mood",
  ];
  const rows = [headers.join(",")];

  for (const row of logs) {
    rows.push(
      [
        row.id ?? "",
        row.logDate ?? "",
        row.focusMode ?? "",
        row.cycleDay ?? "",
        row.menstrualFlow ?? "",
        row.painLevel ?? "",
        row.fatigueLevel ?? "",
        row.acneSeverity ?? "",
        row.sleepHours ?? "",
        row.mood ?? "",
      ]
        .map(escapeCsvCell)
        .join(",")
    );
  }

  return rows.join("\r\n");
}
