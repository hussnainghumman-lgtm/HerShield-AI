// Separators between two numbers in one note, e.g. "0176 1234567, home 06221 12345".
const NUMBER_SEPARATOR = /[,;|]|\s\/\s|\s(?:or|oder)\s/i;

export function extractDialablePhone(phoneNote) {
  if (typeof phoneNote !== "string") return "";
  // "+49 (0)170 ..." is a common way to write German numbers, but the (0)
  // must not be dialled after the country code.
  const text = phoneNote.replace(/\(\s*0\s*\)/g, "");
  // Use the first number in the note instead of joining all digits together.
  for (const part of text.split(NUMBER_SEPARATOR)) {
    const digitsOnly = part.replace(/\D/g, "");
    if (digitsOnly.length >= 5) {
      // Keep a "+" only when it comes before the first digit.
      return /^\D*\+/.test(part) ? `+${digitsOnly}` : digitsOnly;
    }
  }
  return "";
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
