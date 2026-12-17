import React from "react";
import { Check, Droplet, Minus, Plus, Sparkles, X } from "lucide-react";
import { PCOS_FLOW_OPTIONS, PCOS_MOOD_OPTIONS } from "../../services/pcosService";
import { MOOD_EMOJI, addDays, formatDay, has, isoDate, levelColor, levelWord } from "./trackerUi";

function Field({ label, value, children, onClear, t }) {
  return (
    <fieldset className="rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-slate-900 p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <legend className="text-sm font-bold text-navy-900 dark:text-white">{label}</legend>
        <span className="flex items-center gap-2">
          {value && <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">{value}</span>}
          {onClear && (
            <button
              type="button"
              onClick={onClear}
              aria-label={t?.trClear || "Clear"}
              className="flex w-7 h-7 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </span>
      </div>
      {children}
    </fieldset>
  );
}

// Row of tap targets for a 0–max scale. Tapping the selected value clears it.
function ScaleButtons({ value, max, onChange, name }) {
  return (
    <div role="radiogroup" aria-label={name} className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${max + 1}, minmax(0, 1fr))` }}>
      {Array.from({ length: max + 1 }, (_, n) => {
        const selected = has(value) && Number(value) === n;
        return (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(selected ? "" : String(n))}
            className={`h-10 sm:h-11 rounded-xl text-sm font-bold tabular-nums transition motion-safe:active:scale-95 ${
              selected
                ? `${levelColor(n, max)} shadow-md scale-105 ring-2 ring-offset-2 ring-offset-white dark:ring-offset-slate-900 ring-brand-400`
                : "bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10"
            }`}
          >
            {n}
          </button>
        );
      })}
    </div>
  );
}

function Stepper({ value, onChange, step, min, max, start, unit, label }) {
  const num = has(value) ? Number(value) : null;
  const set = (n) => onChange(String(Math.min(max, Math.max(min, Math.round(n / step) * step))));
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={() => set(num === null ? start : num - step)}
        aria-label={`${label} −`}
        className="flex w-11 h-11 items-center justify-center rounded-full bg-slate-100 dark:bg-white/10 text-navy-900 dark:text-white hover:bg-slate-200 dark:hover:bg-white/15 motion-safe:active:scale-95 transition"
      >
        <Minus className="w-5 h-5" aria-hidden="true" />
      </button>
      <span className="min-w-[4.5rem] text-center text-2xl font-extrabold tabular-nums text-navy-900 dark:text-white">
        {num === null ? "—" : `${num}${unit}`}
      </span>
      <button
        type="button"
        onClick={() => set(num === null ? start : num + step)}
        aria-label={`${label} +`}
        className="flex w-11 h-11 items-center justify-center rounded-full bg-slate-100 dark:bg-white/10 text-navy-900 dark:text-white hover:bg-slate-200 dark:hover:bg-white/15 motion-safe:active:scale-95 transition"
      >
        <Plus className="w-5 h-5" aria-hidden="true" />
      </button>
    </div>
  );
}

/**
 * Tap-to-log form: no typing needed. Every field is optional; leaving one
 * empty records "not logged" (different from 0).
 */
export default function LogForm({ form, onChange, onSubmit, onCancel, editing, submitting, suggestedCycleDay, focusMode, modeDescription, t, language }) {
  const set = (field) => (value) => onChange(field, value);
  const today = isoDate();
  const yesterday = addDays(today, -1);
  const flowLabel = (f) => t?.[`flow${f}`] || f;
  const moodLabel = (m) => t?.[`mood${m}`] || m;
  const activeMode = form.focusMode || focusMode || "Cycle";
  const isPcosMode = activeMode === "PCOS";

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight text-navy-900 dark:text-white">
            {editing ? t?.pcosEditEntryTitle || "Edit symptom entry" : t?.trLogTitle || "How are you today?"}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {modeDescription || t?.trLogHint || "Tap what fits. Skip anything you don't want to log."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {[
            [today, t?.trToday || "Today"],
            [yesterday, t?.trYesterday || "Yesterday"],
          ].map(([iso, label]) => (
            <button
              key={iso}
              type="button"
              onClick={() => onChange("logDate", iso)}
              aria-pressed={form.logDate === iso}
              className={`min-h-[40px] px-4 rounded-full text-sm font-semibold border transition ${
                form.logDate === iso
                  ? "bg-brand-700 border-brand-700 text-white"
                  : "bg-white dark:bg-slate-900 border-slate-200 dark:border-white/10 text-navy-800 dark:text-slate-200 hover:border-brand-400"
              }`}
            >
              {label}
            </button>
          ))}
          <input
            type="date"
            value={form.logDate}
            max={today}
            onChange={(e) => onChange("logDate", e.target.value)}
            aria-label={t?.pcosFieldDate || "Log date"}
            className="min-h-[40px] rounded-full border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 px-3 text-sm text-navy-900 dark:text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-brand-500 dark:[color-scheme:dark]"
          />
        </div>
      </div>
      <p className="text-sm font-semibold text-brand-700 dark:text-brand-300">{formatDay(form.logDate, language, { weekday: "long", day: "numeric", month: "long" })}</p>

      <div className="grid gap-4 lg:grid-cols-2">
        {(() => {
          const flowField = (
            <Field key="flow" label={t?.pcosFieldFlow || "Flow"} value={form.menstrualFlow ? flowLabel(form.menstrualFlow) : ""} onClear={form.menstrualFlow ? () => set("menstrualFlow")("") : null} t={t}>
              <div role="radiogroup" aria-label={t?.pcosFieldFlow || "Flow"} className="grid grid-cols-5 gap-2">
                {PCOS_FLOW_OPTIONS.map((flow, i) => {
                  const selected = form.menstrualFlow === flow;
                  return (
                    <button
                      key={flow}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => set("menstrualFlow")(selected ? "" : flow)}
                      className={`flex flex-col items-center gap-1.5 rounded-2xl py-2.5 text-[11px] sm:text-xs font-semibold transition motion-safe:active:scale-95 ${
                        selected
                          ? "bg-pink-50 dark:bg-pink-500/15 text-pink-800 dark:text-pink-100 ring-2 ring-pink-400"
                          : "bg-slate-50 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10"
                      }`}
                    >
                      <span className="flex h-6 items-end gap-0.5" aria-hidden="true">
                        {i === 0 ? (
                          <Droplet className="w-5 h-5 text-slate-300 dark:text-slate-500" />
                        ) : (
                          Array.from({ length: Math.min(i, 3) }, (_, k) => (
                            <Droplet key={k} className={`w-4 h-4 ${i === 4 ? "text-rose-600" : "text-pink-500"}`} fill="currentColor" />
                          ))
                        )}
                      </span>
                      {flowLabel(flow)}
                    </button>
                  );
                })}
              </div>
            </Field>
          );

          const moodField = (
            <Field key="mood" label={t?.pcosFieldMood || "Mood"} value={form.mood ? moodLabel(form.mood) : ""} onClear={form.mood ? () => set("mood")("") : null} t={t}>
              <div role="radiogroup" aria-label={t?.pcosFieldMood || "Mood"} className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                {PCOS_MOOD_OPTIONS.map((mood) => {
                  const selected = form.mood === mood;
                  return (
                    <button
                      key={mood}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => set("mood")(selected ? "" : mood)}
                      className={`flex flex-col items-center gap-1 rounded-2xl py-2 text-[11px] font-semibold transition motion-safe:active:scale-95 ${
                        selected
                          ? "bg-brand-50 dark:bg-brand-500/20 text-brand-800 dark:text-brand-100 ring-2 ring-brand-400"
                          : "bg-slate-50 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10"
                      }`}
                    >
                      <span className={`text-2xl transition ${selected ? "motion-safe:scale-125" : ""}`} aria-hidden="true">
                        {MOOD_EMOJI[mood]}
                      </span>
                      <span className="truncate max-w-full px-1">{moodLabel(mood)}</span>
                    </button>
                  );
                })}
              </div>
            </Field>
          );

          const painField = (
            <Field
              key="pain"
              label={t?.pcosFieldPain || "Pain"}
              value={has(form.painLevel) ? `${form.painLevel}/10 · ${levelWord(form.painLevel, 10, t)}` : ""}
              onClear={has(form.painLevel) ? () => set("painLevel")("") : null}
              t={t}
            >
              <ScaleButtons value={form.painLevel} max={10} onChange={set("painLevel")} name={t?.pcosFieldPain || "Pain"} />
            </Field>
          );

          const fatigueField = (
            <Field
              key="fatigue"
              label={t?.pcosFieldFatigue || "Fatigue"}
              value={has(form.fatigueLevel) ? `${form.fatigueLevel}/10 · ${levelWord(form.fatigueLevel, 10, t)}` : ""}
              onClear={has(form.fatigueLevel) ? () => set("fatigueLevel")("") : null}
              t={t}
            >
              <ScaleButtons value={form.fatigueLevel} max={10} onChange={set("fatigueLevel")} name={t?.pcosFieldFatigue || "Fatigue"} />
            </Field>
          );

          const sleepField = (
            <Field key="sleep" label={t?.pcosFieldSleep || "Sleep"} onClear={has(form.sleepHours) ? () => set("sleepHours")("") : null} t={t}>
              <Stepper value={form.sleepHours} onChange={set("sleepHours")} step={0.5} min={0} max={24} start={7} unit="h" label={t?.pcosFieldSleep || "Sleep"} />
            </Field>
          );

          const cycleField = (
            <Field key="cycle" label={t?.pcosFieldCycle || "Cycle day"} onClear={has(form.cycleDay) ? () => set("cycleDay")("") : null} t={t}>
              <div className="flex flex-wrap items-center gap-3">
                <Stepper value={form.cycleDay} onChange={set("cycleDay")} step={1} min={1} max={180} start={suggestedCycleDay || 1} unit="" label={t?.pcosFieldCycle || "Cycle day"} />
                {suggestedCycleDay && String(suggestedCycleDay) !== String(form.cycleDay) && (
                  <button
                    type="button"
                    onClick={() => set("cycleDay")(String(suggestedCycleDay))}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-full bg-brand-50 dark:bg-brand-500/15 text-brand-800 dark:text-brand-200 text-sm font-semibold hover:bg-brand-100 transition"
                  >
                    <Sparkles className="w-4 h-4" aria-hidden="true" />
                    {(t?.trSuggestedDay || "Day {n}?").replace("{n}", suggestedCycleDay)}
                  </button>
                )}
              </div>
            </Field>
          );

          const acneField = (
            <Field
              key="acne"
              label={t?.pcosFieldAcne || "Acne"}
              value={has(form.acneSeverity) ? `${form.acneSeverity}/5` : ""}
              onClear={has(form.acneSeverity) ? () => set("acneSeverity")("") : null}
              t={t}
            >
              <ScaleButtons value={form.acneSeverity} max={5} onChange={set("acneSeverity")} name={t?.pcosFieldAcne || "Acne"} />
            </Field>
          );

          return isPcosMode
            ? [acneField, fatigueField, painField, cycleField, flowField, moodField, sleepField]
            : activeMode === "Cycle"
            ? [flowField, cycleField, painField, moodField, sleepField, fatigueField, acneField]
            : [flowField, moodField, painField, fatigueField, sleepField, cycleField, acneField];
        })()}
      </div>

      <div className="sticky bottom-3 z-10 flex flex-wrap items-center justify-end gap-2 rounded-3xl bg-white/90 dark:bg-slate-900/90 backdrop-blur border border-slate-200/80 dark:border-white/10 p-3 shadow-lg lg:static lg:bg-transparent lg:dark:bg-transparent lg:border-0 lg:shadow-none lg:p-0 lg:backdrop-blur-none">
        {editing && (
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[48px] px-5 rounded-full border border-slate-200 dark:border-white/15 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 transition"
          >
            {t?.pcosCancelEdit || "Cancel"}
          </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 min-h-[48px] px-7 rounded-full bg-brand-700 hover:bg-brand-800 text-white text-base font-bold shadow-md shadow-brand-700/25 disabled:opacity-60 transition motion-safe:active:scale-[0.98]"
        >
          <Check className="w-5 h-5" aria-hidden="true" />
          {submitting ? t?.pcosSaving || "Saving…" : editing ? t?.pcosSaveChanges || "Save changes" : t?.trSave || "Save"}
        </button>
      </div>
    </form>
  );
}
