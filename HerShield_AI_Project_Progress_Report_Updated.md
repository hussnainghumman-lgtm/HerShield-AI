# HerShield AI — MSc Project Progress Report (Phase 1 + Phase 2 Final)

**Project Title:** HerShield AI – Women's Safety, Health & Empowerment Platform  
**Team:** HSVATA (Hussnain, Simprab, Timothy, Wishwas, Ankith, Aveesh)  
**Module:** MSc *Fundamentals of Database Technologies*  
**Date Updated:** 18 December 2026  
**GitHub Repository:** `https://github.com/hussnainghumman-lgtm/HerShield-AI`  
**Live Deployment URL:** `https://hershieldai-315726698357.europe-west2.run.app/`

---

## Executive Summary

**HerShield AI** is a privacy-first digital safety, health literacy, and personal support web platform designed to consolidate workflows that women normally have to split across fragmented apps: activating a member-gated emergency SOS with live GPS sharing, locating nearby emergency services and women-only stays, managing trusted contacts, consulting a persistent floating AI assistant with actionable tick-off checklists, completing interactive awareness lessons & quizzes, and logging hormonal symptoms across different life stages for clinical consultations.

To solve both unstructured personal-network workflows and strict clinical-analytics queries without compromising location privacy, the platform implements a **four-tier Polyglot Persistence architecture**:
1. **Firebase Authentication & Cloud Firestore (NoSQL Document DB)** for user identity, owner-isolated trusted contacts (`users/{uid}/contacts`), and hybrid cloud-synced **Saved Checklists** (`users/{uid}/checklists`) & **Starred AI Chats** (`users/{uid}/starredChats`) with nested payload sanitization and pending upload retry.
2. **Google Cloud SQL — PostgreSQL (3NF Relational DB via Drizzle ORM)** for validated **Women's Symptom Tracking** (`Cycle`, `PCOS`, `Perimenopause`, and `Postpartum` modes) with **6 summary KPIs**, database-level `CHECK` constraints, `ON DELETE CASCADE` integrity, inline updates (`PATCH`/`PUT`), and formula-safe CSV exports.
3. **Ephemeral In-Memory Live Share Rooms (SSE)** for 30-minute SOS and commute location streaming (extendable up to `2 hours` on the same link via `/extend` with `SosLiveKeeper` tab persistence) with zero disk persistence.
4. **Browser Offline Cache (`localStorage` + Workbox PWA)** ensuring trusted emergency contacts, bookmarked Safe Places, AI checklists/starred chats, active Check-In Timer state, education step/quiz progress, safety guides, and Double-`Esc` Quick Exit (which wipes active AI chat memory) remain reliable even offline.

---

## 1. Introduction

Women navigating personal safety, solo travel, or chronic hormonal conditions frequently rely on separate messaging apps, mapping tools, paper symptom diaries, and unverified web searches. In urgent or low-connectivity moments, switching across tools increases friction and risks exposing sensitive personal history.

HerShield AI addresses this gap through a unified React 18 Progressive Web App backed by an Express 5 API server (`server.js`) and polyglot cloud data stores. Every feature maintains clear clinical and emergency boundaries: the **Women's Symptom Tracker** and **Women's Health Hub** support clinician consultations rather than diagnosing conditions, while **Emergency SOS** pairs a highlighted regional helpline callout (`112 (Emergency) / 110 (Police)` for Germany & EU, plus UK, US/CA, Pakistan, and International presets) with manual one-tap alert dispatch via Web Share, WhatsApp, SMS, or Email.

### Team Members & Individual Roles (Team HSVATA)

| Member | Module & Engineering Ownership | AI Studio Used |
|---|---|---|
| **Hussnain** | Backend (`server.js`) and Polyglot Database Implementation (Cloud SQL PostgreSQL + Drizzle ORM + Cloud Firestore) | Google AI Studio |
| **Simprab** | Frontend Architecture, AI Chatbot (`ChatWidget` / `/assistant`) & Women's Health Modules | Claude Code |
| **Timothy** | Technical Documentation, Specifications, Progress Reports & Presentations | Google AI Studio |
| **Wishwas** | Live Location Sharing (`/location`, `/track/:sessionId`), OSM Discovery & Walking Routes | Claude Code |
| **Ankith** | Emergency SOS Workflows (`SOSButton`, `GlobalSosLauncher`, Check-In Timer, `SosLiveKeeper`, Fake Call) | Claude Code |
| **Aveesh** | Education & Interactive Quizzes (`/education/:moduleId`) and Curated Safety Resources (`/resources`) | Google AI Studio |

---

## 2. Tech Stack & Architectural Reasoning

| Layer | Selected Technology | Engineering & Academic Rationale |
|---|---|---|
| **Frontend & Design System** | React 18, Vite 5, Tailwind CSS 3 (`darkMode: "class"`), Lucide React | Modularizes SOS drawers, `CheckInWatcher`, `SosLiveKeeper`, floating `ChatWidget`, `ChecklistSidebar`, `FirstVisitTour`, interactive lesson cards (`RevealCard`), `ChecklistCard`, `ThemeToggle`, Leaflet maps, and custom SVG analytics with `@media print` doctor reports. |
| **Client Routing & Privacy UX** | React Router v6 (`ProtectedRoute`) | 13 routes + 404 fallback (incl. `/education/:moduleId`), scroll-to-top route restoration, member-only dashboard/contacts pages, and Double-`Esc` Quick Exit (`/focus-notes`) wiping `ChatContext`. |
| **Geospatial & Routing Stack** | Leaflet, React-Leaflet, OSM Overpass + Nominatim, OSRM Foot Router, IP Geolocation | Avoids proprietary map lock-in while delivering continuous `watchPosition` tracking, `/api/reverse-geocode` street labels, `/api/approx-location` iframe fallback (`ipwho.is` → `get.geojs.io`), walking route polylines, city/postcode geocoding, and filtered Women-Only Stays discovery with a Google Maps search fallback. |
| **Unified Backend API** | Node.js 22 (native TypeScript), Express 5 (`server.js`, Port `3000`) | Hosts the built SPA and 18 API route paths (19 handlers) under one origin; isolates `GEMINI_API_KEY` and PostgreSQL credentials server-side; applies sliding-window rate limits and server-side TTL caches. |
| **NoSQL & Auth Tier** | Firebase Auth + Cloud Firestore (`europe-west2` / `hershield-ai-80fbc`) | Enforces owner-isolated `users/{uid}/contacts`, `checklists`, and `starredChats` collections, atomic `writeBatch` primary-contact updates, `sanitizeFirestoreValue()` cleanup, `pendingUploads` retry, and password reset. |
| **Relational Tier (3NF)** | Google Cloud SQL (PostgreSQL), Drizzle ORM, `pg` | Enforces strict domain rules (`CHECK` constraints on `cycle_day`, `pain_level`, `fatigue_level`, `acne_severity`, `sleep_hours`, `menstrual_flow`, and `focus_mode`), indexed `(user_id, log_date)` & `(user_id, focus_mode, log_date)` range queries, and nullable ratings distinct from explicit `0`. |
| **AI & Voice Interface** | `@google/genai` (`sendMessageStream`), Web Speech API | Powers persistent `ChatWidget` + `/assistant` SSE streaming with failover (`gemini-3.5-flash-lite` → `gemini-4-hydrogen` `LOW`), whitelisted region grounding, `- [ ]` checklists, `<<FOLLOWUPS>>`, urgent SOS links, and 9-language dictation. |
| **Internationalization** | Custom 9-Language & RTL Engine | Full UI, content, quiz, chart, report, and AI prompt localization for `en`, `de`, `fr`, `es`, `ar` (RTL), `ur` (RTL), `hi`, `zh`, and `pa` (ਪੰਜਾਬੀ / Gurmukhi). |
| **Offline & QA Automation** | Workbox PWA (`vite-plugin-pwa`, `manualChunks`), `userListStore`, `localStorage`, Node Test Runner (`49/49`), ESLint v10 | Custom purple PWA (`#6D28D9`); caches guides, contacts, Safe Places, checklists, starred chats, Check-In timer, live SOS state, and education progress; CI validates **49** automated assertions, linting, and production build. |

---

## 3. Components, Modules & Features

### 3.1 Public Safety, Member-Gated SOS & Interactive Learning Modules
1. **Home Page, Member-Gated SOS, Check-In Timer, Call Contact, Fake Call & Global Quick SOS (`/`, `HomePage.jsx`, `FlowBands.jsx`, `FirstVisitTour.jsx`, `SOSButton.jsx`, `CheckInWatcher.jsx`, `SosLiveKeeper.jsx`, `GlobalSosLauncher.jsx`, `FakeCallModal.jsx`, `ImmediateDangerCallout.jsx`):**
   - Displays `Design By HSVATA` team attribution, **`"A safer route, in 4 steps"`** flow cards (`FlowBands.jsx`), interactive **First-Visit Tour** (`FirstVisitTour.jsx`), live Check-In Timer (`HomeExtras.jsx` + `CheckInWatcher.jsx`), high-visibility **Immediate Danger Callout** (`112 / 110` etc.), and one-tap `tel:` quick-dial buttons available to all users.
   - **Registered-Only SOS (`Option 2 Soft Gate`):** Unauthenticated visitors retain direct urgent numbers plus a `Log In / Create Free Account` CTA; signed-in members unlock GPS capture, 30-minute Live Track Link (`/track/:sessionId`) extendable up to 2 hours on the same URL via `POST /api/live-share/:sessionId/extend` + `SosLiveKeeper.jsx`, one-tap **`tel:` Call** buttons, **Single vs. All Contacts** alerting, preset quick messages, 9-language dictation, **Global Quick SOS**, and discreet Web Audio **Fake Call**.
2. **Nearby Help, Resilient GPS Fallback, Women-Only Stays & Saved Safe Places (`/location`, `LocationSharingPage.jsx`, `NearbyHelpExplorer.jsx`):**
   - Renders continuous `watchPosition` location with concise street/city reverse geocoding (`GET /api/reverse-geocode`), manual city/postcode geocoding (`GET /api/geocode`), and automatic IP-based approximate fallback (`GET /api/approx-location`) + manual search + **Open in New Tab** when browser GPS is blocked in embedded iframes.
   - Queries OSM Overpass + Nominatim (`GET /api/nearby-places`) across **Police Stations**, **Hospitals**, **Pharmacies**, **Women's Support Centres**, and **Women-Only Stays** (`women_accommodation` — strictly matched on `female=only`/`female=yes`/verified women-hostel tags so generic hotels are excluded).
   - Includes a direct **Search Google Maps for Women-Only Stays** fallback link when OSM yields zero nearby matches, **OSRM walking routes (`GET /api/route`)**, and offline-ready **Saved Safe Places** bookmarks stored in `localStorage`.
3. **Ephemeral Live Location Viewer (`/track/:sessionId`, `TrackLocationPage.jsx`):**
   - Subscribes to server-sent events (`/api/live-share/:sessionId/stream`) so a trusted contact can watch live coordinate updates until the sender stops sharing or the extendable TTL expires.
4. **Persistent `"Ask AI"` Floating `ChatWidget` & `/assistant` (`ChatWidget.jsx`, `AssistantChatPanel.jsx`, `ChatContext.jsx`, `ChatMarkdown.jsx`):**
   - Shared single conversation spanning `/assistant` and the floating `"Ask AI"` orb launcher (hidden on `/assistant`, `/focus-notes`, and `/track/:sessionId`; wiped automatically on Quick Exit). Supports whitelisted regional helpline instructions, `- [ ]` tick-off checklists, `<<FOLLOWUPS>>` chips, urgent danger `Call` + `Open SOS` links (`detectUrgentMessage()`), **Star Chat**, 9-language dictation, copy reply, and `.txt` export.
5. **Interactive Education Quizzes, Resources, Health Hub & Privacy Controls (`/resources`, `/education`, `/education/:moduleId`, `/health`, `/focus-notes`):**
   - **10 Safety Resources**, **8 Interactive Education Modules** (`/education/:moduleId` multi-step lessons with SVG progress ring, 4 topic filters, and translated *"What would you do?"* quizzes in `educationQuizzes.js` unlocking badges), and **8 Women's Health Guides** using `RevealCard` / `InfoDialog` components, alongside bold top-bar navigation (`Navbar.jsx`, `ThemeToggle.jsx`), Double-`Esc` **Quick Exit** decoy screen (`/focus-notes`), and scroll-to-top restoration.

### 3.2 Authenticated Member Modules
6. **Member Dashboard, Checklist Sidebar & Trusted Contacts (`/dashboard`, `/contacts`, `DashboardLayout.jsx`, `ChecklistCard.jsx`, `ChecklistSidebar.jsx`):**
   - Dashboard shows trusted-contact count, completed education progress, `YourSpace` overview, workspace shortcuts, and editable **Saved Checklists** (also accessible from the slide-out `ChecklistSidebar`) persisted via `userListStore` (`users/{uid}/checklists` + `localStorage` + `pendingUploads`) with `.txt` download and safe print HTML export (`checklistExport.js`).
   - `/contacts` manages trusted contacts (`Add`, `Edit`, `Delete`, `Set Primary`) via atomic `writeBatch` operations, one-tap **`tel:` Call** buttons, automatic offline snapshot caching, and offline read-only protection.
7. **Women's Symptom Tracker & Analytics (`/health/pcos-tracker`, `PcosTrackerPage.jsx`, `PcosCharts.jsx`):**
   - Supports four separate selectable focus modes (**`Cycle`**, **`PCOS`**, **`Perimenopause`**, **`Postpartum`**) with mode-tailored form ordering, mode/date filters, and **Menstrual Flow** (`None`, `Spotting`, `Light`, `Medium`, `Heavy`).
   - Supports creating (`POST`), **inline editing (`PATCH`/`PUT /api/pcos-logs/:id`)**, and deleting (`DELETE`) logs while keeping explicit `0` ratings distinct from skipped `null` entries.
   - Generates **6 KPI cards** (`Logged Entries`, `Avg Pain`, `Avg Fatigue`, `Avg Sleep`, `Latest Cycle Day`, `Latest Flow`), 4 custom SVG charts (null-gap preserving trends, symptom frequency, cycle stem-dot chart, and severity/flow distribution), **Copy Visit Summary**, **formula-safe CSV Export**, and **One-Click Printable / PDF Doctor Report**.

---

## 4. Database Design, ER Schema & Polyglot Normalization

### 4.1 Third Normal Form (3NF) Relational Proof (`public.users` & `public.pcos_logs`)
- **1NF:** Every column is atomic (`log_date`, `cycle_day`, `pain_level`, `fatigue_level`, `acne_severity`, `sleep_hours`, `mood`, `menstrual_flow`, `focus_mode`), with one symptom check-in per row identified by surrogate key `id`.
- **2NF:** `pcos_logs` uses a single-column primary key (`id`), eliminating partial dependencies; all attributes depend wholly on `id`.
- **3NF:** User identity attributes (`uid`, `email`) live exclusively in `public.users` referenced by `user_id` (`ON DELETE CASCADE`), eliminating transitive dependencies inside `pcos_logs`. Composite indexing on `(user_id, log_date)` optimizes filtered date-range reads.

### 4.2 Polyglot Store Summary

| Store | Engine & Location | Entities / Keys | Retention & Isolation |
|---|---|---|---|
| **Document DB** | Cloud Firestore (`hershield-ai-80fbc`) | `users/{uid}`, `contacts/{id}`, `checklists/{id}`, `starredChats/{id}` | Persistent; enforced by Firebase UID Firestore Security Rules; 100 demo users + 200 contacts seeded |
| **Relational DB** | Cloud SQL PostgreSQL (`europe-west2`) | `public.users`, `public.pcos_logs` | Persistent; enforced by `requireAuth` ID token check + `WHERE user_id = users.id` scoping |
| **Ephemeral RAM** | Node.js `Map` (`liveLocationStore.js`) | `LIVE_LOCATION_ROOM` (`sessionId`, `hostToken`, `lat`, `lng`, `expiresAt`) | Temporary (`30m` default TTL, extendable `<=2h` via `/extend`); timing-safe host token; never written to disk |
| **Browser Cache** | `localStorage` + Workbox PWA | `cachedContacts`, `savedPlaces`, `checklists` (+`pendingUploads`), `starredChats` (+`pendingUploads`), `checkInTimer`, `sosLiveTab`, `edu_completed`, `edu_steps`, `theme`, `focusMode` | Device-local + offline mirror for signed-in lists; `ChatContext` cleared on `/focus-notes` |

---

## 5. System, Database & Behavioral Diagrams (Phase 1 → Phase 2)

- **Phase 1 Baseline (`phase 1 diagrams/`):** Preserves the initial System Architecture, Data Flow Diagram, C4 Component Diagram, UML Use Case Diagram, and UML Sequence Diagram for baseline comparison.
- **Phase 2 Suite (`phase 2 diagrams/` — Updated 17 December 2026):**
  - **Polyglot ERD (`HerShield_AI_Phase2_Polyglot_ERD.svg`, `.png` & `HerShield_AI_Phase2_Diagrams.md`):** Documents Firestore 1:N `contacts`, `checklists`, and `starredChats` (`pendingUploads` sync), PostgreSQL `users` 1:N `pcos_logs` (including `menstrual_flow`, separated `Cycle | PCOS | Perimenopause | Postpartum` `focus_mode`, and `(user_id, focus_mode, log_date)` index), Ephemeral `LIVE_LOCATION_ROOM` (extendable `<=2h`), and `BROWSER_OFFLINE_CACHE` (`checkInTimer`, `sosLiveTab`).
  - **System Architecture (`HerShield_AI_Phase2_Architecture.svg`, `.drawio` & `System_Architecture.png`):** Shows all 3 tiers across Auth/Dashboard Checklists/`ChecklistSidebar`/Offline Cache, Women's Symptom Tracker (`4 Separated Modes, 6 KPIs`), Member-Gated SOS + `CheckInWatcher` + `SosLiveKeeper` + Stays + `/reverse-geocode` & `/approx-location` + `/education/:id` Quizzes, and Persistent Floating `ChatWidget` + Gemini Streaming + Chunked Workbox PWA.
  - **Complete 2160px PNG & Mermaid Suite (`HerShield_AI_Phase2_Diagrams.md` + 6 regenerated PNGs):** Includes `System Architecture`, `Polyglot ERD`, `Use Case`, `C4 Component`, `Data Flow`, and `UML Sequence` diagrams rendered at `2160px` width and visually verified with zero clipping or overlaps.

---

## 6. Testing, Verification & QA Matrix (`49/49` Passing)

All checks ran cleanly on **17 December 2026** via `npm test && npm run lint && npm run build`, complemented by live HTTP endpoint checks and visual PNG verification:

| Verification Check | Scope & Method | Observed Result |
|---|---|---|
| **Content & Helpline Completeness (`npm test` #1–3)** | 10 Safety Guides, 8 Education Modules, 8 Health Guides, 7 Regional Helplines | **PASS** |
| **AI Boundaries & Turn Guard (`npm test` #4–5)** | Prompt instructions, emergency disclaimers & `sanitizeHistory()` | **PASS** |
| **Client Security & Git Hygiene (`npm test` #6–7)** | Scans `frontend/src` for `GEMINI_API_KEY`, `innerHTML`, `eval`; checks `.gitignore` | **PASS** |
| **Fictional Dataset Seeder (`npm test` #8)** | Generates 100 unique schema-valid users & 200 contacts | **PASS** |
| **Geospatial & Rate Guards (`npm test` #9–13)** | Sliding-window rate limiter, coordinate bounds, Haversine sort, 3m cache | **PASS** |
| **Symptom Validation & Analytics (`npm test` #14–15)** | Explicit `0` vs `null`, `menstrualFlow`/4-mode `focusMode` checks, null-gap series | **PASS** |
| **Walking Routes, SSE Rooms & Geocoder (`npm test` #16–18)** | OSRM caching/fallback, `hostToken` timing-safe auth, SSE broadcast & TTL | **PASS** |
| **9-Language & Voice Parity (`npm test` #19–21)** | Full UI/content/chart/CSV/SOS-call/fake-call/offline/theme parity across `en, de, fr, es, ar, ur, hi, zh, pa` | **PASS** |
| **Women-Only Stays Filter (`npm test` #22)** | OSM Overpass & Nominatim classification without regular hotel false positives | **PASS** |
| **CSV Export Security (`npm test` #23)** | Numeric `0` retention, RFC-style quote escaping & formula prefix neutralization | **PASS** |
| **SOS Phone Dialer & URI Builders (`npm test` #24)** | `extractDialablePhone`, multi-recipient `buildSmsHref` & `buildMailtoHref` validation | **PASS** |
| **AI Region Whitelist, `splitFollowUps` & Urgency (`npm test` #25–28)** | Guards region prompt injection (7 regions), parses `<<FOLLOWUPS>>` mid-stream, detects urgent danger in 9 languages | **PASS** |
| **ChatWidget Visibility, Checklists, Starred & Print (`npm test` #29–34)** | Widget hidden routes, `- [ ]` tick-off extraction & titles, starred chat trimming, TXT & XSS-safe HTML print | **PASS** |
| **Interactive Quizzes, Extras & Local Dates (`npm test` #35–46)** | Validates 9-lang quizzes, timezone→region lookup, 7-region lesson help & support lines, `why`/`when to see a doctor`/`source` across 9 languages, and local calendar date helpers | **PASS** |
| **Short Addresses, Live Extension & Check-In Timer (`npm test` #47–49)** | Validates `formatShortAddress()`, same-link `/extend` capped at `2h` (`MAX_EXTEND_MINUTES`), and check-in timer start/extend/clear lifecycle | **PASS** |
| **Build, Lint & Live HTTP Smoke Check** | `eslint server.js lib frontend/src`, chunked Vite PWA `dist/`, live route `200` checks | **PASS** |

---

## 7. Security, Privacy & Threat Mitigation

- **Credential Isolation:** `.env` and Cloud SQL/service keys are excluded from Git; `GEMINI_API_KEY` and PostgreSQL secrets exist strictly inside Node.js server environment variables.
- **IDOR Prevention:** Firestore rules restrict document paths by `request.auth.uid`; PostgreSQL endpoints authenticate Firebase Bearer tokens via `firebase-admin` and scope all `SELECT`, `INSERT`, `UPDATE`, and `DELETE` queries by `users.id`.
- **XSS & Spreadsheet Safety:** Zero raw HTML injection in React components; CSV exports neutralize leading `=`, `+`, `-`, `@`, `\t`, and `\r` characters to prevent spreadsheet formula execution.
- **Discreet Usage:** Double-`Esc` Quick Exit immediately routes to `/focus-notes`, and live GPS rooms auto-expire in server RAM without writing travel paths to any database.

---

## 8. Evolution Log & Future Enhancements

### Phase 2 Live SOS Persistence, Check-In Timer, Resilient GPS & GitHub Sync (16–17 December 2026)
- **Live SOS Continuity & Same-Link Extension (`SosLiveKeeper.jsx`, `sosLiveStore.js`, `POST /api/live-share/:sessionId/extend`):** Keeps live SOS tracking running seamlessly across page navigation and reloads while allowing hosts to extend room TTL up to 2 hours ahead on the exact same tracking URL.
- **Global Check-In Safety Timer (`CheckInWatcher.jsx`, `checkInStore.js`, `HomeExtras.jsx`):** Runs an app-wide countdown check-in timer with pause/extend/mark-safe actions and instant overdue **`Open SOS`** escalation.
- **Resilient Geolocation & Reverse Geocoding (`GET /api/reverse-geocode`, `GET /api/approx-location`):** Adds concise `formatShortAddress()` location badges, automatic IP-based geolocation fallback (`ipwho.is` → `get.geojs.io`) for embedded previews, auto-expanded search, and an **Open in New Tab** helper.
- **Firestore `starredChats` Sync Fix, Home Narrative & UX Enhancements:** Added `sanitizeFirestoreValue()` + `pendingUploads` auto-retry on login (`userListStore.js`), updated `"A safer evening, in 4 steps"` → **`"A safer route, in 4 steps"`**, introduced `FirstVisitTour.jsx`, `ChecklistSidebar.jsx`, and redesigned `DashboardLayout.jsx` cards, standardized all emergency labels strictly to `"SOS"`, regenerated all Phase 2 diagrams (`17 December 2026`), and verified **49 / 49 passing tests**.

### Phase 2 Member SOS Gate, Floating AI ChatWidget & Education Quizzes (15–16 December 2026)
- **Registered-Only SOS Soft Gate & Dashboard Cleanup:** Restricted SOS (`SOSButton.jsx`, `GlobalSosLauncher.jsx`) live tracking and contact alert dispatch to signed-in members while keeping immediate `112`/`911`/`999` dialing accessible for unauthenticated guests; removed the redundant Personal Check-In Status card from Dashboard and displayed `Design By HSVATA` team attribution on Home.
- **Persistent `"Ask AI"` Floating ChatWidget, Checklists & Starred Chats:** Integrated shared `ChatContext` across `/assistant` and a floating orb launcher (`ChatWidget.jsx`), automatic Quick Exit memory wipe on `/focus-notes`, whitelisted regional helpline grounding, `- [ ]` tick-off checklists (`ChatMarkdown.jsx`, `ChecklistCard.jsx` on Dashboard, `.txt` & XSS-safe HTML print export), `<<FOLLOWUPS>>` chips, urgent danger `Open SOS` links, and hybrid Firestore/local **Starred Chats** (`userListStore.js`).
- **Interactive Multi-Step Education Lessons, Quizzes & 9-Language Gurmukhi Punjabi Support (`/education/:moduleId`):** Added an SVG progress ring, 4 topic filters, step persistence (`hershield_edu_steps`), translated *"What would you do?"* quizzes gating lesson badge completion, and complete 9th-language localization in **Punjabi (ਪੰਜਾਬੀ — Gurmukhi script, `pa` / `pa-IN`)** across UI, guides, `guideExtras`, `healthExtras`, quizzes, voice dictation, and urgency/checklist detection—paired with Rollup `manualChunks` + 4 MiB Workbox precaching.
- **Separated `Cycle` & `PCOS` Focus Modes (Option 1) & Publication-Grade Phase 2 Diagrams:** Upgraded `public.pcos_logs` with dedicated `Cycle` and `PCOS` modes (`pcos_logs_focus_mode_v2_check`, composite `(user_id, focus_mode, log_date)` index, live row migration, `?focusMode=` filtering, tailored `LogForm` field order, and Mode filter pills), expanded `tests/app.test.js` to **46 / 46 passing**, and redesigned + regenerated all **6** `2160px` Phase 2 PNG diagrams, SVGs, `.drawio`, and Mermaid sources.

### Phase 2 Polish & SOS Upgrade Summary (11–14 December 2026)
- **Visual Identity, Brand Logo & Module Artwork System:** Integrated the custom HerShield-AI shield icon across navigation and PWA manifests (`#6D28D9` theme color), refined `.hershield-canvas` ambient gradients, added bold primary navigation styling, and introduced `ModuleArtworkCard.jsx` (`getArtworkForTopic`) to render cohesive dark-glass background photography across Home pillars, module banners, and inner cards while keeping `/focus-notes` Quick Exit neutral.
- **Route Scroll & Print Clarity:** Added scroll-to-top restoration on route navigation (`App.jsx`) and print-safe `PcosCharts` SVG styling so exported doctor reports stay clean on paper/PDF.
- **Concise AI Assistant Boundaries:** Refined `UNIFIED_ASSISTANT_INSTRUCTION` and 8-language `aiGreeting` messages to deliver concise, direct support without unsolicited boilerplate reminders while retaining immediate `112`/`911`/`999` emergency escalation whenever acute danger is expressed.
- **SOS, One-Tap Calling & Fake Call Escape:** Added `phoneUtils.js` (`extractDialablePhone`, `buildSmsHref`, `buildMailtoHref`), one-tap `tel:` Call buttons inside both the SOS modal and Trusted Contacts cards, Single vs. All Contacts dispatch, preset urgency messages, floating `GlobalSosLauncher` across non-decoy pages, and a discreet Web Audio `FakeCallModal` (5-second delay + mute toggle). Expanded `tests/app.test.js` to **24/24 passing tests**.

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
2. **Embedded Runtime AI (`/assistant` & Floating `ChatWidget`):** Uses the official `@google/genai` SDK strictly server-side (`server.js`) to power a persistent multilingual SSE streaming assistant (`gemini-3.5-flash-lite` → `gemini-4-hydrogen` `ThinkingLevel.LOW` failover) with whitelisted regional grounding, `- [ ]` checklists, `<<FOLLOWUPS>>`, urgent SOS links, Web Speech dictation, and rate limiting.
3. **AI-Assisted Development with Human Verification:** Iterative natural-language prompts across **Google AI Studio** and **Claude Code** guided rapid full-stack prototyping, refactoring, and latency tuning, while core engineering guarantees—PostgreSQL 3NF normalization, `CHECK` constraints, Firebase UID isolation, ESLint static checks, and `49/49` automated unit/security tests—validated every change before release. Architecture decisions (`Architecture Decision Records (ADR).md`), Studio comparisons (`AI_Studio_Comparison.md`), and presentation materials (`Marketing_Presentation.md`, `Competence_Presentation.md`) complement the engineering reports.
