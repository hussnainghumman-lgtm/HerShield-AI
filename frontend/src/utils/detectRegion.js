// Guess the user's helpline region from the device's time zone (and, as a
// fallback, the browser language). This needs no location permission and
// sends nothing anywhere: both values are already on the device.

const EU_COUNTRIES = new Set([
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE",
  "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE",
]);

// Time zones of EU member states (IANA names, including common aliases).
const EU_ZONES = new Set([
  "Europe/Vienna", "Europe/Brussels", "Europe/Sofia", "Europe/Zagreb", "Asia/Nicosia",
  "Asia/Famagusta", "Europe/Nicosia", "Europe/Prague", "Europe/Copenhagen", "Europe/Tallinn",
  "Europe/Helsinki", "Europe/Mariehamn", "Europe/Paris", "Europe/Berlin", "Europe/Busingen",
  "Europe/Athens", "Europe/Budapest", "Europe/Dublin", "Europe/Rome", "Europe/Riga",
  "Europe/Vilnius", "Europe/Luxembourg", "Europe/Malta", "Europe/Amsterdam", "Europe/Warsaw",
  "Europe/Lisbon", "Atlantic/Madeira", "Atlantic/Azores", "Europe/Bucharest",
  "Europe/Bratislava", "Europe/Ljubljana", "Europe/Madrid", "Africa/Ceuta", "Atlantic/Canary",
  "Europe/Stockholm",
]);

const GERMANY_ZONES = new Set(["Europe/Berlin", "Europe/Busingen"]);
const INDIA_ZONES = new Set(["Asia/Kolkata", "Asia/Calcutta"]);
const UK_ZONES = new Set(["Europe/London", "Europe/Belfast", "GB", "GB-Eire"]);
const PK_ZONES = new Set(["Asia/Karachi"]);

// US & Canada: every America/* zone that belongs to either country, plus Hawaii.
const US_CA_PREFIXES = ["US/", "Canada/"];
const US_CA_ZONES = new Set([
  "America/New_York", "America/Detroit", "America/Kentucky/Louisville",
  "America/Kentucky/Monticello", "America/Indiana/Indianapolis", "America/Indiana/Vincennes",
  "America/Indiana/Winamac", "America/Indiana/Marengo", "America/Indiana/Petersburg",
  "America/Indiana/Vevay", "America/Indiana/Tell_City", "America/Indiana/Knox",
  "America/Chicago", "America/Menominee", "America/North_Dakota/Center",
  "America/North_Dakota/New_Salem", "America/North_Dakota/Beulah", "America/Denver",
  "America/Boise", "America/Phoenix", "America/Los_Angeles", "America/Anchorage",
  "America/Juneau", "America/Sitka", "America/Metlakatla", "America/Yakutat", "America/Nome",
  "America/Adak", "Pacific/Honolulu", "America/St_Johns", "America/Halifax",
  "America/Glace_Bay", "America/Moncton", "America/Goose_Bay", "America/Toronto",
  "America/Montreal", "America/Nipigon", "America/Thunder_Bay", "America/Iqaluit",
  "America/Winnipeg", "America/Rankin_Inlet", "America/Resolute", "America/Regina",
  "America/Swift_Current", "America/Edmonton", "America/Cambridge_Bay", "America/Inuvik",
  "America/Yellowknife", "America/Vancouver", "America/Whitehorse", "America/Dawson",
  "America/Dawson_Creek", "America/Fort_Nelson", "America/Creston", "America/Atikokan",
  "America/Blanc-Sablon",
]);

function fromTimeZone(tz) {
  if (!tz) return null;
  if (GERMANY_ZONES.has(tz)) return "eu-de";
  if (EU_ZONES.has(tz)) return "eu";
  if (INDIA_ZONES.has(tz)) return "in";
  if (UK_ZONES.has(tz)) return "uk";
  if (PK_ZONES.has(tz)) return "pk";
  if (US_CA_ZONES.has(tz) || US_CA_PREFIXES.some((p) => tz.startsWith(p))) return "us-ca";
  return null;
}

function fromLocale(locale) {
  const country = String(locale || "").split(/[-_]/)[1]?.toUpperCase();
  if (!country) return null;
  if (country === "DE") return "eu-de";
  if (EU_COUNTRIES.has(country)) return "eu";
  if (country === "IN") return "in";
  if (country === "GB") return "uk";
  if (country === "PK") return "pk";
  if (country === "US" || country === "CA") return "us-ca";
  return null;
}

/**
 * Returns one of the EMERGENCY_REGIONS ids. A time zone that clearly belongs
 * to another country wins over the browser language (people often keep an
 * English browser abroad); "intl" when nothing matches.
 */
export function detectRegion(timeZone, locale) {
  const byZone = fromTimeZone(timeZone);
  if (byZone) return byZone;
  // Only trust the language when the time zone is missing or generic (UTC).
  if (!timeZone || /^(Etc\/|UTC$|GMT$)/.test(timeZone)) {
    return fromLocale(locale) || "intl";
  }
  return "intl";
}

export function detectRegionFromDevice() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const locale = typeof navigator !== "undefined" ? navigator.language : "";
    return detectRegion(tz, locale);
  } catch {
    return "eu-de";
  }
}
