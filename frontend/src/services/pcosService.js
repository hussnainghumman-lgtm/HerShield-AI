import { auth } from "../firebase/config";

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

export const PCOS_EDUCATION_CARDS = [
  {
    title: "Common Signs",
    description:
      "Irregular or absent periods, elevated androgen indicators (such as persistent acne or excess facial/body hair), chronic pelvic pain, and polycystic ovarian morphology on ultrasound.",
  },
  {
    title: "Why Structured Tracking Helps",
    description:
      "Consistent cycle, pain, fatigue, acne, and sleep logs help clinicians evaluate longitudinal patterns over 3–6 months rather than relying on memory alone.",
  },
  {
    title: "Care Pathways",
    description:
      "Evidence-based care combines individualized nutrition, sustainable physical activity, restorative sleep support, targeted pain management, and medical therapy guided by a clinician.",
  },
];

export const PCOS_CLINICAL_REFERENCES = [
  {
    org: "World Health Organization (WHO)",
    title: "Polycystic ovary syndrome (PCOS) Fact Sheet",
    url: "https://www.who.int/news-room/fact-sheets/detail/polycystic-ovary-syndrome",
  },
  {
    org: "World Health Organization (WHO)",
    title: "Endometriosis Fact Sheet",
    url: "https://www.who.int/news-room/fact-sheets/detail/endometriosis",
  },
  {
    org: "NIH / NICHD",
    title: "Polycystic Ovary Syndrome (PCOS) Overview & Symptoms",
    url: "https://www.nichd.nih.gov/health/topics/pcos",
  },
  {
    org: "UK National Health Service (NHS)",
    title: "Polycystic Ovary Syndrome: Symptoms, Diagnosis & Management",
    url: "https://www.nhs.uk/conditions/polycystic-ovary-syndrome-pcos/",
  },
  {
    org: "American College of Obstetricians and Gynecologists (ACOG)",
    title: "Polycystic Ovary Syndrome FAQ",
    url: "https://www.acog.org/womens-health/faqs/polycystic-ovary-syndrome-pcos",
  },
];

async function getAuthHeaders() {
  const currentUser = auth?.currentUser;
  if (!currentUser) {
    throw new Error("Please sign in to access your symptom logs.");
  }
  const token = await currentUser.getIdToken();
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

export async function fetchPcosLogs({ startDate = "", endDate = "", focusMode = "" } = {}) {
  const headers = await getAuthHeaders();
  const params = new URLSearchParams();
  if (startDate) params.set("startDate", startDate);
  if (endDate) params.set("endDate", endDate);
  if (focusMode) params.set("focusMode", focusMode);
  const query = params.toString();

  const response = await fetch(`/api/pcos-logs${query ? `?${query}` : ""}`, {
    method: "GET",
    headers,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.error || "Unable to load symptom logs right now.");
  }
  return data;
}

export async function createPcosLog(entry) {
  const headers = await getAuthHeaders();
  const response = await fetch("/api/pcos-logs", {
    method: "POST",
    headers,
    body: JSON.stringify(entry),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.error || "Unable to save symptom entry right now.");
  }
  return data.log;
}

export async function seedSamplePcosLogs() {
  const headers = await getAuthHeaders();
  const response = await fetch("/api/pcos-logs/sample", {
    method: "POST",
    headers,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.error || "Unable to load sample symptom entries right now.");
  }
  return data.seeded || [];
}

export async function updatePcosLog(id, entry) {
  const headers = await getAuthHeaders();
  const response = await fetch(`/api/pcos-logs/${id}`, {
    method: "PATCH",
    headers,
    body: JSON.stringify(entry),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.error || "Unable to update symptom entry right now.");
  }
  return data.log;
}

export async function deletePcosLog(id) {
  const headers = await getAuthHeaders();
  const response = await fetch(`/api/pcos-logs/${id}`, {
    method: "DELETE",
    headers,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.error || "Unable to remove symptom entry right now.");
  }
  return data;
}
