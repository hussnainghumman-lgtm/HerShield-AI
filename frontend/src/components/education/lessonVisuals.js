import {
  Eye,
  Smartphone,
  Users,
  Wallet,
  ShieldCheck,
  FileText,
  Hand,
  Scale,
  BookOpen,
} from "lucide-react";
import { topicForModule } from "../../utils/educationUtils";

const ICONS = {
  "edu-1": Eye,
  "edu-2": Smartphone,
  "edu-3": Users,
  "edu-4": Wallet,
  "edu-5": ShieldCheck,
  "edu-6": FileText,
  "edu-7": Hand,
  "edu-8": Scale,
};

export function lessonIcon(id) {
  return ICONS[id] || BookOpen;
}

// Full class strings so Tailwind keeps them in the build.
const TOPIC_STYLES = {
  everyday: {
    tile: "bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300",
    hero: "from-brand-100 to-brand-50 text-brand-700 dark:from-brand-500/20 dark:to-brand-500/5 dark:text-brand-300",
  },
  online: {
    tile: "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
    hero: "from-sky-100 to-brand-50 text-sky-700 dark:from-sky-500/20 dark:to-brand-500/5 dark:text-sky-300",
  },
  support: {
    tile: "bg-pink-100 text-pink-700 dark:bg-pink-500/15 dark:text-pink-300",
    hero: "from-pink-100 to-brand-50 text-pink-700 dark:from-pink-500/20 dark:to-brand-500/5 dark:text-pink-300",
  },
  rights: {
    tile: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
    hero: "from-amber-100 to-brand-50 text-amber-700 dark:from-amber-500/20 dark:to-brand-500/5 dark:text-amber-300",
  },
};

export function lessonStyle(id) {
  return TOPIC_STYLES[topicForModule(id)] || TOPIC_STYLES.everyday;
}
