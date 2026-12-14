# HerShield AI — MSc Project Progress Report (Phase 1 + Phase 2 Final)

**Project Title:** HerShield AI – Women's Safety, Health & Empowerment Platform  
**Module:** MSc *Fundamentals of Database Technologies*  
**Date Updated:** 14 December 2026  
**GitHub Repository:** `https://github.com/hussnainghumman-lgtm/HerShield-AI`  
**Live Deployment URL:** `https://hershieldai-315726698357.europe-west2.run.app/`

---

## Executive Summary

**HerShield AI** is a privacy-first digital safety, health literacy, and personal support web platform designed to consolidate workflows that women normally have to split across fragmented apps: activating an emergency SOS with live GPS sharing, locating nearby emergency services and women-only stays, managing trusted contacts, logging hormonal symptoms across different life stages, and preparing structured reports for clinical consultations.

To solve both unstructured personal-network workflows and strict clinical-analytics queries without compromising location privacy, the platform implements a **four-tier Polyglot Persistence architecture**:
1. **Firebase Authentication & Cloud Firestore (NoSQL Document DB)** for user identity, personal check-in status, and owner-isolated trusted contacts.
2. **Google Cloud SQL — PostgreSQL (3NF Relational DB via Drizzle ORM)** for validated **Women's Symptom Tracking** (`Cycle & PCOS`, `Perimenopause`, and `Postpartum` modes) with database-level `CHECK` constraints, `ON DELETE CASCADE` integrity, inline updates (`PATCH`/`PUT`), and formula-safe CSV exports.
3. **Ephemeral In-Memory Live Share Rooms (SSE)** for 30-minute SOS and commute location streaming with zero disk persistence.
4. **Browser Offline Cache (`localStorage` + Workbox PWA)** ensuring trusted emergency contacts, bookmarked Safe Places, safety guides, and Quick Exit remain functional even without network connectivity.

---

## 1. Introduction

Women navigating personal safety, solo travel, or chronic hormonal conditions frequently rely on separate messaging apps, mapping tools, paper symptom diaries, and unverified web searches. In urgent or low-connectivity moments, switching across tools increases friction and risks exposing sensitive personal history.

HerShield AI addresses this gap through a unified React 18 Progressive Web App backed by an Express 5 API server (`server.js`) and polyglot cloud data stores. Every feature maintains clear clinical and emergency boundaries: the **Women's Symptom Tracker** and **Women's Health Hub** support clinician consultations rather than diagnosing conditions, while **Emergency SOS** pairs a highlighted regional helpline callout (`112 (Emergency) / 110 (Police)` for Germany & EU, plus UK, US/CA, Pakistan, and International presets) with manual one-tap alert dispatch via Web Share, WhatsApp, SMS, or Email.

---

## 2. Tech Stack & Architectural Reasoning

| Layer | Selected Technology | Engineering & Academic Rationale |
|---|---|---|
| **Frontend & Design System** | React 18, Vite 5, Tailwind CSS 3 (`darkMode: "class"`), Lucide React | Modularizes SOS drawers, Leaflet maps, symptom forms, and custom SVG analytics; applies bespoke full-card module artwork (`ModuleArtworkCard`), bold primary navigation, Light/Dark Night mode, and `@media print` doctor reports without heavy UI library bloat. |
| **Client Routing & Privacy UX** | React Router v6 (`ProtectedRoute`) | Separates public safety/map routes from member-only dashboard/contacts/tracker pages; enforces scroll-to-top route restoration and instant Double-`Esc` Quick Exit (`/focus-notes`) replacing browser history. |
| **Geospatial & Routing Stack** | Leaflet, React-Leaflet, OSM Overpass + Nominatim, OSRM Foot Router | Avoids proprietary map lock-in while delivering continuous `watchPosition` tracking, walking route polylines, city/postcode geocoding, and filtered Women-Only Stays discovery with a Google Maps search fallback. |
| **Unified Backend API** | Node.js 22 (native TypeScript), Express 5 (`server.js`, Port `3000`) | Hosts the built SPA and 16 REST/SSE endpoints under one origin; isolates `GEMINI_API_KEY` and PostgreSQL credentials server-side; applies sliding-window rate limits and server-side TTL caches. |
| **NoSQL & Auth Tier** | Firebase Auth + Cloud Firestore (`europe-west2` / `hershield-ai-80fbc`) | Matches hierarchical `users/{uid}/contacts/{contactId}` ownership rules and atomic `writeBatch` primary-contact updates, plus client password-reset support. |
| **Relational Tier (3NF)** | Google Cloud SQL (PostgreSQL), Drizzle ORM, `pg` | Enforces strict domain rules (`CHECK` constraints on `cycle_day`, `pain_level`, `fatigue_level`, `acne_severity`, `sleep_hours`, `menstrual_flow`, and `focus_mode`), indexed `(user_id, log_date)` range queries, and nullable ratings distinct from explicit `0`. |
| **AI & Voice Interface** | `@google/genai` (`sendMessageStream`), Web Speech API | Streams responses via SSE with automatic failover (`gemini-3.5-flash-lite` primary → `gemini-4-hydrogen` with `ThinkingLevel.LOW` fallback) and 8-language browser Voice-to-Text dictation. |
| **Internationalization** | Custom 8-Language & RTL Engine | Full UI, content, chart, report, and AI prompt localization for `en`, `de`, `fr`, `es`, `ar` (RTL), `ur` (RTL), `hi`, and `zh`. |
| **Offline & QA Automation** | Workbox PWA (`vite-plugin-pwa`), `localStorage`, Node Test Runner (`24/24`), ESLint v10 | Custom purple-themed PWA (`#6D28D9`); caches guides, contacts, and Saved Safe Places offline; CI pipeline validates 24 automated assertions, linting, and production compilation. |

---

## 3. Components, Modules & Features

### 3.1 Public Safety, SOS & Location Modules
1. **Home Page, Emergency SOS 2.0, Call Contact, Fake Call & Global Quick SOS (`/`, `HomePage.jsx`, `SOSButton.jsx`, `GlobalSosLauncher.jsx`, `FakeCallModal.jsx`, `ImmediateDangerCallout.jsx`):**
   - Displays a high-visibility red **Immediate Danger Callout** with region-aware numbers (`112 (Emergency) / 110 (Police)` for Germany & EU) and one-tap `tel:` quick-dial buttons across SOS and Live Tracking screens.
   - **Upgraded SOS (`SOS — I Need Help`):** Captures GPS coordinates, opens a 30-minute Live Track Link (`/track/:sessionId`), adds one-tap **`tel:` Call** buttons for primary/selected contacts (plus **Single vs. All Contacts** alerting and quick preset situation messages: *Walking Home*, *Check-In*, *Urgent Help*), falls back automatically to cached offline contacts, supports 8-language Voice-to-Text dictation, and dispatches alerts via Share, WhatsApp, SMS, Email, or Copy.
   - **Global Quick SOS & Discreet Fake Call:** Floating `SOS` launcher accessible on every module (`GlobalSosLauncher.jsx`) and one-tap **Fake Call** simulated incoming/active call overlay (`FakeCallModal.jsx`) with caller presets, 5s delay, and synthesized ringtone.
2. **Nearby Help, Women-Only Stays & Saved Safe Places (`/location`, `LocationSharingPage.jsx`, `NearbyHelpExplorer.jsx`):**
   - Renders continuous `watchPosition` location and manual city/postcode geocoding (`GET /api/geocode`).
   - Queries OSM Overpass + Nominatim (`GET /api/nearby-places`) across **Police Stations**, **Hospitals**, **Pharmacies**, **Women's Support Centres**, and **Women-Only Stays** (`women_accommodation` — strictly matched on `female=only`/`female=yes`/verified women-hostel tags so generic hotels are excluded).
   - Includes a direct **Search Google Maps for Women-Only Stays** fallback link when OSM yields zero nearby matches, **OSRM walking routes (`GET /api/route`)**, and offline-ready **Saved Safe Places** bookmarks stored in `localStorage`.
3. **Ephemeral Live Location Viewer (`/track/:sessionId`, `TrackLocationPage.jsx`):**
   - Subscribes to server-sent events (`/api/live-share/:sessionId/stream`) so a trusted contact can watch live coordinate updates until the sender stops sharing or the 30-minute TTL expires.
4. **Unified AI Safety Assistant (`/assistant`, `AiAssistantPage.jsx`):**
   - Single continuous SSE chat workspace (`POST /api/ai/chat/stream`) tuned for short greetings and direct replies without unsolicited `*Reminder:*` footers (reserving `112`/`911`/`999` advisories for urgent danger), with 4 topic starter packs, 8-language Voice-to-Text microphone input, automatic model failover, copy reply, and `.txt` transcript export.
5. **Knowledge, Visual Artwork Cards, Privacy & Theme Controls (`/resources`, `/education`, `/health`, `/focus-notes`):**
   - **10 Safety Resources**, **8 Education Modules** (incl. Self-Defence Basics & Women's Rights), and **8 Women's Health Guides** styled with topic-matched dark-glass artwork cards (`ModuleArtworkCard.jsx`), alongside bold top-bar navigation (`Navbar.jsx`), ambient `.hershield-canvas` backdrop, Double-`Esc` **Quick Exit** decoy screen (`/focus-notes`), persistent **Light / Dark Night Mode**, and scroll-to-top route restoration.

### 3.2 Authenticated Member Modules
6. **Member Dashboard (`/dashboard`) & Trusted Contacts (`/contacts`):**
   - Tracks Firestore-backed check-in status (`Safe` / `Needs Check-In`) and manages trusted contacts (`Add`, `Edit`, `Delete`, `Set Primary`) via atomic `writeBatch` operations, adding one-tap **`tel:` Call** buttons directly on contact cards, automatic offline snapshot caching, and offline read-only protection.
7. **Women's Symptom Tracker & Analytics (`/health/pcos-tracker`, `PcosTrackerPage.jsx`, `PcosCharts.jsx`):**
   - Supports three selectable focus modes (**`Cycle & PCOS`**, **`Perimenopause`**, **`Postpartum`**) and **Menstrual Flow** (`None`, `Spotting`, `Light`, `Medium`, `Heavy`).
   - Supports creating (`POST`), **inline editing (`PATCH`/`PUT /api/pcos-logs/:id`)**, and deleting (`DELETE`) logs while keeping explicit `0` ratings distinct from skipped `null` entries.
   - Generates 5 KPI cards, 4 custom SVG charts (null-gap preserving trends, symptom frequency, cycle stem-dot chart, and severity/flow distribution), **Copy Visit Summary**, **formula-safe CSV Export**, and **One-Click Printable / PDF Doctor Report**.

---

## 4. Database Design, ER Schema & Polyglot Normalization

### 4.1 Third Normal Form (3NF) Relational Proof (`public.users` & `public.pcos_logs`)
- **1NF:** Every column is atomic (`log_date`, `cycle_day`, `pain_level`, `fatigue_level`, `acne_severity`, `sleep_hours`, `mood`, `menstrual_flow`, `focus_mode`), with one symptom check-in per row identified by surrogate key `id`.
- **2NF:** `pcos_logs` uses a single-column primary key (`id`), eliminating partial dependencies; all attributes depend wholly on `id`.
- **3NF:** User identity attributes (`uid`, `email`) live exclusively in `public.users` referenced by `user_id` (`ON DELETE CASCADE`), eliminating transitive dependencies inside `pcos_logs`. Composite indexing on `(user_id, log_date)` optimizes filtered date-range reads.

### 4.2 Polyglot Store Summary

| Store | Engine & Location | Entities / Keys | Retention & Isolation |
|---|---|---|---|
| **Document DB** | Cloud Firestore (`hershield-ai-80fbc`) | `users/{uid}`, `users/{uid}/contacts/{contactId}` | Persistent; enforced by Firebase UID Firestore Security Rules; 100 demo users + 200 contacts seeded |
| **Relational DB** | Cloud SQL PostgreSQL (`europe-west2`) | `public.users`, `public.pcos_logs` | Persistent; enforced by `requireAuth` ID token check + `WHERE user_id = users.id` scoping |
| **Ephemeral RAM** | Node.js `Map` (`liveLocationStore.js`) | `LIVE_LOCATION_ROOM` (`sessionId`, `hostToken`, `lat`, `lng`, `expiresAt`) | Temporary (`5–60m` TTL); timing-safe host token; never written to disk |
| **Browser Cache** | `localStorage` + Workbox PWA | `cachedContacts`, `savedPlaces`, `theme`, `focusMode` | Device-local only; powers offline SOS, Saved Safe Places & UI preferences |

---

## 5. System, Database & Behavioral Diagrams (Phase 1 → Phase 2)

- **Phase 1 Baseline (`phase 1 diagrams/`):** Preserves the initial System Architecture, Data Flow Diagram, C4 Component Diagram, UML Use Case Diagram, and UML Sequence Diagram for baseline comparison.
- **Phase 2 Suite (`phase 2 diagrams/` — Updated 10 December 2026):**
  - **Polyglot ERD (`HerShield_AI_Phase2_Polyglot_ERD.svg` & `HerShield_AI_Phase2_Diagrams.md`):** Documents Firestore 1:N contacts, PostgreSQL `users` 1:N `pcos_logs` (including `menstrual_flow` & `focus_mode`), Ephemeral `LIVE_LOCATION_ROOM`, and `BROWSER_OFFLINE_CACHE`.
  - **System Architecture (`HerShield_AI_Phase2_Architecture.svg` & `.drawio`):** Shows all 3 tiers across Auth/Offline Cache, Women's Symptom Tracker (`GET`/`POST`/`PATCH`/`PUT`/`DELETE`), SOS + Women-Only Stays + OSRM Routes, and Unified Gemini AI SSE Streaming.
  - **Mermaid Behavioral Views (`HerShield_AI_Phase2_Diagrams.md`):** Provides updated C4 Component, UML Use Case privilege boundary, and 4 end-to-end runtime sequence diagrams.

---

## 6. Testing, Verification & QA Matrix (`24/24` Passing)

All checks ran cleanly on **14 December 2026** via `npm test && npm run lint && npm run build`, complemented by live HTTP endpoint verification:

| Verification Check | Scope & Method | Observed Result |
|---|---|---|
| **Content & Helpline Completeness (`npm test` #1–3)** | 10 Safety Guides, 8 Education Modules, 8 Health Guides, 5 Regional Helplines | **PASS** |
| **AI Boundaries & Turn Guard (`npm test` #4–5)** | Prompt instructions, emergency disclaimers & `sanitizeHistory()` | **PASS** |
| **Client Security & Git Hygiene (`npm test` #6–7)** | Scans `frontend/src` for `GEMINI_API_KEY`, `innerHTML`, `eval`; checks `.gitignore` | **PASS** |
| **Fictional Dataset Seeder (`npm test` #8)** | Generates 100 unique schema-valid users & 200 contacts | **PASS** |
| **Geospatial & Rate Guards (`npm test` #9–13)** | Sliding-window rate limiter, coordinate bounds, Haversine sort, 3m cache | **PASS** |
| **Symptom Validation & Analytics (`npm test` #14–15)** | Explicit `0` vs `null`, `menstrualFlow`/`focusMode` checks, null-gap series | **PASS** |
| **Walking Routes, SSE Rooms & Geocoder (`npm test` #16–18)** | OSRM caching/fallback, `hostToken` timing-safe auth, SSE broadcast & TTL | **PASS** |
| **8-Language & Voice Parity (`npm test` #19–21)** | Full UI/content/chart/CSV/SOS-call/fake-call/offline/theme parity across `en, de, fr, es, ar, ur, hi, zh` | **PASS** |
| **Women-Only Stays Filter (`npm test` #22)** | OSM Overpass & Nominatim classification without regular hotel false positives | **PASS** |
| **CSV Export Security (`npm test` #23)** | Numeric `0` retention, RFC-style quote escaping & formula prefix neutralization | **PASS** |
| **SOS Phone Dialer & URI Builders (`npm test` #24)** | `extractDialablePhone`, multi-recipient `buildSmsHref` & `buildMailtoHref` validation | **PASS** |
| **Build, Lint & Live HTTP Smoke Check** | `eslint server.js lib frontend/src`, Vite PWA `dist/`, live route `200` checks | **PASS** |

---

## 7. Security, Privacy & Threat Mitigation

- **Credential Isolation:** `.env` and Cloud SQL/service keys are excluded from Git; `GEMINI_API_KEY` and PostgreSQL secrets exist strictly inside Node.js server environment variables.
- **IDOR Prevention:** Firestore rules restrict document paths by `request.auth.uid`; PostgreSQL endpoints authenticate Firebase Bearer tokens via `firebase-admin` and scope all `SELECT`, `INSERT`, `UPDATE`, and `DELETE` queries by `users.id`.
- **XSS & Spreadsheet Safety:** Zero raw HTML injection in React components; CSV exports neutralize leading `=`, `+`, `-`, `@`, `\t`, and `\r` characters to prevent spreadsheet formula execution.
- **Discreet Usage:** Double-`Esc` Quick Exit immediately routes to `/focus-notes`, and live GPS rooms auto-expire in server RAM without writing travel paths to any database.

---

## 8. Evolution Log & Future Enhancements

### Phase 2 Polish & SOS Upgrade Summary (11–14 December 2026)
- **Visual Identity, Brand Logo & Module Artwork System:** Integrated the custom HerShield-AI shield icon across navigation and PWA manifests (`#6D28D9` theme color), refined `.hershield-canvas` ambient gradients, added bold primary navigation styling, and introduced `ModuleArtworkCard.jsx` (`getArtworkForTopic`) to render cohesive dark-glass background photography across Home pillars, module banners, and inner cards while keeping `/focus-notes` Quick Exit neutral.
- **Route Scroll & Print Clarity:** Added scroll-to-top restoration on route navigation (`App.jsx`) and print-safe `PcosCharts` SVG styling so exported doctor reports stay clean on paper/PDF.
- **Concise AI Assistant Boundaries:** Refined `UNIFIED_ASSISTANT_INSTRUCTION` and 8-language `aiGreeting` messages to deliver concise, direct support without unsolicited boilerplate reminders while retaining immediate `112`/`911`/`999` emergency escalation whenever acute danger is expressed.
- **SOS 2.0, One-Tap Calling & Fake Call Escape:** Added `phoneUtils.js` (`extractDialablePhone`, `buildSmsHref`, `buildMailtoHref`), one-tap `tel:` Call buttons inside both the SOS modal and Trusted Contacts cards, Single vs. All Contacts dispatch, preset urgency messages, floating `GlobalSosLauncher` across non-decoy pages, and a discreet Web Audio `FakeCallModal` (5-second delay + mute toggle). Expanded `tests/app.test.js` to **24/24 passing tests**.

### Phase 2 Final Milestone Summary (9–11 December 2026)
- Extended `public.pcos_logs` with `menstrual_flow` and `focus_mode` (`Cycle & PCOS`, `Perimenopause`, `Postpartum`), updated Drizzle schema and `CHECK` constraints, and integrated both fields into KPIs, charts, and printable doctor reports.
- Added `PATCH` / `PUT /api/pcos-logs/:id`, inline entry editing in the UI, and formula-safe CSV export.
- Added **Women-Only Stays** (`women_accommodation`) OSM/Nominatim discovery on Nearby Help maps plus a direct Google Maps search fallback.
- Added **Offline Trusted Contacts Caching** (for SOS & Contacts when offline) and **Saved Safe Places (Offline Ready)** bookmarks.
- Highlighted the **Immediate Danger (`112` / `110`)** callout with `tel:` dial links, added persistent **Light / Dark Night Mode**, compacted the mobile header, and adjusted desktop `lg`–`2xl` navigation spacing so **Sign Out** never clips.
- Optimized `/api/ai/chat/stream` (`gemini-3.5-flash-lite` primary → `gemini-4-hydrogen` with `ThinkingLevel.LOW` fallback, cached Gemini client, and concise formatting), cutting first-token latency from ~4.62s to ~1.84s and total response time from ~17.48s to ~4.23s.

### Mobile & Store Deployment Roadmap (PWA → Capacitor)
- **Stage 1 — Installable PWA (Delivered):** HerShield AI ships as a standalone Progressive Web App (`vite-plugin-pwa`, `#6D28D9` royal-violet theme color, Workbox offline caching, custom shield manifest icons, and `localStorage` fallback for trusted contacts and Saved Safe Places). This enables immediate home-screen installation on Android and iOS, instant propagation of emergency helpline updates without store-review delays, and discreet access without leaving Play Store/App Store download history.
- **Stage 2 — Hybrid Store Packaging via Capacitor (Next Phase):** To distribute through Google Play and the Apple App Store without rewriting the tested React + Express + Firebase + PostgreSQL architecture, `frontend/dist` can be wrapped with **Capacitor** (`@capacitor/android`, `@capacitor/ios`), allowing progressive native upgrades such as biometric app lock, haptic SOS triggers, and scheduled push check-in reminders.

### Planned Future Work
- End-to-end Playwright browser tests covering Dark Mode contrast, offline Service Worker simulation, and authenticated CRUD flows.
- Optional clinician-shared encrypted PDF/FHIR export and automated push reminders for medication or check-in windows.

---

## 9. AI-Powered App Development & Methodology Transparency

HerShield AI demonstrates **AI-powered web and mobile app development** grounded in an enterprise **downstream application** pattern (`Specifications.md`, `Development_Logs.md`, and `AI_Evaluation.md`):

1. **Downstream Web & Mobile Applications over Governed Data:** In an enterprise context, user-facing portals sit downstream of governed databases and APIs. HerShield AI's React Web App, installable Mobile PWA, planned Capacitor store builds, and printable CSV/PDF doctor exports act as downstream applications consuming governed upstream stores (Cloud SQL PostgreSQL 3NF, Cloud Firestore, ephemeral RAM rooms, and OSM/OSRM) behind `server.js` validation and `requireAuth` checks.
2. **Embedded Runtime AI (`/assistant`):** Uses the official `@google/genai` SDK strictly server-side (`server.js`) to power a unified multilingual SSE streaming assistant (`gemini-3.5-flash-lite` → `gemini-4-hydrogen` `ThinkingLevel.LOW` failover) with Web Speech dictation, rate limiting, and explicit clinical/emergency boundaries (`112`, `999`, `911`).
3. **AI-Assisted Development with Human Verification:** Iterative natural-language prompts guided rapid full-stack prototyping, refactoring, and latency tuning, while core engineering guarantees—PostgreSQL 3NF normalization, `CHECK` constraints, Firebase UID isolation, ESLint static checks, and `24/24` automated unit/security tests—validated every change before release. Keep UI interfaces strictly mission-focused, documenting AI engineering workflows solely within academic and repository reports.
