# HerShield AI – Women's Safety, Health & Empowerment Platform

> **GitHub Artefacts & Project Progress Report (Phase 1 + Phase 2)**  
> **Repository:** [hussnainghumman-lgtm/HerShield-AI](https://github.com/hussnainghumman-lgtm/HerShield-AI)  
> **Live Published App:** [https://hershieldai-315726698357.europe-west2.run.app/](https://hershieldai-315726698357.europe-west2.run.app/)  
> **Updated:** 9 December 2026

---

## 1. Introduction *(Compulsory)*

**HerShield AI** is a privacy-first digital safety, health literacy, and personal support web platform built for an MSc *Fundamentals of Database Technologies* project. Women frequently have to switch across disconnected tools when planning safe commutes, alerting trusted contacts in an urgent moment, locating nearby public support services, tracking chronic hormonal symptoms (such as PCOS and endometriosis), and preparing questions for medical visits.

HerShield AI brings these workflows together in one calm workspace combining a **polyglot persistence architecture**:
- **Firebase Authentication & Google Cloud Firestore (NoSQL)** for user accounts, dashboard safety status, and owner-isolated trusted emergency contacts.
- **Google Cloud SQL — PostgreSQL (3NF Relational + Drizzle ORM)** for structured **PCOS & Endometriosis Symptom Tracking** and interactive analytics.
- **Ephemeral In-Memory Live Share Rooms (SSE)** + **Leaflet / OpenStreetMap / OSRM** for live GPS tracking, nearby emergency help, walking routes, and 30-minute shareable tracking links.
- **One-Tap Emergency SOS** (with **Voice-to-Text dictation**), **Double-`Esc` Quick Exit**, **8-Language UI + RTL support** (`en`, `de`, `fr`, `es`, `ar`, `ur`, `hi`, `zh`), and a **Unified Google Gemini AI Safety Assistant** — clearly noting that HerShield AI prepares alerts for manual dispatch and does not replace local emergency services (`112`, `999`, `911`).

---

## 2. Tech Stack & Reasoning *(Compulsory)*

### Technology Stack Overview

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend UI** | React 18, Vite 5, Tailwind CSS 3, Lucide React | Component-driven SPA, fast ESM bundling, responsive styling |
| **Routing & Access** | React Router v6 (`ProtectedRoute`) | Public/member route separation, live tracking view, 404 fallback |
| **Maps, Routes & Live Tracking** | Leaflet, React-Leaflet, OSM Overpass + Nominatim, OSRM | Continuous GPS tracking, nearby help lookup, walking route polylines & SSE live viewer |
| **Backend Server** | Node.js 22 (native TypeScript), Express 5 (`server.js`) | Unified port `3000` server, rate-limited REST/SSE endpoints & API proxies |
| **Relational Database** | Google Cloud SQL (PostgreSQL, `europe-west2`), Drizzle ORM, `pg` | 3NF `users` & `pcos_logs` tables with FK cascade, `CHECK` constraints & date indexing |
| **Document DB & Auth** | Firebase Authentication & Cloud Firestore (`hershield-ai-80fbc`) | Email/password auth, Forgot Password reset, owner-isolated `users/{uid}/contacts` |
| **AI Engine & Speech** | Google GenAI SDK (`@google/genai`), Web Speech API | Server-side SSE streaming (`sendMessageStream`), localized prompt routing & browser voice dictation |
| **Internationalization** | Built-in 8-Language i18n & RTL Engine | English, Deutsch, Français, Español, العربية (RTL), اردو (RTL), हिन्दी, 中文 across UI, guides & AI |
| **Offline & Resilience** | Vite PWA (`vite-plugin-pwa`, Workbox), ErrorBoundary | Offline precaching for guides/helplines/Quick Exit, install prompt & error recovery |
| **Testing, Lint & CI** | Node Test Runner (`21/21`), ESLint v10, GitHub Actions | Automated unit/i18n/API/security tests, linting, and CI verification (`.github/workflows/ci.yml`) |

### Reasoning Behind the Technology Choices

- **Polyglot Persistence (Cloud Firestore + Cloud SQL PostgreSQL + Ephemeral RAM):** Matches each workload to the right data model. Hierarchical user profiles and trusted contacts (`users/{uid}/contacts/{id}`) fit Firestore's owner-isolated security rules cleanly, whereas clinical symptom tracking (`pcos_logs`) requires strict relational schema enforcement (`CHECK` bounds, typed numerics, nullable fields distinct from `0`, foreign-key cascade, and date-range SQL queries) in PostgreSQL via Drizzle ORM. Ephemeral 30-minute live location links live strictly in server RAM with host-token verification and automatic expiry so GPS history is never written to persistent storage.
- **Node.js 22 + Express 5 Unified Server (`server.js`):** Serves the Vite/React SPA on port `3000`, verifies Firebase Bearer tokens via `firebase-admin` before PostgreSQL access, handles OSRM walking routes (`GET /api/route`), Overpass/Nominatim nearby searches (`GET /api/nearby-places`), city/postcode geocoding fallback (`GET /api/geocode`), SSE live location rooms (`/api/live-share`), and SSE Gemini chat while keeping `GEMINI_API_KEY` and SQL credentials strictly server-side.
- **Leaflet + OSRM Foot Router + Overpass Fallback:** Renders interactive maps both on the home page (expandable below SOS) and `/location` with continuous `watchPosition` updates, automatic coarse-location & manual city/postcode fallbacks, walking route recalculation, 3-minute nearby caching, 5-minute route caching, and Haversine closest-first sorting.

---

## 3. Components, Modules & Features *(Compulsory)*

### Application Routes (12 Pages + 404 Fallback)

1. **Home Page, One-Tap Emergency SOS & Expandable Nearby Help (`/`, `HomePage.jsx`, `SOSButton.jsx`, `NearbyHelpExplorer.jsx`)**
   - Auth-aware hero (`Create Free Account` / `Log In` or `Open Dashboard`).
   - **One-Tap Emergency SOS (`SOS — I Need Help`):** Immediately captures live GPS coordinates, creates an ephemeral 30-minute Live Track Link (`/track/:sessionId`), pre-fills an editable *"SOS! I need help right now."* message personalized with the selected Primary Trusted Contact, supports **hands-free Voice-to-Text dictation** across all 8 languages, and opens 1-tap send actions (**Share Now**, **WhatsApp**, **SMS**, **Email**, **Copy Alert**).
   - **Location & Nearby Help (Expandable Below SOS):** Embedded directly below the SOS bar on the Home page for quick access to nearby emergency services without requiring sign-in.
2. **Location, Walking Routes & 30-Min Live Share (`/location`, `LocationSharingPage.jsx`, `NearbyHelpExplorer.jsx`)**
   - Public interactive Leaflet map displaying continuous `watchPosition` movement, nearby **Police Stations**, **Hospitals**, **Pharmacies**, and **Women's Support Centres** (`GET /api/nearby-places`), OSRM walking route polylines with live recalculation (`GET /api/route`), and 30-minute **Share Live Location** controls.
3. **Public Live Location Tracker (`/track/:sessionId`, `TrackLocationPage.jsx`)**
   - Real-time SSE (`EventSource`) viewer enabling any trusted contact holding the share link to watch live GPS updates on an interactive map until the sender ends sharing or the 30-minute TTL expires.
4. **PCOS & Endometriosis Symptom Tracker (`/health/pcos-tracker`, `PcosTrackerPage.jsx`, `PcosCharts.jsx`)**
   - Authenticated PostgreSQL-backed personal symptom log with date-range filters, 5 summary KPI cards, structured numeric entry form preserving explicit `0` separately from skipped (`null`) fields, **Load Sample Data** helper, **Copy Doctor Visit Summary**, **One-Click Printable / PDF Doctor Report** (`@media print` clinic layout), and 4 localized interactive SVG charts (Symptom Frequency, Pain & Fatigue Trends preserving `null` gaps, Cycle Day History stem-dot chart, and Severity Distribution).
5. **Member Dashboard (`/dashboard`, `DashboardPage.jsx`)**
   - Protected overview displaying Firestore-persisted `safetyStatus` (`Safe` / `Needs Check-In`), trusted-contact count, completed education module progress, and quick shortcuts including PCOS Tracker and Nearby Help.
6. **Trusted Contacts Network (`/contacts`, `EmergencyContactsPage.jsx`)**
   - User-scoped Firestore CRUD (`Add`, `Edit`, `Delete`, `Set Primary`) using atomic `writeBatch` operations so at most one contact is primary at a time, plus `Quick Check-In` guidance.
7. **Unified AI Safety Assistant (`/assistant`, `AiAssistantPage.jsx`)**
   - Single continuous SSE streaming Gemini conversation (`POST /api/ai/chat/stream`) with 4 topic starter packs (`Personal Safety`, `Digital Privacy`, `Wellness Visit Prep`, `Bystander & Reporting`), **Voice-to-Text microphone dictation** in 8 languages, automatic model failover, copy-reply button, and `.txt` transcript export.
8. **Safety Resources (`/resources`, `SafetyResourcesPage.jsx`)**
   - **10 safety guides** (including Self-Defence & Escape Fundamentals and Online Abuse Response), keyword search, category filtering, `localStorage` bookmarks, checklists, and emergency numbers for 5 regions.
9. **Education & Awareness (`/education`, `EducationPage.jsx`)**
   - **8 self-paced learning modules** (including Self-Defence Basics and Women's Rights), level filters, takeaways, practice tips, and browser progress tracking.
10. **Women's Health Hub (`/health`, `WomensHealthPage.jsx`)**
    - **8 wellness guides** (including Endometriosis & Chronic Pelvic Pain and PCOS Awareness) linking directly into the PostgreSQL PCOS & Endometriosis Tracker, with medical disclaimers and copyable doctor-visit questions.
11. **Quick Exit Decoy Screen (`/focus-notes`, `FocusNotesPage.jsx`)**
    - Triggered via the navbar **Quick Exit** button or pressing **`Esc` twice within 650 ms** anywhere in the app, immediately replacing browser history with a neutral `"Daily Study & Transit Notes"` screen.
12. **Registration, Login, Forgot Password & 404 Fallback (`/register`, `/login`, `*`)**
    - Firebase email/password registration, sign-in, `sendPasswordResetEmail` Forgot Password flow, and `404` fallback wrapped by `ErrorBoundary`.

---

## 4. Database Design, ER Schema & Data Flow

HerShield AI implements a **Polyglot Persistence** architecture across **Cloud Firestore**, **Cloud SQL PostgreSQL**, and **Ephemeral Server RAM**:

### 4.1 Cloud Firestore (NoSQL Document DB — `hershield-ai-80fbc`)
- `users/{userId}` (`name`, `email`, `safetyStatus`, `createdAt`, `lastCheckIn`) mapped 1:1 to Firebase Auth UID.
- `users/{userId}/contacts/{contactId}` (`name`, `relationship`, `phoneNote`, `email`, `isPrimary`, `createdAt`) enforced by owner-only Firestore Security Rules and atomic `writeBatch` updates.
- Populated demonstration baseline: 100 fictional accounts/profiles and 200 trusted contacts.

### 4.2 Cloud SQL PostgreSQL (3NF Relational Schema — `europe-west2`, Drizzle ORM)
Defined in `src/db/schema.ts` and `src/db/drizzle.config.ts`:

```mermaid
erDiagram
    FIREBASE_AUTH ||--|| USER_PROFILE : "uid (Cloud Firestore)"
    USER_PROFILE ||--o{ TRUSTED_CONTACT : "1:N subcollection"
    FIREBASE_AUTH ||--|| PG_USER : "uid sync (PostgreSQL)"
    PG_USER ||--o{ PCOS_LOG : "1:N (ON DELETE CASCADE)"

    PG_USER {
        serial id PK
        text uid UK
        text email
        timestamp created_at
    }

    PCOS_LOG {
        serial id PK
        integer user_id FK
        date log_date
        integer cycle_day "CHECK 1..180, nullable"
        integer pain_level "CHECK 0..10, nullable"
        integer fatigue_level "CHECK 0..10, nullable"
        integer acne_severity "CHECK 0..5, nullable"
        real sleep_hours "CHECK 0..24, nullable"
        text mood "nullable"
        timestamp created_at
    }

    LIVE_LOCATION_ROOM {
        string sessionId PK "Ephemeral RAM only"
        string hostToken "Write auth secret"
        number lat
        number lng
        boolean active
        number expiresAt "5-60m Auto TTL purge"
    }
```

*(Vector copy: [`phase 2 diagrams/HerShield_AI_Phase2_Polyglot_ERD.svg`](phase%202%20diagrams/HerShield_AI_Phase2_Polyglot_ERD.svg))*

---

## 5. Diagrams *(Phase 1 Baseline & Phase 2 Additions)*

- **Phase 1 Baseline Diagrams** remain untouched in [`phase 1 diagrams/`](phase%201%20diagrams):
  - System Architecture ([PNG](phase%201%20diagrams/HerShield_AI_System_Architecture_Updated.png) / [Draw.io](phase%201%20diagrams/HerShield_AI_System_Architecture_Updated.drawio))
  - [Data Flow Diagram](phase%201%20diagrams/HerShield_AI_Data_Flow_Diagram.png)
  - [C4 Component Diagram](phase%201%20diagrams/HerShield_AI_C4_Component_Diagram.png)
  - [UML Use Case Diagram](phase%201%20diagrams/HerShield_AI_Use_Case_Diagram.png)
  - [UML Sequence Diagram](phase%201%20diagrams/HerShield_AI_UML_Sequence_Diagram.png)

- **Phase 2 Polyglot & Real-Time Diagrams** live in the separate [`phase 2 diagrams/`](phase%202%20diagrams) folder:
  - [`HerShield_AI_Phase2_System_Architecture.png`](phase%202%20diagrams/HerShield_AI_Phase2_System_Architecture.png), [`HerShield_AI_Phase2_Architecture.svg`](phase%202%20diagrams/HerShield_AI_Phase2_Architecture.svg) & [`HerShield_AI_Phase2_System_Architecture.drawio`](phase%202%20diagrams/HerShield_AI_Phase2_System_Architecture.drawio) — Full Phase 2 system architecture
  - [`HerShield_AI_Phase2_Use_Case_Diagram.png`](phase%202%20diagrams/HerShield_AI_Phase2_Use_Case_Diagram.png) — Updated UML Use Case Diagram (public Emergency SOS/Nearby Help/Live Viewer vs. PostgreSQL PCOS Tracker & Contacts)
  - [`HerShield_AI_Phase2_UML_Sequence_Diagram.png`](phase%202%20diagrams/HerShield_AI_Phase2_UML_Sequence_Diagram.png) — Updated UML Sequence Diagram (Auth, PostgreSQL PCOS logs, SSE SOS Live Share, OSRM Walking Routes & Gemini AI)
  - [`HerShield_AI_Phase2_Data_Flow_Diagram.png`](phase%202%20diagrams/HerShield_AI_Phase2_Data_Flow_Diagram.png) — Updated Polyglot Data Flow Diagram (Firestore + Cloud SQL PostgreSQL + Express Proxies + Ephemeral RAM + Local PWA)
  - [`HerShield_AI_Phase2_C4_Component_Diagram.png`](phase%202%20diagrams/HerShield_AI_Phase2_C4_Component_Diagram.png) — Updated C4 Component Diagram (Level 3)
  - [`HerShield_AI_Phase2_Polyglot_ERD.svg`](phase%202%20diagrams/HerShield_AI_Phase2_Polyglot_ERD.svg) — Polyglot ER model across Cloud Firestore, PostgreSQL, and Ephemeral RAM
  - [`HerShield_AI_Phase2_Diagrams.md`](phase%202%20diagrams/HerShield_AI_Phase2_Diagrams.md) — Embedded Mermaid ERD and runtime sequence flows

---

## 6. Testing, Linting & CI Pipeline *(Compulsory)*

```bash
npm test && npm run lint && npm run build
```

All **21 automated unit, i18n, voice, & security tests** in `tests/app.test.js` pass alongside ESLint (`eslint server.js lib frontend/src`) and Vite PWA production compilation:

| # | Test Case (`tests/app.test.js`) | Verification Scope | Result |
|---|---|---|---|
| 1–3 | Safety Resources (`10`), Education (`8`) & Women's Health (`8`) + 5 Regional Helplines | Data completeness, self-defence & women's rights modules, emergency refs | **PASS** |
| 4–5 | `ROLE_INSTRUCTIONS`, Unified Instruction & `sanitizeHistory()` | Safety boundaries, multi-language system prompts, multi-turn filtering | **PASS** |
| 6–7 | Security & Repository Hygiene Guards | Zero `GEMINI_API_KEY`, `innerHTML`, or XSS sinks in client code; `.env` excluded | **PASS** |
| 8 | Fictional Seed Dataset Builder | 100 unique demo users & 200 schema-valid contacts | **PASS** |
| 9–13 | Rate Limiter, Coordinate Parser, Haversine Sort, Nearby Cache & Regional Presets | Sliding window limits, closest-first sorting, 3-min cache eviction, 5 regions | **PASS** |
| 14 | `validatePcosLogInput` | Distinguishes explicit `0` from skipped `null`; enforces domain bounds | **PASS** |
| 15 | `computePcosAnalytics` | Null-gap preservation in trend series and explicit-`0` severity banding | **PASS** |
| 16 | `createRouteCache` & `fetchWalkingRoute` | Walking route caching and graceful geodesic fallback | **PASS** |
| 17 | `createLiveLocationStore` | Ephemeral room creation, timing-safe `hostToken` verification, SSE events & TTL expiry | **PASS** |
| 18 | `createGeocodeCache` & `geocodePlaceQuery` | City/postcode geocoding query validation, Nominatim parsing & TTL caching | **PASS** |
| 19 | Multi-Language i18n & RTL Directives | 8 popular languages (`en`, `de`, `fr`, `es`, `ar`, `ur`, `hi`, `zh`), RTL rules & AI directives | **PASS** |
| 20 | Voice-to-Text Locale & Transcript Helpers | BCP-47 speech locale mapping (`en-GB`, `de-DE`, `ur-PK`, etc.) & SOS/chat append behavior | **PASS** |
| 21 | Complete Nested Content & Chart Translations | Full checklist, takeaway, doctor question, chart, print report & decoy note localization | **PASS** |

---

## 7. Security & Privacy Architecture

- **No Committed Secrets:** `.env` and Cloud SQL/service credentials stay out of Git via `.gitignore`; `GEMINI_API_KEY` and PostgreSQL connection variables are read server-side only.
- **Dual-Layer Auth Enforcement:** Firestore Security Rules isolate `users/{uid}` and `contacts/{id}` per Firebase UID, while Express `requireAuth` (`src/middleware/auth.ts`) verifies Firebase ID tokens before resolving `users.id` in PostgreSQL `pcos_logs` queries.
- **Ephemeral Location Privacy:** GPS coordinates in SOS and Live Location Sharing are held only in browser state or short-lived server RAM (`30m` default TTL) and are never written to Firestore or PostgreSQL.

---

## 8. Running Locally

```bash
git clone https://github.com/hussnainghumman-lgtm/HerShield-AI.git
cd HerShield-AI
npm install
cp .env.example .env   # Configure GEMINI_API_KEY and Cloud SQL / Firebase settings
npm test               # Run automated test suite (21/21 passing)
npm run lint           # Run ESLint across server, lib & frontend
npm run dev            # Start Express + Vite on http://localhost:3000
npm run build          # Production build with offline PWA support
npm start              # Run in production mode
```

> **Disclaimer:** Educational, self-defence, AI assistant, and Women's Health content (including the PCOS & Endometriosis Tracker) is informational only and does not replace professional medical, legal, or emergency services. Emergency SOS prepares location-aware alerts for you to send manually via Share, WhatsApp, SMS, or Email and does not place automatic emergency calls.