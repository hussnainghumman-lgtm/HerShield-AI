# HerShield AI — Marketing & Client Sales Presentation

**Presented by:** Team HSVATA (Hussnain, Simprab, Timothy, Wishwas, Ankith, Aveesh)  
**Target Audience:** Universities, Municipalities, Women's Advocacy NGOs, Employers & Healthcare Networks  
**Live Product:** [https://hershieldai-315726698357.europe-west2.run.app/](https://hershieldai-315726698357.europe-west2.run.app/)  
**Date Updated:** 18 December 2026

---

## Slide 1 — Title & Value Proposition

### HerShield AI: Personal Safety, Health Literacy & Calm Support in One Privacy-First Platform
* **One-Line Pitch:** Empower women across campuses, commutes, and clinics with instant SOS coordination, verified nearby shelter discovery, confidential AI guidance, and doctor-ready hormonal health tracking—without sacrificing personal location privacy.
* **Built & Verified:** Live Cloud Run deployment (`europe-west2`), installable Mobile PWA (`#6D28D9`), 9 languages (including RTL & Gurmukhi Punjabi), `49/49` automated quality checks.

> **Speaker Notes:** Open with clarity and confidence: users shouldn't need five fragmented apps in an urgent moment. HerShield AI brings emergency readiness, verified local help, multilingual education, and clinical tracking into one fast, discreet web and mobile app.

---

## Slide 2 — The Market Problem We Solve

1. **Fragmented Everyday Tools:** Women currently switch between messaging apps for live check-ins, generic maps that mix regular hotels with women-only hostels, scattered websites for emergency numbers across countries, and unorganized notes before doctor visits.
2. **Privacy & Surveillance Risk:** Most location-sharing consumer apps permanently store movement histories in cloud databases—creating risk on shared phones or partner-monitored devices.
3. **Language & Accessibility Gaps:** International students, travelers, and migrant communities face emergency portals available only in one language and requiring App Store downloads that leave visible device traces.

> **Speaker Notes:** Frame this for the client (e.g., university student welfare office or city safety program): fragmentation drops adoption, and tracking logs create liability. HerShield AI removes both barriers.

---

## Slide 3 — The Product: Core Value Modules

1. **Member-Gated Emergency SOS & Check-In Safety Timer**
   * Always-visible **Immediate Danger Callout** (`112`, `110`, `911`, `999`) for every visitor.
   * Signed-in members unlock **30-minute Live Location Tracking** (extendable up to `2 hours` on the same link via `SosLiveKeeper`), an app-wide **Check-In Timer** (`CheckInWatcher`), one-tap `tel:` dialing to trusted contacts, Single vs. All Contacts SMS/WhatsApp/Email dispatch, floating **Global Quick SOS**, and discreet Web Audio **Fake Call**.
2. **Resilient Nearby Help, Walking Routes & Women-Only Stays**
   * Interactive Leaflet map locating **Police**, **Hospitals**, **Pharmacies**, **Women's Support Centres**, and strictly filtered **Women-Only Stays** (plus Google Maps fallback, offline **Saved Safe Places**, OSRM walking routes, and automatic IP/search fallback when GPS is restricted).
3. **Persistent `"Ask AI"` Safety & Wellness Companion**
   * Real-time streaming guidance (`/assistant` + floating `ChatWidget`) in **9 languages** with interactive tick-off checklists (`users/{uid}/checklists`), starred chats (`users/{uid}/starredChats`), suggested follow-up chips, and instant urgent **`Call` + `Open SOS`** escalation.
4. **Interactive Education Quizzes & Clinical Symptom Tracker**
   * **10 Safety Guides**, **8 Multi-Step Lessons** with translated *"What would you do?"* quizzes, **8 Women's Health Guides**, and a **4-Mode Women's Symptom Tracker** (`Cycle`, `PCOS`, `Perimenopause`, `Postpartum`) generating 6 KPIs, 4 SVG charts, CSV exports, and one-click printable PDF doctor reports.

---

## Slide 4 — Why HerShield AI Wins (Competitive Differentiation)

| Capability | Typical Consumer Safety App | HerShield AI |
|---|---|---|
| **Location History Storage** | Stored permanently in vendor DBs | **Ephemeral RAM only** (`30m` TTL, zero disk trail) |
| **Discreet Device Exit** | Close app manually | **Double-`Esc` Quick Exit** swaps to neutral study notes & wipes active AI chat memory |
| **App Store Footprint** | Public download history required | **Installable Offline PWA** directly from browser (`Capacitor` store build ready for Phase 3) |
| **Multilingual Reach** | 1–2 languages | **9 Languages + Full RTL** (`en, de, fr, es, ar, ur, hi, zh, pa`) + localized Voice-to-Text |
| **Regional Accuracy** | Hardcoded single-country number | **7 Whitelisted Regions** (Germany/EU, UK, US/CA, India, Pakistan, International) |
| **Clinical Support** | Unstructured notes | **PostgreSQL 3NF Tracker** keeping explicit `0` separate from skipped `null` + print PDFs |

---

## Slide 5 — Enterprise Trust, Security & Architecture

* **Zero Client-Side Secret Exposure:** `GEMINI_API_KEY` and SQL credentials stay strictly inside server environment variables (`server.js`).
* **Strict Data Ownership & Isolation:** Firebase Auth + Firestore Security Rules isolate personal contacts, checklists, and starred chats per UID; PostgreSQL endpoints verify Firebase Bearer tokens server-side (`requireAuth`) on every query.
* **Resilient Offline Readiness:** Trusted contacts, Saved Safe Places, AI checklists, check-in timers, and guides remain accessible even if mobile data drops.
* **Automated Quality Assurance:** Continuous GitHub Actions CI running `49/49` automated unit & security tests (including XSS/secret scans and CSV formula neutralization), ESLint, and Workbox PWA builds.

---

## Slide 6 — Client Deployment Models & Impact

1. **Universities & Student Accommodation Providers:**
   * Offer multilingual arriving students instant access to local `112`/`110`/`999` help, verified night commute tracking, and interactive campus safety & rights quizzes.
2. **Municipalities, NGOs & Support Networks:**
   * Configure regional emergency numbers across diverse immigrant communities (`ar`, `ur`, `hi`, `pa`, `zh`, etc.) without app-store gatekeeping or central surveillance liability.
3. **Women's Health Clinics & Wellness Programs:**
   * Standardize pre-visit cycle, PCOS, perimenopause, and postpartum diaries with structured printable consultation summaries.

---

## Slide 7 — Delivery Model & Roadmap

* **Available Immediately (Web + Installable PWA):** Single unified Node.js/Express + React deployment ready on Google Cloud Run (`europe-west2`) backed by Firebase & Cloud SQL PostgreSQL. Instant zero-review helpline updates.
* **Phase 3 Native Store Expansion (Capacitor):** Optional `.aab` / `.ipa` store builds wrapping the existing frontend for biometric lock and native push reminders without rebuilding backend logic.

---

## Slide 8 — Live Demo Plan & Partnership Call to Action

### 3-Minute Client Demo Script
1. **Home & Immediate Safety (45s):** Switch UI region/language live (`Germany & EU` → `pa` / `ar`), show `112/110` callout, preview `"A safer route, in 4 steps"`, and trigger **Double-`Esc` Quick Exit**.
2. **SOS, Check-In Timer & Nearby Help (60s):** Show Check-In Timer & Fake Call, open `/location`, filter **Women-Only Stays**, calculate a walking route, and bookmark a Safe Place offline.
3. **Persistent AI & Symptom Tracker (60s):** Ask `"Ask AI"` a safety prep question, tick off the generated checklist, view it on Dashboard, and open `/health/pcos-tracker` (`Cycle` / `PCOS` filter + Printable Doctor Report).

**Next Step:** Launch a 30-day pilot with custom regional helplines, organization branding, and zero user-tracking telemetry.
