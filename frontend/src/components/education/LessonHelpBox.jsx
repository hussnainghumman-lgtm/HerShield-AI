import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronRight, ExternalLink, HeartHandshake, MessageSquare, Phone, Scale, Siren } from "lucide-react";
import { useRegion } from "../../context/RegionContext";
import { SAFETY_RESOURCES } from "../../data/mockData";
import { DANGER_NUMBER, LESSON_HELP, RIGHTS_SOURCES, SUPPORT_LINES } from "../../data/supportLines";
import InfoDialog from "../cards/InfoDialog";

const fill = (tpl, vars) => String(tpl).replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");

function EmergencyLine({ t, number }) {
  if (!number) {
    return (
      <p className="flex items-center gap-2 text-sm font-semibold text-red-700 dark:text-red-300">
        <Siren className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{t?.helpBoxEmergencyLocal || "In danger right now? Call your local emergency number."}</span>
      </p>
    );
  }
  const [before, after] = (t?.helpBoxEmergency || "In danger right now? Call {number}.").split("{number}");
  return (
    <p className="flex items-center gap-2 text-sm font-semibold text-red-700 dark:text-red-300">
      <Siren className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>
        {before}
        <a href={`tel:${number}`} className="underline underline-offset-2" dir="ltr">{number}</a>
        {after}
      </span>
    </p>
  );
}

// Small "Need support?" card at the end of a lesson. Clicking it opens a
// pop-up with the matching Safety Resources guide, free support lines for the
// user's region and, for lessons about the law, a note that laws differ by
// country with an official source.
export default function LessonHelpBox({ lessonId }) {
  const { t, currentRegion, regionId, regionAutoDetected, localizedContent } = useRegion() || {};
  const [open, setOpen] = useState(false);
  const help = LESSON_HELP[lessonId] || {};
  const resources = localizedContent?.safetyResources || SAFETY_RESOURCES;
  const guide = resources.find((r) => r.id === help.guide);
  const lines = SUPPORT_LINES[regionId] || SUPPORT_LINES.intl;
  const rights = help.legal ? RIGHTS_SOURCES[regionId] : null;
  const emergency = regionId in DANGER_NUMBER ? DANGER_NUMBER[regionId] : "112";
  const title = t?.helpBoxTitle || "Need support?";
  const intro = t?.helpBoxIntro || "If this lesson sounds like your situation, you don't have to handle it alone.";

  return (
    <>
      <section className="rounded-[28px] border border-teal-200 dark:border-teal-400/25 bg-gradient-to-br from-teal-50 via-white to-pink-50 dark:from-teal-500/10 dark:via-slate-900 dark:to-pink-500/10 p-5 flex flex-col gap-3">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
          className="group flex items-center gap-3 text-start w-full rounded-2xl -m-1 p-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
        >
          <span className="flex w-11 h-11 shrink-0 items-center justify-center rounded-2xl bg-teal-600 text-white">
            <HeartHandshake className="w-5 h-5" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-bold text-navy-900 dark:text-white">{title}</span>
            <span className="mt-0.5 block text-sm leading-relaxed text-slate-600 dark:text-slate-300">{intro}</span>
          </span>
          <span className="flex w-9 h-9 shrink-0 items-center justify-center rounded-full bg-white dark:bg-white/10 border border-teal-200 dark:border-teal-400/30 text-teal-700 dark:text-teal-200 transition group-hover:bg-teal-600 group-hover:text-white group-hover:border-teal-600">
            <ChevronRight className="w-5 h-5 rtl:rotate-180" aria-hidden="true" />
          </span>
        </button>
        <EmergencyLine t={t} number={emergency} />
      </section>

      <InfoDialog
        open={open}
        onClose={() => setOpen(false)}
        icon={HeartHandshake}
        tone="teal"
        eyebrow={fill(t?.helpBoxForRegion || "Free support · {region}", { region: currentRegion?.label })}
        title={title}
        closeLabel={t?.cardClose || "Close"}
      >
        <p className="text-base leading-relaxed text-slate-700 dark:text-slate-200">{intro}</p>

        {guide && (
          <Link
            to={`/resources?guide=${guide.id}`}
            className="group flex items-center gap-3 rounded-2xl bg-teal-50 dark:bg-teal-500/10 border border-teal-200 dark:border-teal-400/25 px-4 py-3 hover:border-teal-400 transition"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-bold uppercase tracking-wide text-teal-700 dark:text-teal-300">
                {t?.helpBoxGuide || "Next step"}
              </span>
              <span className="block text-sm font-semibold text-navy-900 dark:text-white">{guide.title}</span>
            </span>
            <ArrowRight className="w-4 h-4 text-teal-700 dark:text-teal-300 transition group-hover:translate-x-0.5 rtl:rotate-180" aria-hidden="true" />
          </Link>
        )}

        <div className="flex flex-col gap-2">
          <ul className="grid gap-3 sm:grid-cols-2">
            {lines.map((line) => (
              <li key={line.name} className="flex flex-col rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 px-4 py-3">
                <p className="text-sm font-semibold text-navy-900 dark:text-white">{line.name}</p>
                <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">{t?.[line.descKey]}</p>
                <div className="mt-auto pt-3 flex flex-wrap gap-2">
                  {line.tel && (
                    <a
                      href={`tel:${line.tel}`}
                      className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-full bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold transition"
                    >
                      <Phone className="w-4 h-4" aria-hidden="true" />
                      <span dir="ltr">{line.display}</span>
                    </a>
                  )}
                  {line.tel2 && (
                    <a
                      href={`tel:${line.tel2}`}
                      className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-full border border-teal-300 dark:border-teal-400/40 text-teal-800 dark:text-teal-200 text-sm font-bold hover:bg-teal-50 dark:hover:bg-teal-500/10 transition"
                    >
                      <Phone className="w-4 h-4" aria-hidden="true" />
                      <span dir="ltr">{line.display2}</span>
                    </a>
                  )}
                  {line.sms && (
                    <a
                      href={`sms:${line.sms.number}?&body=${encodeURIComponent(line.sms.body)}`}
                      className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-full border border-teal-300 dark:border-teal-400/40 text-teal-800 dark:text-teal-200 text-sm font-semibold hover:bg-teal-50 dark:hover:bg-teal-500/10 transition"
                    >
                      <MessageSquare className="w-4 h-4" aria-hidden="true" />
                      {fill(t?.helpTextMsg || "Text {body} to {number}", { body: line.sms.body, number: line.sms.number })}
                    </a>
                  )}
                  <a
                    href={line.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-full border border-slate-300 dark:border-white/15 text-slate-700 dark:text-slate-200 text-sm font-semibold hover:bg-white dark:hover:bg-white/5 transition"
                  >
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                    <span dir="ltr">{line.tel ? new URL(line.url).hostname.replace(/^www\./, "") : line.display}</span>
                  </a>
                </div>
              </li>
            ))}
          </ul>
          {regionAutoDetected && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t?.helpBoxAuto || "Picked from your device's time zone. You can change it at the top of the page."}
            </p>
          )}
        </div>

        {help.legal && (
          <div className="flex items-start gap-2.5 rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-400/25 px-4 py-3">
            <Scale className="w-4 h-4 mt-0.5 shrink-0 text-amber-700 dark:text-amber-300" aria-hidden="true" />
            <div className="text-sm text-amber-900 dark:text-amber-100">
              <p>{t?.helpBoxLegal || "Laws differ by country. This lesson is general information, not legal advice."}</p>
              {rights && (
                <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
                  <a href={rights.url} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-2">
                    {t?.helpBoxLegalLink || "Official information on your rights"}: {rights.name.split(" · ")[0]}
                  </a>
                  {rights.url2 && (
                    <a href={rights.url2} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-2">
                      {rights.name.split(" · ")[1]}
                    </a>
                  )}
                </p>
              )}
            </div>
          </div>
        )}

        <EmergencyLine t={t} number={emergency} />
      </InfoDialog>
    </>
  );
}
