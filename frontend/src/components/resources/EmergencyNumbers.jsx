import React from "react";
import { ChevronDown, ExternalLink, MessageSquare, Phone, PhoneCall, Siren } from "lucide-react";
import { useRegion } from "../../context/RegionContext";
import { REGION_EMERGENCY, SUPPORT_LINES } from "../../data/supportLines";

const fill = (tpl, vars) => String(tpl).replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");

function kindLabel(t, kind) {
  if (kind === "police") return t?.numPolice || "Police";
  if (kind === "rescue") return t?.numRescue || "Ambulance & rescue";
  return t?.numEmergency || "Emergency";
}

export function EmergencyButtons({ t, numbers, size = "lg" }) {
  if (!numbers.length) {
    return (
      <p className="flex items-center gap-2 text-sm font-semibold text-red-700 dark:text-red-300">
        <Siren className="w-4 h-4 shrink-0" aria-hidden="true" />
        {t?.helpBoxEmergencyLocal || "In danger right now? Call your local emergency number."}
      </p>
    );
  }
  return (
    <div className="flex flex-wrap gap-2">
      {numbers.map((n) => (
        <a
          key={`${n.kind}-${n.tel}`}
          href={`tel:${n.tel}`}
          className={
            size === "lg"
              ? "inline-flex items-center gap-2.5 min-h-[52px] ps-3 pe-5 rounded-2xl bg-red-600 hover:bg-red-700 text-white shadow-md shadow-red-600/25 transition"
              : "inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-full bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-200 text-sm font-bold hover:bg-red-100 dark:hover:bg-red-500/25 transition"
          }
        >
          {size === "lg" ? (
            <>
              <span className="flex w-9 h-9 items-center justify-center rounded-xl bg-white/20">
                <Siren className="w-5 h-5" aria-hidden="true" />
              </span>
              <span className="flex flex-col leading-tight text-start">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-red-100">{kindLabel(t, n.kind)}</span>
                <span className="text-xl font-extrabold tabular-nums" dir="ltr">{n.tel}</span>
              </span>
            </>
          ) : (
            <>
              <Phone className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="font-medium opacity-80">{kindLabel(t, n.kind)}</span>
              <span dir="ltr" className="tabular-nums">{n.tel}</span>
            </>
          )}
        </a>
      ))}
    </div>
  );
}

export function SupportLine({ t, line, compact = false }) {
  if (compact) {
    return (
      <li className="text-sm">
        <span className="font-semibold text-navy-900 dark:text-white">{line.name}</span>{" "}
        {line.tel ? (
          <a href={`tel:${line.tel}`} className="font-bold text-teal-700 dark:text-teal-300 hover:underline tabular-nums whitespace-nowrap" dir="ltr">
            {line.display}
          </a>
        ) : (
          <a href={line.url} target="_blank" rel="noopener noreferrer" className="font-bold text-teal-700 dark:text-teal-300 hover:underline" dir="ltr">
            {line.display}
          </a>
        )}
      </li>
    );
  }
  return (
    <li className="flex flex-col rounded-2xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 p-4">
      <p className="text-sm font-bold text-navy-900 dark:text-white">{line.name}</p>
      <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{t?.[line.descKey]}</p>
      <div className="mt-auto pt-3 flex flex-wrap gap-2">
        {line.tel && (
          <a href={`tel:${line.tel}`} className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-full bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold transition">
            <Phone className="w-4 h-4" aria-hidden="true" />
            <span dir="ltr">{line.display}</span>
          </a>
        )}
        {line.tel2 && (
          <a href={`tel:${line.tel2}`} className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-full border border-teal-300 dark:border-teal-400/40 text-teal-800 dark:text-teal-200 text-sm font-bold hover:bg-teal-50 dark:hover:bg-teal-500/10 transition">
            <Phone className="w-4 h-4" aria-hidden="true" />
            <span dir="ltr">{line.display2}</span>
          </a>
        )}
        {line.sms && (
          <a href={`sms:${line.sms.number}?&body=${encodeURIComponent(line.sms.body)}`} className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-full border border-teal-300 dark:border-teal-400/40 text-teal-800 dark:text-teal-200 text-sm font-semibold hover:bg-teal-50 dark:hover:bg-teal-500/10 transition">
            <MessageSquare className="w-4 h-4" aria-hidden="true" />
            {fill(t?.helpTextMsg || "Text {body} to {number}", { body: line.sms.body, number: line.sms.number })}
          </a>
        )}
        <a href={line.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-full border border-slate-300 dark:border-white/15 text-slate-700 dark:text-slate-200 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-white/5 transition">
          <ExternalLink className="w-4 h-4" aria-hidden="true" />
          <span dir="ltr">{line.tel ? new URL(line.url).hostname.replace(/^www\./, "") : line.display}</span>
        </a>
      </div>
    </li>
  );
}

/**
 * Emergency and helpline numbers: the user's region first, with big call
 * buttons and the free support lines; every other region in a fold-out list.
 */
export default function EmergencyNumbers() {
  const { t, regions = [], regionId, currentRegion, regionAutoDetected } = useRegion() || {};
  const mine = REGION_EMERGENCY[regionId] || [];
  const myLines = SUPPORT_LINES[regionId] || SUPPORT_LINES.intl;
  const others = regions.filter((r) => r.id !== regionId);

  return (
    <section id="numbers" aria-labelledby="numbers-title" className="scroll-mt-28 rounded-[28px] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-slate-900/80 backdrop-blur p-6 sm:p-8 flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="numbers-title" className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-navy-900 dark:text-white">
            <PhoneCall className="w-5 h-5 text-red-600 dark:text-red-400" aria-hidden="true" />
            {t?.numTitle || "Emergency & helpline numbers"}
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {fill(t?.numForRegion || "Showing numbers for {region}.", { region: currentRegion?.label })}{" "}
            {regionAutoDetected
              ? t?.helpBoxAuto || "Picked from your device's time zone. You can change it at the top of the page."
              : t?.numChange || "You can change the region at the top of the page."}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.6fr)]">
        <div className="flex flex-col gap-3 rounded-3xl bg-red-50/80 dark:bg-red-500/10 border border-red-100 dark:border-red-500/20 p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-red-700 dark:text-red-300">
            {t?.numDangerTitle || "In danger right now"}
          </p>
          <EmergencyButtons t={t} numbers={mine} />
          <p className="text-xs leading-relaxed text-red-900/70 dark:text-red-100/70">
            {t?.numDangerNote || "Free from any phone, 24/7. Say where you are first."}
          </p>
        </div>
        <div className="flex flex-col gap-3">
          <p className="text-xs font-bold uppercase tracking-wide text-teal-700 dark:text-teal-300">
            {t?.numSupportTitle || "Free, confidential support"}
          </p>
          <ul className="grid gap-3 sm:grid-cols-2">
            {myLines.map((line) => (
              <SupportLine key={line.name} t={t} line={line} />
            ))}
          </ul>
        </div>
      </div>

      <details className="group rounded-2xl border border-slate-200 dark:border-white/10">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 text-sm font-bold text-navy-900 dark:text-white [&::-webkit-details-marker]:hidden">
          {t?.numOtherRegions || "Numbers for other countries"}
          <ChevronDown className="w-4 h-4 transition-transform group-open:rotate-180" aria-hidden="true" />
        </summary>
        <ul className="grid gap-3 px-5 pb-5 sm:grid-cols-2 lg:grid-cols-3">
          {others.map((region) => (
            <li key={region.id} className="rounded-2xl bg-slate-50 dark:bg-white/5 p-4 flex flex-col gap-2.5">
              <p className="text-sm font-bold text-navy-900 dark:text-white">{region.label}</p>
              <EmergencyButtons t={t} numbers={REGION_EMERGENCY[region.id] || []} size="sm" />
              <ul className="flex flex-col gap-1">
                {(SUPPORT_LINES[region.id] || []).map((line) => (
                  <SupportLine key={line.name} t={t} line={line} compact />
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </details>

      <p className="text-xs text-slate-500 dark:text-slate-400">
        {t?.numChecked || "Numbers checked against official sources in December 2026. HerShield does not place calls for you."}
      </p>
    </section>
  );
}
