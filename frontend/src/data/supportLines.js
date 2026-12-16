// Free support lines shown in the "Need support?" box at the end of each
// Education lesson. Numbers checked against the services' own or official
// government pages in December 2026; re-check them before each release.
//
// descKey points to a UI translation (see i18n/translations.js).

export const SUPPORT_LINES = {
  "eu-de": [
    {
      name: "Hilfetelefon „Gewalt gegen Frauen“",
      tel: "116016",
      display: "116 016",
      url: "https://www.hilfetelefon.de",
      descKey: "helpLineDe",
    },
  ],
  eu: [
    {
      name: "Find A Helpline",
      url: "https://findahelpline.com",
      display: "findahelpline.com",
      descKey: "helpLineOtherEu",
    },
  ],
  uk: [
    {
      name: "National Domestic Abuse Helpline (Refuge)",
      tel: "08082000247",
      display: "0808 2000 247",
      url: "https://www.nationaldahelpline.org.uk",
      descKey: "helpLineUkDa",
    },
    {
      name: "National Stalking Helpline",
      tel: "08088020300",
      display: "0808 802 0300",
      url: "https://www.stalkinghelpline.org",
      descKey: "helpLineUkStalking",
    },
  ],
  "us-ca": [
    {
      name: "National Domestic Violence Hotline",
      tel: "18007997233",
      display: "1-800-799-7233",
      sms: { number: "88788", body: "START" },
      url: "https://www.thehotline.org",
      descKey: "helpLineUs",
    },
    {
      name: "ShelterSafe",
      url: "https://sheltersafe.ca",
      display: "sheltersafe.ca",
      descKey: "helpLineCa",
    },
  ],
  in: [
    {
      name: "Women Helpline (Mission Shakti)",
      tel: "181",
      display: "181",
      url: "https://www.myscheme.gov.in/schemes/whl-181",
      descKey: "helpLineIn181",
    },
    {
      name: "National Commission for Women",
      tel: "14490",
      display: "14490",
      tel2: "7827170170",
      display2: "7827 170 170",
      url: "https://www.ncwwomenhelpline.in",
      descKey: "helpLineInNcw",
    },
  ],
  pk: [
    {
      name: "Ministry of Human Rights Helpline",
      tel: "1099",
      display: "1099",
      url: "https://mohr.gov.pk",
      descKey: "helpLinePk",
    },
  ],
  intl: [
    {
      name: "Find A Helpline",
      url: "https://findahelpline.com",
      display: "findahelpline.com",
      descKey: "helpLineIntl",
    },
  ],
};

// Number for "In danger right now? Call …". Police in Pakistan is 15
// nationwide (Rescue 1122 is ambulance/fire and not in every province).
// No single number works everywhere, so "intl" gets a sentence instead.
export const DANGER_NUMBER = {
  "eu-de": "112",
  eu: "112",
  uk: "999",
  "us-ca": "911",
  in: "112",
  pk: "15",
  intl: null,
};

// Emergency numbers per region for the Safety Resources numbers section.
// kind is translated: emergency / police / rescue (ambulance & fire).
export const REGION_EMERGENCY = {
  "eu-de": [
    { kind: "emergency", tel: "112" },
    { kind: "police", tel: "110" },
  ],
  eu: [{ kind: "emergency", tel: "112" }],
  uk: [
    { kind: "emergency", tel: "999" },
    { kind: "emergency", tel: "112" },
  ],
  "us-ca": [{ kind: "emergency", tel: "911" }],
  in: [{ kind: "emergency", tel: "112" }],
  pk: [
    { kind: "police", tel: "15" },
    { kind: "rescue", tel: "1122" },
  ],
  intl: [],
};

// Number for medical emergencies on the health pages. Same as DANGER_NUMBER,
// except Pakistan, where 15 is police and 1122 is ambulance & rescue.
export const MEDICAL_NUMBER = { ...DANGER_NUMBER, pk: "1122" };

// Official pages on equality and rights, for lessons that touch on the law.
export const RIGHTS_SOURCES = {
  "eu-de": { name: "Antidiskriminierungsstelle des Bundes", url: "https://www.antidiskriminierungsstelle.de" },
  eu: { name: "European Commission: Acting against discrimination", url: "https://commission.europa.eu/topics/equality-and-inclusion/acting-against-discrimination_en" },
  uk: { name: "GOV.UK: Discrimination, your rights", url: "https://www.gov.uk/discrimination-your-rights" },
  "us-ca": { name: "U.S. EEOC · Canadian Human Rights Commission", url: "https://www.eeoc.gov", url2: "https://www.chrc-ccdp.gc.ca" },
  in: { name: "National Commission for Women", url: "https://ncw.nic.in" },
  pk: { name: "Ministry of Human Rights", url: "https://mohr.gov.pk" },
  intl: null,
};

// Which Safety Resources guide continues each lesson, and which lessons are
// about laws or rights (these get the "laws differ by country" note).
export const LESSON_HELP = {
  "edu-1": { guide: "res-1" },
  "edu-2": { guide: "res-7" },
  "edu-3": { guide: "res-8" },
  "edu-4": { guide: "res-3", legal: true },
  "edu-5": { guide: "res-3" },
  "edu-6": { guide: "res-10", legal: true },
  "edu-7": { guide: "res-9" },
  "edu-8": { guide: "res-4", legal: true },
};

// Free mental-health / crisis lines for the Women's Health topics on stress
// and postpartum. Checked December 2026 (official or service sites).
// Pakistan and "other EU" link to the verified helpline directory because no
// single 24/7 line could be confirmed.
export const MENTAL_LINES = {
  "eu-de": [
    { name: "TelefonSeelsorge", tel: "08001110111", display: "0800 111 0 111", tel2: "08001110222", display2: "0800 111 0 222", url: "https://www.telefonseelsorge.de", descKey: "mentalLineDe" },
  ],
  eu: [{ name: "Find A Helpline", url: "https://findahelpline.com", display: "findahelpline.com", descKey: "mentalLineFind" }],
  uk: [{ name: "Samaritans", tel: "116123", display: "116 123", url: "https://www.samaritans.org", descKey: "mentalLineUk" }],
  "us-ca": [{ name: "988 Suicide & Crisis Lifeline", tel: "988", display: "988", url: "https://988lifeline.org", descKey: "mentalLineUs" }],
  in: [{ name: "Tele-MANAS", tel: "14416", display: "14416", url: "https://telemanas.mohfw.gov.in", descKey: "mentalLineIn" }],
  pk: [{ name: "Find A Helpline (Pakistan)", url: "https://findahelpline.com/countries/pk", display: "findahelpline.com", descKey: "mentalLineFind" }],
  intl: [{ name: "Find A Helpline", url: "https://findahelpline.com", display: "findahelpline.com", descKey: "mentalLineFind" }],
};
