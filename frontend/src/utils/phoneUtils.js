export function extractDialablePhone(phoneNote) {
  if (typeof phoneNote !== "string") return "";
  const cleaned = phoneNote.replace(/[^\d+]/g, "");
  const digitsOnly = cleaned.replace(/\D/g, "");
  return digitsOnly.length >= 5 ? cleaned : "";
}

export function buildSmsHref(phones, message) {
  const list = Array.isArray(phones)
    ? phones.map(extractDialablePhone).filter(Boolean)
    : [];
  const encodedBody = encodeURIComponent(message || "");
  if (list.length === 0) {
    return `sms:?body=${encodedBody}`;
  }
  return `sms:${list.join(",")}?body=${encodedBody}`;
}

export function buildMailtoHref(emails, subject, message) {
  const validEmails = Array.isArray(emails)
    ? emails
        .map((e) => (typeof e === "string" ? e.trim() : ""))
        .filter((e) => e.includes("@"))
    : [];
  if (validEmails.length === 0) return "";
  const toPart = validEmails.map((e) => encodeURIComponent(e)).join(",");
  return `mailto:${toPart}?subject=${encodeURIComponent(
    subject || "SOS! I Need Help"
  )}&body=${encodeURIComponent(message || "")}`;
}
