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
import { toneClasses } from "../cards/tones";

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

export const TOPIC_TONES = {
  everyday: "teal",
  online: "sky",
  support: "pink",
  rights: "amber",
};

export function lessonTone(id) {
  return TOPIC_TONES[topicForModule(id)] || "teal";
}

export function lessonStyle(id) {
  return toneClasses(lessonTone(id));
}
