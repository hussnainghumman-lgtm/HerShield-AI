# HerShield AI — Women's Safety, Health & Empowerment Platform

[![Tests](https://img.shields.io/badge/tests-23%2F23%20passing-16a34a)](#6-testing-linting--ci-pipeline)
[![Lint](https://img.shields.io/badge/eslint-clean-0284c7)](#6-testing-linting--ci-pipeline)
[![Stack](https://img.shields.io/badge/stack-React%2018%20%7C%20Express%205%20%7C%20PostgreSQL%20%7C%20Firestore-6d28d9)](#2-tech-stack--reasoning)
[![Languages](https://img.shields.io/badge/i18n-8%20Languages%20%2B%20RTL-e11d48)](#3-components-modules--features)

> **GitHub Artefacts & Project Progress Report (Phase 1 + Phase 2 Final)**  
> **Repository:** [hussnainghumman-lgtm/HerShield-AI](https://github.com/hussnainghumman-lgtm/HerShield-AI)  
> **Live Published App:** [https://hershieldai-315726698357.europe-west2.run.app/](https://hershieldai-315726698357.europe-west2.run.app/)  
> **Updated:** 13 December 2026

### Quick Navigation
[1. Introduction](#1-introduction) · [2. Tech Stack & Reasoning](#2-tech-stack--reasoning) · [3. Features & Routes](#3-components-modules--features) · [4. Polyglot Database & API](#4-database-design-er-schema--api-reference) · [5. Diagrams](#5-diagrams-phase-1-baseline--phase-2-suite) · [6. Testing & QA](#6-testing-linting--ci-pipeline) · [7. Security & Privacy](#7-security--privacy-architecture) · [8. Local Setup](#8-running-locally) · [9. Mobile Roadmap](#9-mobile--app-store-roadmap-pwa--capacitor) · [10. AI-Powered Development](#10-ai-powered-app-development--academic-transparency)

**Technical Docs:** [`Specifications.md`](Specifications.md) · [`AI_Evaluation.md`](AI_Evaluation.md) · [`Development_Logs.md`](Development_Logs.md) · [`Database_Design.md`](Database_Design.md) · [`Data_Pipeline.md`](Data_Pipeline.md) · [`Progress Report`](HerShield_AI_Project_Progress_Report_Updated.md)

---

## 1. Introduction

**HerShield AI** is a privacy-first digital safety, health literacy, and personal support web platform built for an MSc *Fundamentals of Database Technologies* project. Women frequently have to switch across disconnected tools when planning safe commutes, alerting trusted contacts in an urgent moment, locating nearby public support services or women-only stays, tracking hormonal symptoms across life stages, and preparing questions for medical visits.

HerShield AI brings these workflows together in one calm workspace powered by a **four-layer polyglot persistence architecture**:
- **Firebase Authentication & Google Cloud Firestore (NoSQL)** for user accounts, dashboard safety status, and owner-isolated trusted emergency contacts (automatically backed by a local browser cache so SOS works offline).
- **Google Cloud SQL — PostgreSQL (3NF Relational + Drizzle ORM)** for structured **Women's Symptom Tracking** (`Cycle & PCOS`, `Perimenopause`, and `Postpartum` modes with `menstrual_flow`, inline editing, formula-safe CSV export, and printable doctor reports).
- **Ephemeral In-Memory Live Share Rooms (SSE)** + **Leaflet / OpenStreetMap / OSRM** for live GPS tracking, nearby emergency help, **Women-Only Stays** discovery (with Google Maps fallback and offline **Saved Safe Places**), walking routes, and 30-minute shareable tracking links.
- **One-Tap Emergency SOS** (with **Voice-to-Text dictation** and high-visibility **Immediate Danger `112`/`110`** quick-dial callout), **Double-`Esc` Quick Exit**, **Light/Dark Night Mode**, **8-Language UI + RTL support** (`en`, `de`, `fr`, `es`, `ar`, `ur`, `hi`, `zh`), and a **Unified Google Gemini AI Safety Assistant** — explicitly noting that HerShield AI prepares alerts for manual dispatch and does not replace local emergency services (`112`, `999`, `911`).

---

## 2. Tech Stack & Reasoning

### Technology Stack Overview

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend UI** | React 18, Vite 5, Tailwind CSS 3 (`darkMode: "class"`), Lucide React | Component-driven SPA, Light/Dark Night mode, compact mobile header & SVG charts |
| **Routing & Access** | React Router v6 (`ProtectedRoute`) | Public/member route separation, `/track/:sessionId` SSE viewer, Quick Exit decoy & 404 fallback |
| **Maps, Routes & Stays** | Leaflet, React-Leaflet, OSM Overpass + Nominatim, OSRM | Continuous GPS tracking, nearby help + Women-Only Stays, Saved Safe Places, walking routes |
| **Backend Server** | Node.js 22 (native TypeScript), Express 5 (`server.js`) | Unified port `3000` server, rate-limited REST/SSE endpoints & API proxies |
| **Relational Database** | Google Cloud SQL (PostgreSQL, `europe-west2`), Drizzle ORM, `pg` | 3NF `users` & `pcos_logs` tables (`menstrual_flow`, `focus_mode`, FK cascade, `CHECK` bounds) |
| **Document DB & Auth** | Firebase Authentication & Cloud Firestore (`hershield-ai-80fbc`) | Email/password auth, Forgot Password reset, owner-isolated `users/{uid}/contacts` |
| **AI Engine & Speech** | Google GenAI SDK (`@google/genai`), Web Speech API | Unified SSE streaming (`sendMessageStream`), model failover & 8-language voice dictation |
| **Internationalization** | Built-in 8-Language i18n & RTL Engine | English, Deutsch, Français, Español, العربية (RTL), اردو (RTL), हिन्दी, 中文 |
| **Offline & Resilience** | Vite PWA (`vite-plugin-pwa`, Workbox), `localStorage` cache, `ErrorBoundary` | Offline precaching, cached SOS contacts, Saved Safe Places bookmarks & error recovery |
| **Testing, Lint & CI** | Node Test Runner (`23/23`), ESLint v10, GitHub Actions | Automated unit/i18n/CSV/OSM/API/security tests, linting & CI (`.github/workflows/ci.yml`) |

### Reasoning Behind the Technology Choices

- **Polyglot Persistence (Firestore + PostgreSQL + Ephemeral RAM + Browser Offline Cache):** Matches each data domain to the right consistency and privacy model. Hierarchical user profiles and trusted contacts (`users/{uid}/contacts/{id}`) fit Firestore's owner-isolated security rules cleanly, while a `localStorage` snapshot keeps SOS contacts usable offline. Clinical symptom logging (`pcos_logs`) requires relational `CHECK` constraints, typed numerics where `0` is strictly distinct from skipped `null`, `ON DELETE CASCADE` integrity, and date-range SQL queries in PostgreSQL via Drizzle ORM. Ephemeral 30-minute live tracking sessions stay strictly in server RAM with timing-safe host tokens and automatic TTL cleanup so GPS trails never touch persistent storage.
- **Node.js 22 + Express 5 Unified Server (`server.js`):** Serves the Vite/React SPA on port `3000`, verifies Firebase ID tokens via `firebase-admin` prior to every PostgreSQL `GET`/`POST`/`PATCH`/`PUT`/`DELETE` request, proxies Overpass/Nominatim/OSRM geospatial requests with caching and rate limiting, and streams Gemini AI responses while isolating `GEMINI_API_KEY` and SQL credentials server-side.
- **Leaflet + OSRM Foot Router + Overpass & Google Maps Fallback:** Powers interactive maps on `/` (expandable below SOS) and `/location` with continuous `watchPosition` movement, manual city/postcode geocoding, offline **Saved Safe Places**, and a direct Google Maps fallback search for Women-Only Stays when OpenStreetMap has no tagged listings nearby.

---

## 3. Components, Modules & Features

### Application Routes (12 Pages + 404 Fallback)

1. **Home Page, One-Tap Emergency SOS & Expandable Nearby Help (`/`, `HomePage.jsx`, `SOSButton.jsx`, `NearbyHelpExplorer.jsx`, `ImmediateDangerCallout.jsx`)**
   - Auth-aware hero (`Create Free Account` / `Log In` or `Open Dashboard`), compact mobile header (`SafetyBanner` + `Navbar`), and persistent **Light / Dark Night Mode** toggle.
   - **High-Visibility Immediate Danger Callout:** Dedicated red callout highlighting `112 (Emergency) / 110 (Police)` (or regional equivalent) with direct `tel:` quick-dial buttons.
   - **One-Tap Emergency SOS (`SOS — I Need Help`):** Captures GPS, opens an ephemeral 30-minute Live Track Link (`/track/:sessionId`), reads trusted contacts from Firestore (falling back to cached local contacts when offline), supports 8-language Voice-to-Text dictation, and dispatches via **Share Now**, **WhatsApp**, **SMS**, **Email**, or **Copy Alert**.
2. **Location, Walking Routes, Women-Only Stays & Saved Safe Places (`/location`, `LocationSharingPage.jsx`, `NearbyHelpExplorer.jsx`)**
   - Public interactive Leaflet map displaying continuous `watchPosition` movement, nearby **Police Stations**, **Hospitals**, **Pharmacies**, **Women's Support Centres**, and **Women-Only Stays** (`women_accommodation`, filtered safely via Overpass/Nominatim rules without mixing generic hotels), OSRM walking route polylines (`GET /api/route`), a quick **Google Maps search fallback**, offline-ready **Saved Safe Places** bookmarks, and 30-minute **Share Live Location** controls.
3. **Public Live Location Tracker (`/track/:sessionId`, `TrackLocationPage.jsx`)**
   - Real-time SSE (`EventSource`) viewer enabling trusted contacts with the share link to follow live GPS coordinates until stopped or expired.
4. **Women's Symptom Tracker & Analytics (`/health/pcos-tracker`, `PcosTrackerPage.jsx`, `PcosCharts.jsx`)**
   - Authenticated PostgreSQL-backed symptom tracker supporting three focus modes (**`Cycle & PCOS`**, **`Perimenopause`**, **`Postpartum`**) and **Menstrual Flow** (`None`, `Spotting`, `Light`, `Medium`, `Heavy`), date-range filters, 5 summary KPIs, numeric ratings preserving explicit `0` vs. `null`, **inline entry editing (`PATCH`/`PUT`)**, **Load Sample Data**, **Copy Visit Summary**, **formula-safe CSV Export**, **One-Click Printable / PDF Doctor Report**, and 4 localized interactive SVG charts.
5. **Member Dashboard (`/dashboard`, `DashboardPage.jsx`)**
   - Protected overview showing Firestore `safetyStatus` (`Safe` / `Needs Check-In`), trusted-contact count, completed education progress, and direct shortcuts.
6. **Trusted Contacts Network (`/contacts`, `EmergencyContactsPage.jsx`)**
   - User-scoped Firestore CRUD (`Add`, `Edit`, `Delete`, `Set Primary`) using atomic `writeBatch` operations, plus offline cache fallback with read-only notice when disconnected.
7. **Unified AI Safety Assistant (`/assistant`, `AiAssistantPage.jsx`)**
   - Single continuous SSE streaming Gemini conversation (`POST /api/ai/chat/stream`) with 4 topic starter packs (`Personal Safety`, `Digital Privacy`, `Wellness Visit Prep`, `Bystander & Reporting`), 8-language Voice-to-Text dictation, automatic model failover, copy reply, and `.txt` export.
8. **Safety Resources (`/resources`, `SafetyResourcesPage.jsx`)** — 10 guides, keyword search, category filters, `localStorage` bookmarks, checklists, and 5 regional helpline presets.
9. **Education & Awareness (`/education`, `EducationPage.jsx`)** — 8 self-paced modules (including Self-Defence Basics & Women's Rights), level filters, takeaways, practice tips, and browser progress tracking.
10. **Women's Health Hub (`/health`, `WomensHealthPage.jsx`)** — 8 wellness guides with medical disclaimers and copyable doctor-visit questions linking straight to the Women's Symptom Tracker.
11. **Quick Exit Decoy Screen (`/focus-notes`, `FocusNotesPage.jsx`)** — Navbar button or **`Esc` twice within 650 ms** replaces browser history with a neutral `"Daily Study & Transit Notes"` screen.
12. **Registration, Login, Forgot Password & 404 Fallback (`/register`, `/login`, `*`)** — Firebase Auth flows and `ErrorBoundary`-wrapped fallback.

---

## 4. Database Design, ER Schema & API Reference

### 4.1 Cloud Firestore (NoSQL Document DB — `hershield-ai-80fbc`)
- `users/{userId}` (`name`, `email`, `safetyStatus`, `createdAt`, `lastCheckIn`) mapped 1:1 to Firebase Auth UID.
- `users/{userId}/contacts/{contactId}` (`name`, `relationship`, `phoneNote`, `email`, `isPrimary`, `createdAt`) enforced by owner-only Firestore Security Rules and atomic `writeBatch` updates.
- Demonstration seed baseline: 100 fictional accounts/profiles and 200 trusted contacts.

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
        text menstrual_flow "CHECK None|Spotting|Light|Medium|Heavy, nullable"
        text focus_mode "CHECK Cycle & PCOS|Perimenopause|Postpartum, nullable"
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

    BROWSER_OFFLINE_CACHE {
        string key PK "localStorage only"
        json cachedContacts "Offline SOS & Contacts fallback"
        json savedPlaces "Offline Saved Safe Places"
        string theme "light | dark"
    }
```

### 4.3 Backend REST & SSE Endpoints (`server.js`)

| Method & Route | Auth | Purpose |
|---|---|---|
| `GET /api/health` | Public | Server readiness & uptime health check |
| `GET /api/nearby-places` | Public (Rate-limited) | Overpass + Nominatim lookup for Police, Hospitals, Pharmacies, Support & Women-Only Stays |
| `GET /api/geocode` | Public (Rate-limited) | Nominatim city/postcode fallback geocoding (5-min TTL cache) |
| `GET /api/route` | Public (Rate-limited) | OSRM foot walking route polyline + geodesic fallback (5-min TTL cache) |
| `POST /api/live-share` | Public (Rate-limited) | Create ephemeral 30-min live tracking room + `hostToken` |
| `GET /api/live-share/:sessionId` | Public | Initial snapshot of active live tracking room |
| `GET /api/live-share/:sessionId/stream` | Public (SSE) | Real-time GPS coordinate stream to trusted contacts |
| `POST /api/live-share/:sessionId/update` | `X-Host-Token` | Push updated GPS coordinates into ephemeral room |
| `POST /api/live-share/:sessionId/stop` | `X-Host-Token` | Immediately end live location sharing session |
| `GET /api/pcos-logs` | Bearer Token (`requireAuth`) | Fetch user-scoped symptom logs + KPIs + 4 chart analytics |
| `POST /api/pcos-logs` | Bearer Token (`requireAuth`) | Create validated symptom entry (`menstrualFlow`, `focusMode`, `0` vs `null`) |
| `POST /api/pcos-logs/sample` | Bearer Token (`requireAuth`) | Seed 4 starter symptom entries for quick chart preview |
| `PATCH` / `PUT /api/pcos-logs/:id` | Bearer Token (`requireAuth`) | Inline edit existing user-scoped symptom entry |
| `DELETE /api/pcos-logs/:id` | Bearer Token (`requireAuth`) | Remove user-scoped symptom entry |
| `POST /api/ai/chat` & `/api/ai/chat/stream` | Public (Rate-limited) | Unified Gemini AI Safety Assistant (non-stream & SSE with model failover) |

---

## 5. Diagrams *(Phase 1 Baseline & Phase 2 Suite)*

- **Phase 1 Baseline Diagrams** remain preserved in [`phase 1 diagrams/`](phase%201%20diagrams):
  - System Architecture ([PNG](phase%201%20diagrams/HerShield_AI_System_Architecture_Updated.png) / [Draw.io](phase%201%20diagrams/HerShield_AI_System_Architecture_Updated.drawio))
  - [Data Flow Diagram](phase%201%20diagrams/HerShield_AI_Data_Flow_Diagram.png) · [C4 Component Diagram](phase%201%20diagrams/HerShield_AI_C4_Component_Diagram.png) · [UML Use Case Diagram](phase%201%20diagrams/HerShield_AI_Use_Case_Diagram.png) · [UML Sequence Diagram](phase%201%20diagrams/HerShield_AI_UML_Sequence_Diagram.png)

- **Phase 2 Polyglot & Real-Time Diagrams** live in [`phase 2 diagrams/`](phase%202%20diagrams):
  - [`HerShield_AI_Phase2_Architecture.svg`](phase%202%20diagrams/HerShield_AI_Phase2_Architecture.svg) & [`HerShield_AI_Phase2_System_Architecture.drawio`](phase%202%20diagrams/HerShield_AI_Phase2_System_Architecture.drawio) *(updated 10 Dec)*
  - [`HerShield_AI_Phase2_Polyglot_ERD.svg`](phase%202%20diagrams/HerShield_AI_Phase2_Polyglot_ERD.svg) *(updated 10 Dec vector ERD incl. `menstrual_flow`, `focus_mode` & Offline Cache)*
  - [`HerShield_AI_Phase2_Diagrams.md`](phase%202%20diagrams/HerShield_AI_Phase2_Diagrams.md) *(updated 10 Dec GitHub Mermaid ERD, C4 Component, Use Case & Runtime Sequence suite)*
  - Static PNG snapshots: [`System Architecture`](phase%202%20diagrams/HerShield_AI_Phase2_System_Architecture.png), [`Use Case`](phase%202%20diagrams/HerShield_AI_Phase2_Use_Case_Diagram.png), [`UML Sequence`](phase%202%20diagrams/HerShield_AI_Phase2_UML_Sequence_Diagram.png), [`Data Flow`](phase%202%20diagrams/HerShield_AI_Phase2_Data_Flow_Diagram.png), [`C4 Component`](phase%202%20diagrams/HerShield_AI_Phase2_C4_Component_Diagram.png)

---

## 6. Testing, Linting & CI Pipeline

```bash
npm test && npm run lint && npm run build
```

All **23 automated unit, i18n, CSV, OSM, voice, & security tests** in `tests/app.test.js` pass alongside ESLint (`eslint server.js lib frontend/src`) and Vite PWA production compilation:

| # | Test Case (`tests/app.test.js`) | Verification Scope | Result |
|---|---|---|---|
| 1–3 | Safety Resources (`10`), Education (`8`) & Women's Health (`8`) + 5 Regional Helplines | Data completeness, self-defence & women's rights modules, emergency refs | **PASS** |
| 4–5 | `ROLE_INSTRUCTIONS`, Unified Instruction & `sanitizeHistory()` | Safety boundaries, multi-language system prompts, multi-turn filtering | **PASS** |
| 6–7 | Security & Repository Hygiene Guards | Zero `GEMINI_API_KEY`, `innerHTML`, or XSS sinks in client code; `.env` excluded | **PASS** |
| 8 | Fictional Seed Dataset Builder | 100 unique demo users & 200 schema-valid contacts | **PASS** |
| 9–13 | Rate Limiter, Coordinate Parser, Haversine Sort, Nearby Cache & Regional Presets | Sliding window limits, closest-first sorting, 3-min cache eviction, 5 regions | **PASS** |
| 14 | `validatePcosLogInput` | Distinguishes explicit `0` from skipped `null`; validates `menstrualFlow` & `focusMode` bounds | **PASS** |
| 15 | `computePcosAnalytics` | Null-gap preservation in trend series, flow tracking & explicit-`0` severity banding | **PASS** |
| 16 | `createRouteCache` & `fetchWalkingRoute` | Walking route caching and graceful geodesic fallback | **PASS** |
| 17 | `createLiveLocationStore` | Ephemeral room creation, timing-safe `hostToken` verification, SSE events & TTL expiry | **PASS** |
| 18 | `createGeocodeCache` & `geocodePlaceQuery` | City/postcode geocoding query validation, Nominatim parsing & TTL caching | **PASS** |
| 19 | Multi-Language i18n & RTL Directives | 8 popular languages (`en`, `de`, `fr`, `es`, `ar`, `ur`, `hi`, `zh`), RTL rules & AI directives | **PASS** |
| 20 | Voice-to-Text Locale & Transcript Helpers | BCP-47 speech locale mapping (`en-GB`, `de-DE`, `ur-PK`, etc.) & SOS/chat append behavior | **PASS** |
| 21 | Complete Nested Content, Offline & Theme Keys | Full checklist, takeaway, doctor question, chart, print report, CSV/edit, offline & theme translations | **PASS** |
| 22 | Women-Only Accommodation Classification | OSM Overpass & Nominatim filtering (`women_accommodation`) without mixing regular hotels | **PASS** |
| 23 | `formatPcosLogsCsv` Export Guard | CSV headers, preserves numeric `0`, escapes quotes/commas & neutralizes formula injection prefixes | **PASS** |

---

## 7. Security & Privacy Architecture

- **No Committed Secrets:** `.env` and Cloud SQL/service credentials stay out of Git via `.gitignore`; `GEMINI_API_KEY` and PostgreSQL connection variables are read server-side only.
- **Dual-Layer Auth Enforcement:** Firestore Security Rules isolate `users/{uid}` and `contacts/{id}` per Firebase UID, while Express `requireAuth` (`src/middleware/auth.ts`) verifies Firebase ID tokens before resolving `users.id` in PostgreSQL `pcos_logs` queries (`GET`, `POST`, `PATCH`/`PUT`, `DELETE`).
- **CSV Formula Injection Neutralization:** `escapeCsvCell` prefixes dangerous leading characters (`=`, `+`, `-`, `@`, `\t`, `\r`) so exported symptom spreadsheets open safely in Excel/LibreOffice/Sheets.
- **Ephemeral Location Privacy:** GPS coordinates in SOS and Live Location Sharing are held only in browser state or short-lived server RAM (`30m` default TTL) and are never written to Firestore or PostgreSQL.

---

## 8. Running Locally

```bash
git clone https://github.com/hussnainghumman-lgtm/HerShield-AI.git
cd HerShield-AI
npm install
cp .env.example .env   # Configure GEMINI_API_KEY and Cloud SQL / Firebase settings
npm test               # Run automated test suite (23/23 passing)
npm run lint           # Run ESLint across server, lib & frontend
npm run dev            # Start Express + Vite on http://localhost:3000
npm run build          # Production build with offline PWA support
npm start              # Run in production mode
```

---

## 9. Mobile & App Store Roadmap (PWA → Capacitor)

HerShield AI adopts a **two-stage mobile delivery strategy** designed for safety-critical reliability and discreet accessibility:

- **Stage 1 — Installable Progressive Web App (Current):** Built with `vite-plugin-pwa` (Workbox precaching, standalone Web App Manifest, adaptive/maskable icons, and an in-app **Install App** prompt) plus `localStorage` offline fallbacks for trusted contacts and Saved Safe Places. Users can install directly on Android (Chrome/Edge) and iOS (Safari *Add to Home Screen*) with instant zero-review emergency updates and no public app-store download history.
- **Stage 2 — Native App Store Packaging via Capacitor (Phase 3):** Rather than duplicating the codebase in React Native or Kotlin, future Play Store (`.aab`) and App Store (`.ipa`) builds will wrap `frontend/dist` with **Capacitor**, preserving the React UI and Express/Firebase/Cloud SQL backend while progressively adding native plugins (biometric app lock, haptic SOS feedback, native Share Sheet, and push check-in reminders).

---

## 10. AI-Powered App Development & Academic Transparency

HerShield AI applies **AI-powered web and mobile app development** across two distinct dimensions while keeping all architecture, security, and verification decisions under human engineering control:

- **Enterprise Downstream Application Architecture:** Following the enterprise pattern of creating governed **downstream applications**, HerShield AI's **React Web SPA**, **installable Mobile PWA**, future **Capacitor Android/iOS builds**, and clinical **CSV/PDF doctor exports** sit downstream of validated upstream data stores (Cloud SQL PostgreSQL 3NF, Cloud Firestore, ephemeral RAM rooms, and OpenStreetMap/OSRM) mediated by the Express 5 API layer (`server.js`).
- **AI Inside the Product:** Server-side `@google/genai` endpoints (`/api/ai/chat`, `/api/ai/chat/stream`) deliver a multilingual SSE Safety & Wellness Assistant (`gemini-3.5-flash-lite` primary → `gemini-4-hydrogen` `ThinkingLevel.LOW` fallback) with strict non-diagnostic and emergency boundaries.
- **AI-Assisted Engineering Workflow:** Iterative prompt-driven development was used to build, debug, refactor, and benchmark the platform, with every change verified against PostgreSQL 3NF `CHECK` constraints, Firebase UID isolation, ESLint (`npm run lint`), and `23/23` automated tests (`npm test`). Full prompt records, development chronology, and latency/quality evaluations are documented in [`Specifications.md`](Specifications.md), [`Development_Logs.md`](Development_Logs.md), and [`AI_Evaluation.md`](AI_Evaluation.md).

> **Disclaimer:** Educational, self-defence, AI assistant, and Women's Health content (including the Women's Symptom Tracker) is informational only and does not replace professional medical, legal, or emergency services. Emergency SOS prepares location-aware alerts for you to send manually via Share, WhatsApp, SMS, or Email and does not place automatic emergency calls.


---

## 11. Academic and Technical Documentation

**Project:** HerShield AI  
**Module:** IT505 – Fundamentals of Database Technologies  
**Document:** README  
**Version:** 1.1  
**Documentation update:** 13 December 2026

### 11.1 Documentation guide

| Document | Academic and technical coverage |
|---|---|
| [Data Dictionary](DATA_DICTIONARY.md) | Field definitions, data types, constraints, storage structures, sensitivity and validation. |
| [Database Normalization](DATABASE_NORMALIZATION.md) | Functional dependencies, candidate keys, UNF to 3NF, anomalies and controlled duplication. |
| [AI Evaluation](AI_Evaluation.md) | Individual evaluation of 27 development prompt entries, corrective prompting, verification evidence and token optimization. |
| [Data Pipeline](Data_Pipeline.md) | Input/output inventory, ETL-style ingestion, synthetic batch loading, streaming and proposed monitoring. |
| [Database Design](Database_Design.md) | ERD, cardinality, referential integrity, CRUD, indexing, storage trade-offs and SQL examples. |
| [Specifications](Specifications.md) | Development requirements and chronological prompt history. |
| [Development Logs](Development_Logs.md) | Development activities and reported verification results. |
| [Project Progress Report](HerShield_AI_Project_Progress_Report_Updated.md) | Project progress and phase deliverables. |

### 11.2 Database architecture and relationships

HerShield uses polyglot persistence to match each type of data to an appropriate storage mechanism.

| Storage | Data | Design rationale |
|---|---|---|
| PostgreSQL / Drizzle ORM | `users`, `pcos_logs` | Structured records, relational integrity and date-range queries. |
| Firestore | User profiles and trusted contacts | Hierarchical documents associated with Firebase identities. |
| Server RAM | Live location rooms | Temporary session state and SSE delivery. |
| Browser localStorage | Cached contacts, saved places and preferences | Local availability and convenience; not a substitute for protected server storage. |

The relational schema contains two tables and 16 columns. `users.id` and `pcos_logs.id` are primary keys; `users.uid` is unique and links the SQL identity to Firebase Authentication. `pcos_logs.user_id` is a non-null foreign key with cascading deletion. A user can have zero or many symptom records, while each symptom record belongs to exactly one user. Seven explicit CHECK constraints enforce permitted numeric ranges and categorical values. The composite index on `(user_id, log_date)` supports user-specific date-range retrieval.

```mermaid
erDiagram
    USERS ||--o{ PCOS_LOGS : records
    USERS {
        int id PK
        string uid UK
        string email
        timestamp created_at
    }
    PCOS_LOGS {
        int id PK
        int user_id FK
        date log_date
        int cycle_day
        int pain_level
        int fatigue_level
        int acne_severity
        float sleep_hours
        string mood
        string menstrual_flow
        string focus_mode
        timestamp created_at
    }
```

Under the functional dependencies described in the normalization document, both relational tables satisfy 3NF. Firestore documents and browser caches are evaluated according to their own access and consistency requirements rather than relational normal forms. Firebase UID is a logical cross-store identifier, not a cross-database foreign key. Cascading SQL deletion does not automatically delete Firebase records.

### 11.3 Input, transformation and output data

| Workflow | Input | Processing | Output |
|---|---|---|---|
| Symptom tracking | Authenticated identity and symptom form | Validate values, preserve zero versus null, resolve user identity and store records | Logs, analytics, charts, CSV and printable reports |
| Trusted contacts | Contact details and Firebase identity | Owner-scoped document operations and local caching | Contact list and SOS recipient options |
| Nearby help | GPS or place query | Geocoding, classification, distance sorting and routing | Nearby services and walking routes |
| Live sharing | GPS updates and session credentials | Session validation, temporary state and SSE broadcasting | Live tracking link and coordinate updates |
| AI assistant | User message, selected role and conversation history | History sanitization, model request and streamed response | Safety and wellness guidance |
| Synthetic data | Fictional record definitions | Generate and validate demo records | Demo dataset for development and testing |

### 11.4 ETL and data pipeline principles

The symptom ingestion workflow illustrates extraction, transformation and loading (ETL) principles within a transactional application. It is not a separate scheduled data warehouse ETL service.

```mermaid
flowchart TD
    A[Symptom form and Firebase identity] --> B[Express authentication and validation]
    B --> C[Normalize values and resolve SQL user]
    C --> D[(PostgreSQL via Drizzle ORM)]
    D --> E[Retrieve user-scoped records]
    E --> F[JavaScript analytics]
    F --> G[Dashboard charts and reports]
    E --> H[CSV export]
```

Synthetic data generation represents a separate batch-oriented workflow. Live GPS and Gemini responses use real-time streaming; external map services use API integration and caching. These pipelines have different latency, persistence and privacy requirements. See [Data Pipeline](Data_Pipeline.md) for detailed classifications and proposed quality metrics.

### 11.5 Evaluation of AI-assisted development

The primary academic evaluation concerns how AI responds to development prompts, rather than only how the in-app assistant responds to users. The expanded [AI Evaluation](AI_Evaluation.md) assesses all 27 numbered prompt entries against the specifications, development logs and available implementation evidence.

Evaluation considers objectives, instruction adherence, generated outputs, strengths, limitations, corrective actions and verification. Entries 1–3 are reconstructed from project artefacts; exact prompt execution durations are not recorded. Reported test and build timings are not treated as AI prompt execution durations.

Token minimization during development can be evaluated through focused prompts, relevant context selection, incremental changes and targeted corrective instructions. Proposed measurements include input/output tokens, corrective prompt frequency, cost per accepted task and quality before and after optimization. These are evaluation methods, not claims of measured savings. Runtime assistant evaluation remains a complementary topic.

### 11.6 Security, quality and academic limitations

- Preserve the distinction between database constraints and application-level validation (for example, mood validation).
- Treat live location links as sensitive and avoid assuming temporary storage guarantees confidentiality in every deployment.
- Avoid including personal health records, live coordinates, authentication tokens or secrets in evaluation examples and monitoring logs.
- Distinguish reported historical test results in Section 6 from proposed tests and monitoring metrics in the expanded documentation.
- HerShield prepares SOS alerts for manual dispatch; it does not automatically contact emergency services. Health and AI guidance is informational, not diagnostic.

**Documentation scope:** This section provides a comprehensive overview of HerShield's system architecture, database design, normalization, ETL processes, data pipelines, AI-assisted development evaluation and token optimization. It demonstrates the practical application of database technologies and identifies opportunities for future improvements.
