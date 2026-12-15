// Colour tones shared by the topic cards on Education, Safety Resources
// and Women's Health. Full class strings so Tailwind keeps them.
// Cards avoid "brand" (purple): it blends into the lavender page background.
export const TONES = {
  brand: {
    tile: "bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300",
    bar: "bg-brand-500",
    hero: "from-brand-100 to-brand-50 text-brand-700 dark:from-brand-500/20 dark:to-brand-500/5 dark:text-brand-300",
  },
  sky: {
    tile: "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
    bar: "bg-sky-500",
    hero: "from-sky-100 to-brand-50 text-sky-700 dark:from-sky-500/20 dark:to-brand-500/5 dark:text-sky-300",
  },
  pink: {
    tile: "bg-pink-100 text-pink-700 dark:bg-pink-500/15 dark:text-pink-300",
    bar: "bg-pink-500",
    hero: "from-pink-100 to-brand-50 text-pink-700 dark:from-pink-500/20 dark:to-brand-500/5 dark:text-pink-300",
  },
  amber: {
    tile: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
    bar: "bg-amber-500",
    hero: "from-amber-100 to-brand-50 text-amber-700 dark:from-amber-500/20 dark:to-brand-500/5 dark:text-amber-300",
  },
  teal: {
    tile: "bg-teal-100 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300",
    bar: "bg-teal-500",
    hero: "from-teal-100 to-sky-50 text-teal-700 dark:from-teal-500/20 dark:to-teal-500/5 dark:text-teal-300",
  },
  orange: {
    tile: "bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300",
    bar: "bg-orange-500",
    hero: "from-orange-100 to-amber-50 text-orange-700 dark:from-orange-500/20 dark:to-orange-500/5 dark:text-orange-300",
  },
  emerald: {
    tile: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
    bar: "bg-emerald-500",
    hero: "from-emerald-100 to-brand-50 text-emerald-700 dark:from-emerald-500/20 dark:to-brand-500/5 dark:text-emerald-300",
  },
};

export function toneClasses(tone) {
  return TONES[tone] || TONES.sky;
}
