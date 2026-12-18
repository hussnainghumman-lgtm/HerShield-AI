# HerShield AI — Women's Safety, Health & Empowerment Platform

[![Tests](https://img.shields.io/badge/tests-49%2F49%20passing-16a34a)](#6-testing-linting--ci-pipeline)
[![Lint](https://img.shields.io/badge/eslint-clean-0284c7)](#6-testing-linting--ci-pipeline)
[![Stack](https://img.shields.io/badge/stack-React%2018%20%7C%20Express%205%20%7C%20PostgreSQL%20%7C%20Firestore-6d28d9)](#2-tech-stack--reasoning)
[![Languages](https://img.shields.io/badge/i18n-9%20Languages%20%2B%20RTL-e11d48)](#3-components-modules--features)

> **GitHub Artefacts & Project Progress Report (Phase 1 + Phase 2 Final)**  
> **Repository:** [hussnainghumman-lgtm/HerShield-AI](https://github.com/hussnainghumman-lgtm/HerShield-AI)  
> **Live Published App:** [https://hershieldai-315726698357.europe-west2.run.app/](https://hershieldai-315726698357.europe-west2.run.app/)  
> **Updated:** 18 December 2026

### Quick Navigation
[1. Introduction](#1-introduction) · [Team & Roles](#team-members--roles-team-hsvata) · [2. Tech Stack & Reasoning](#2-tech-stack--reasoning) · [3. Features & Routes](#3-components-modules--features) · [4. Polyglot Database & API](#4-database-design-er-schema--api-reference) · [5. Diagrams](#5-diagrams-phase-1-baseline--phase-2-suite) · [6. Testing & QA](#6-testing-linting--ci-pipeline) · [7. Security & Privacy](#7-security--privacy-architecture) · [8. Local Setup](#8-running-locally) · [9. Mobile Roadmap](#9-mobile--app-store-roadmap-pwa--capacitor) · [10. AI-Powered Development](#10-ai-powered-app-development--academic-transparency)

**Project Artefacts:** [`Specifications.md`](Specifications.md) · [`Architecture Decision Records (ADR)`](Architecture%20Decision%20Records%20%28ADR%29.md) · [`AI_Evaluation.md`](AI_Evaluation.md) · [`AI_Studio_Comparison.md`](AI_Studio_Comparison.md) · [`Development_Logs.md`](Development_Logs.md) · [`Database_Design.md`](Database_Design.md) · [`Data_Pipeline.md`](Data_Pipeline.md) · [`Progress Report`](HerShield_AI_Project_Progress_Report_Updated.md) · [`Marketing Presentation`](Marketing_Presentation.md) · [`Competence Presentation`](Competence_Presentation.md) · [`3-Slide Competence Deck (.pptx)`](HerShield_AI_Competence_Presentation.pptx)

---

## 1. Introduction

**HerShield AI** is a privacy-first digital safety, health literacy, and personal support web platform built for an MSc *Fundamentals of Database Technologies* project. Women frequently have to switch across disconnected tools when planning safe commutes, alerting trusted contacts in an urgent moment, locating nearby public support services or women-only stays, tracking hormonal symptoms across life stages, and preparing questions for medical visits.

HerShield AI brings these workflows together in one calm workspace powered by a **four-layer polyglot persistence architecture**:
- **Firebase Authentication & Google Cloud Firestore (NoSQL)** for user accounts, owner-isolated trusted emergency contacts (`users/{uid}/contacts`), and hybrid cloud-synced **Saved Checklists** (`users/{uid}/checklists`) & **Starred AI Chats** (`users/{uid}/starredChats`), each backed by automatic `localStorage` caching for offline access.
- **Google Cloud SQL — PostgreSQL (3NF Relational + Drizzle ORM)** for structured **Women's Symptom Tracking** (`Cycle`, `PCOS`, `Perimenopause`, and `Postpartum` modes with `menstrual_flow`, 6 summary KPIs, inline editing, formula-safe CSV export, and printable doctor reports).
- **Ephemeral In-Memory Live Share Rooms (SSE)** + **Leaflet / OpenStreetMap / OSRM** for continuous live GPS tracking (`SosLiveKeeper`), nearby emergency help, **Women-Only Stays** discovery (with Google Maps fallback, reverse geocoding, automatic IP city fallback when GPS is blocked, and offline **Saved Safe Places**), walking routes, and 30-minute shareable tracking links (extendable up to 2 hours via `/extend`).
- **Registered-Only SOS, Check-In Timer, Persistent `"Ask AI"` Floating ChatWidget & Interactive Education Quizzes:** Member-gated Emergency **SOS** (with **Global Quick SOS**, background **`SosLiveKeeper`**, **`CheckInWatcher`** auto-SOS check-in timer, one-tap `tel:` contact dialing, Single vs. All Contacts dispatch, quick preset alerts, **Fake Call**, and Voice-to-Text while unauthenticated guests keep immediate `112`/`911`/`999` quick-dial access behind a Log In / Register soft gate), a persistent floating **`"Ask AI"` `ChatWidget`** sharing `ChatContext` across pages (with tick-off `- [ ]` checklists, `<<FOLLOWUPS>>` chips, urgent danger `Open SOS` links, and automatic wipe on **Double-`Esc` Quick Exit**), **Interactive Multi-Step Lessons & Translated Quizzes (`/education/:moduleId`)**, an optional **First-Visit Tour (`?tour=1`)**, **Light/Dark Night Mode (`ThemeToggle`)**, and **9-Language UI + RTL support** (`en`, `de`, `fr`, `es`, `ar`, `ur`, `hi`, `zh`, `pa` — including Gurmukhi script ਪੰਜਾਬੀ) — explicitly noting that HerShield AI prepares alerts/dialer intents for user action and does not place automatic emergency calls (`112`, `999`, `911`).

### Team Members & Roles (Team HSVATA)

| Team Member | Assigned Role & Owned Modules | Primary AI Studio Used |
|---|---|---|
| **Hussnain** | Backend (`server.js`), Polyglot Database Implementation (Cloud SQL PostgreSQL + Drizzle ORM + Cloud Firestore) & API Security | Google AI Studio |
| **Simprab** | Frontend Architecture, Persistent Floating AI Chatbot (`ChatWidget` / `/assistant`) & Women's Health / Symptom Tracker UI | Claude Code |
| **Timothy** | Technical Documentation, Specifications, Progress Reports & Presentation Artefacts | Google AI Studio |
| **Wishwas** | Live Location Sharing (`/location`, `/track/:sessionId`), OSM Nearby Help, Women-Only Stays & Walking Routes | Claude Code |
| **Ankith** | Emergency SOS Workflows (`SOSButton`, `GlobalSosLauncher`, Check-In Timer, `SosLiveKeeper`, Fake Call & Trusted Contacts) | Claude Code |
| **Aveesh** | Education & Interactive Quizzes (`/education/:moduleId`) and Curated Safety Resources (`/resources`) | Google AI Studio |

---

## 2. Tech Stack & Reasoning

### Technology Stack Overview

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend UI** | React 18, Vite 5, Tailwind CSS 3 (`darkMode: "class"`), Lucide React | Component-driven SPA, `RevealCard`, `ThemeToggle`, `ChecklistCard`, compact glass header & SVG charts |
| **Routing & Access** | React Router v6 (`ProtectedRoute`) | 13 routes + 404 fallback (incl. `/education/:moduleId`), scroll-to-top restoration, Quick Exit decoy (`/focus-notes`) |
| **Maps, Routes & Stays** | Leaflet, React-Leaflet, OSM Overpass + Nominatim, OSRM | Continuous GPS tracking, nearby help + Women-Only Stays, Saved Safe Places, walking routes |
| **Backend Server** | Node.js 22 (native TypeScript), Express 5 (`server.js`) | Unified port `3000` server, rate-limited REST/SSE endpoints & API proxies |
| **Relational Database** | Google Cloud SQL (PostgreSQL, `europe-west2`), Drizzle ORM, `pg` | 3NF `users` & `pcos_logs` tables (`menstrual_flow`, `focus_mode`, FK cascade, `CHECK` bounds) |
| **Document DB & Auth** | Firebase Authentication & Cloud Firestore (`hershield-ai-80fbc`) | Email/password auth, Forgot Password reset, owner-isolated `users/{uid}/contacts`, `checklists` & `starredChats` |
| **AI Engine & Speech** | Google GenAI SDK (`@google/genai`), Web Speech API | Persistent `ChatProvider` SSE stream (`ChatWidget` + `/assistant`), checklists, `<<FOLLOWUPS>>`, region guardrails & failover |
| **Internationalization** | Built-in 9-Language i18n & RTL Engine | English, Deutsch, Français, Español, العربية (RTL), اردو (RTL), हिन्दी, 中文, ਪੰਜਾਬੀ (Punjabi) |
| **Offline & Resilience** | Vite PWA (`vite-plugin-pwa`, Workbox `manualChunks`), `userListStore`, `checkInStore`, `sosLiveStore`, `localStorage`, `ErrorBoundary` | Custom purple PWA (`#6D28D9`), chunked offline precaching, Firestore sync (`sanitizeFirestoreValue` + `pendingUploads`), safety check-in timer, tab-persistent live SOS, cached SOS contacts |
| **Testing, Lint & CI** | Node Test Runner (`49/49`), ESLint v10, GitHub Actions | Automated unit/i18n/CSV/OSM/reverse-geo/live-extend/check-in/phone/AI-checklist/quiz/region/security tests, linting & CI (`.github/workflows/ci.yml`) |

### Reasoning Behind the Technology Choices

- **Polyglot Persistence (Firestore + PostgreSQL + Ephemeral RAM + Browser Offline Cache):** Matches each data domain to the right consistency and privacy model. Hierarchical trusted contacts (`users/{uid}/contacts/{id}`), **Saved Checklists** (`users/{uid}/checklists/{id}`), and **Starred Chats** (`users/{uid}/starredChats/{id}`) fit Firestore's owner-isolated rules cleanly, with `userListStore.js` and `localStorage` keeping lists responsive offline and on guest devices. Clinical symptom logging (`pcos_logs`) requires relational `CHECK` constraints, typed numerics where `0` is strictly distinct from skipped `null`, `ON DELETE CASCADE` integrity, and date-range SQL queries in PostgreSQL via Drizzle ORM. Ephemeral 30-minute live tracking sessions stay strictly in server RAM with timing-safe host tokens and automatic TTL cleanup so GPS trails never touch persistent storage.
- **Node.js 22 + Express 5 Unified Server (`server.js`):** Serves the Vite/React SPA on port `3000`, verifies Firebase ID tokens via `firebase-admin` prior to every PostgreSQL `GET`/`POST`/`PATCH`/`PUT`/`DELETE` request, proxies Overpass/Nominatim/OSRM geospatial requests with caching and rate limiting, and streams Gemini AI responses with whitelisted regional helpline instructions (`lib/aiChatUtils.js`) while isolating `GEMINI_API_KEY` and SQL credentials server-side.
- **Leaflet + OSRM Foot Router + Overpass & Google Maps Fallback:** Powers interactive maps on `/` (expandable below SOS) and `/location` with continuous `watchPosition` movement, manual city/postcode geocoding, offline **Saved Safe Places**, and a direct Google Maps fallback search for Women-Only Stays when OpenStreetMap has no tagged listings nearby.

---

## 3. Components, Modules & Features

### Application Routes (13 Pages + 404 Fallback)

1. **Home Page, Member-Gated SOS, Check-In Timer, Fake Call & Global Launcher (`/`, `HomePage.jsx`, `SOSButton.jsx`, `GlobalSosLauncher.jsx`, `CheckInWatcher.jsx`, `SosLiveKeeper.jsx`, `FakeCallModal.jsx`, `ImmediateDangerCallout.jsx`, `FirstVisitTour.jsx`)**
   - Auth-aware hero (`Design By HSVATA`, `Create Free Account` / `Log In` or `Open Dashboard`), bold high-contrast navigation (`Navbar` with `ThemeToggle`), optional 4-step **First-Visit Tour (`?tour=1`)**, *"A safer route, in 4 steps"* walkthrough (`FlowBands.jsx`), ambient lavender/midnight backdrop, and persistent **Light / Dark Night Mode**.
   - **High-Visibility Immediate Danger Callout:** Dedicated red callout always available to both guests and signed-in members highlighting regional emergency numbers (`112 (Emergency) / 110 (Police)` etc.) with direct `tel:` quick-dial buttons.
   - **Registered-Only Emergency SOS (`Option 2 Soft Gate`), Check-In Timer & Persistent `SosLiveKeeper`:** Signed-in members unlock GPS capture, ephemeral 30-minute Live Track Link (`/track/:sessionId`, extendable up to 2 hours via `POST /api/live-share/:sessionId/extend` while `SosLiveKeeper` continues streaming GPS across pages), a **Safety Check-In Timer** (`CheckInWatcher.jsx` + `checkInStore.js`) that fires a 1-minute notification and auto-opens SOS if missed, one-tap **`tel:` Call** buttons for trusted contacts, **Single vs. All Contacts** alerting, quick preset situation messages (*Walking Home*, *Check-In*, *Urgent Help*), 9-language Voice-to-Text dictation, and **Share Now**, **WhatsApp**, **SMS**, **Email**, or **Copy Alert** dispatch. Unauthenticated guests see a clear `Log In / Create Free Account` prompt alongside immediate emergency numbers.
   - **Discreet Fake Call & Global Quick SOS:** One-tap **Fake Call** overlay (`FakeCallModal.jsx` with caller presets, 5s delay, Web Audio ringtone + mute, live timer) and a floating **SOS** button (`GlobalSosLauncher.jsx`) with live sharing indicator accessible across every module (guarded for members and hidden on `/focus-notes`).
2. **Location, Walking Routes, Women-Only Stays & GPS Resilience (`/location`, `LocationSharingPage.jsx`, `NearbyHelpExplorer.jsx`)**
   - Public interactive Leaflet map displaying continuous `watchPosition` movement, short street+city reverse-geocoded labels (`GET /api/reverse-geocode`), automatic IP city fallback (`GET /api/approx-location` + auto-opened search bar + `"Open in New Tab"` button when preview iframes block GPS), nearby **Police Stations**, **Hospitals**, **Pharmacies**, **Women's Support Centres**, and **Women-Only Stays** (`women_accommodation`, filtered safely via Overpass/Nominatim rules without mixing generic hotels), OSRM walking route polylines (`GET /api/route`), a quick **Google Maps search fallback**, offline-ready **Saved Safe Places** bookmarks, and 30-minute **Share Live Location** controls.
3. **Public Live Location Tracker (`/track/:sessionId`, `TrackLocationPage.jsx`)**
   - Real-time SSE (`EventSource`) viewer enabling trusted contacts with the share link to follow live GPS coordinates until stopped or expired (preserving the same link across `/extend` updates).
4. **Women's Symptom Tracker & Analytics (`/health/pcos-tracker`, `PcosTrackerPage.jsx`, `PcosCharts.jsx`)**
   - Authenticated PostgreSQL-backed symptom tracker supporting four separate focus modes (**`Cycle`**, **`PCOS`**, **`Perimenopause`**, **`Postpartum`**) and **Menstrual Flow** (`None`, `Spotting`, `Light`, `Medium`, `Heavy`), mode & date-range filters, **6 summary KPIs** (`Logged Entries`, `Avg Pain`, `Avg Fatigue`, `Avg Sleep`, `Latest Cycle Day`, `Latest Flow`), numeric ratings preserving explicit `0` vs. `null`, **inline entry editing (`PATCH`/`PUT`)**, **Load Sample Data**, **Copy Visit Summary**, **formula-safe CSV Export**, **One-Click Printable / PDF Doctor Report**, and 4 localized interactive SVG charts.
5. **Member Dashboard, Checklists Sidebar & Saved Items (`/dashboard`, `DashboardPage.jsx`, `DashboardLayout.jsx`, `ChecklistSidebar.jsx`, `ChecklistCard.jsx`)**
   - Protected workspace showing live **SOS status**, **Safety Check-In Timer**, **Trusted Contacts** summary, **Saved Places**, **Learn** badges + progress, 14-day **Symptom Tracker** pain chart, **Saved Guides**, **Starred Chats**, and a grouped **Saved Checklists** sidebar (`Safety`, `Health`, `AI assistant`) with inline edit, `.txt` download, and safe HTML print export via `checklistExport.js`.
6. **Trusted Contacts Network (`/contacts`, `EmergencyContactsPage.jsx`)**
   - User-scoped Firestore CRUD (`Add`, `Edit`, `Delete`, `Set Primary`) using atomic `writeBatch` operations, one-tap **`tel:` Call** buttons directly on contact cards, and offline cache fallback with read-only notice when disconnected.
7. **Persistent AI Safety Assistant & Floating `"Ask AI"` ChatWidget (`/assistant`, `AiAssistantPage.jsx`, `ChatWidget.jsx`, `AssistantChatPanel.jsx`, `ChatContext.jsx`)**
   - Shared single conversation across the full `/assistant` workspace and a floating **`"Ask AI"`** orb launcher (`ChatWidget.jsx`, auto-hidden on `/assistant`, `/focus-notes`, and `/track/:sessionId`, and automatically wiped when **Quick Exit** routes to `/focus-notes`).
   - Features `POST /api/ai/chat/stream` SSE streaming (`gemini-3.5-flash-lite` → `gemini-4-hydrogen`), whitelisted regional helpline instructions (`buildRegionInstruction`), interactive `- [ ]` tick-off checklists (`ChatMarkdown.jsx`), `<<FOLLOWUPS>>` suggested next questions (`splitFollowUps`), multilingual urgent danger detection (`detectUrgentMessage`) surfacing inline `Call` + **`Open SOS`** buttons, **Star Chat** cloud/local saving, 9-language Voice-to-Text dictation, copy reply, and `.txt` transcript export.
8. **Safety Resources (`/resources`, `SafetyResourcesPage.jsx`)** — 10 guides in interactive `RevealCard` / `InfoDialog` modals, keyword search, category filters, `localStorage` bookmarks, checklists, and 5 regional helpline presets.
9. **Education & Interactive Quizzes (`/education` & `/education/:moduleId`, `EducationPage.jsx`, `EducationLessonPage.jsx`)** — 8 self-paced interactive multi-step lessons with SVG progress ring, 4 topic filters (`everyday`, `online`, `support`, `rights`), `RevealCard` progression, browser step persistence (`hershield_edu_steps`), and a translated *"What would you do?"* interactive quiz (`educationQuizzes.js`) required to unlock each lesson badge (`hershield_edu_completed`).
10. **Women's Health Hub (`/health`, `WomensHealthPage.jsx`)** — 8 wellness guides with `RevealCard` / `InfoDialog` interactions, medical disclaimers, and copyable doctor-visit questions linking straight to the Women's Symptom Tracker.
11. **Quick Exit Decoy Screen (`/focus-notes`, `FocusNotesPage.jsx`)** — Navbar button or **`Esc` twice within 650 ms** replaces browser history with a neutral `"Daily Study & Transit Notes"` screen and wipes active `ChatContext` conversation memory.
12. **Registration, Login, Forgot Password & 404 Fallback (`/register`, `/login`, `*`)** — Firebase Auth flows and `ErrorBoundary`-wrapped fallback.

---

## 4. Database Design, ER Schema & API Reference

### 4.1 Cloud Firestore (NoSQL Document DB — `hershield-ai-80fbc`)
- `users/{userId}` (`name`, `email`, `createdAt`, `lastCheckIn`, legacy `safetyStatus`) mapped 1:1 to Firebase Auth UID.
- `users/{userId}/contacts/{contactId}` (`name`, `relationship`, `phoneNote`, `email`, `isPrimary`, `createdAt`) enforced by owner-only Firestore Security Rules and atomic `writeBatch` updates.
- `users/{userId}/checklists/{checklistId}` & `users/{userId}/starredChats/{chatId}` synced via `createUserListStore()` with `sanitizeFirestoreValue()` nested cleanup, `pendingUploads` retry on login, explicit sync status feedback, and immediate `localStorage` offline mirrors.
- Demonstration seed baseline: 100 fictional accounts/profiles and 200 trusted contacts.

### 4.2 Polyglot Entity-Relationship Diagram
Combines **Cloud Firestore** (`users/{uid}` profiles, `contacts`, `checklists`, `starredChats`), **Cloud SQL PostgreSQL** (`europe-west2`, 3NF relational schema defined in `src/db/schema.ts` & `src/db/drizzle.config.ts` via Drizzle ORM), **Ephemeral Server RAM** (`lib/liveLocationStore.js`), and **Browser `localStorage` Offline Cache** ([`HerShield_AI_Phase2_Polyglot_ERD.svg`](phase%202%20diagrams/HerShield_AI_Phase2_Polyglot_ERD.svg)):

![HerShield AI Polyglot Entity-Relationship Diagram](phase%202%20diagrams/HerShield_AI_Phase2_Polyglot_ERD.svg)

```mermaid
erDiagram
    FIREBASE_AUTH ||--|| USER_PROFILE : "uid (Cloud Firestore)"
    USER_PROFILE ||--o{ TRUSTED_CONTACT : "1:N subcollection"
    USER_PROFILE ||--o{ SAVED_CHECKLIST : "1:N subcollection (hybrid)"
    USER_PROFILE ||--o{ STARRED_CHAT : "1:N subcollection (hybrid)"
    FIREBASE_AUTH ||--|| PG_USER : "uid sync (PostgreSQL)"
    PG_USER ||--o{ PCOS_LOG : "1:N (ON DELETE CASCADE)"

    USER_PROFILE {
        string uid PK "Firebase Auth UID"
        string name
        string email
        string safetyStatus "Optional / legacy (Dashboard UI removed)"
        timestamp createdAt
        timestamp lastCheckIn
    }

    TRUSTED_CONTACT {
        string contactId PK
        string userId FK "users/{uid}/contacts"
        string name
        string relationship
        string phoneNote
        string email
        boolean isPrimary "Atomic writeBatch"
        timestamp createdAt
    }

    SAVED_CHECKLIST {
        string checklistId PK "users/{uid}/checklists"
        string title
        json items "text, done, section"
        number createdAt
        number updatedAt "Firestore + localStorage mirror"
    }

    STARRED_CHAT {
        string chatId PK "users/{uid}/starredChats"
        string title
        json messages "role, text, followUps, checks"
        number createdAt
        number updatedAt "Firestore + localStorage mirror"
    }

    PG_USER {
        serial id PK
        text uid UK "Indexed Firebase UID"
        text email
        timestamp created_at
    }

    PCOS_LOG {
        serial id PK
        integer user_id FK "REFERENCES users(id) ON DELETE CASCADE"
        date log_date "YYYY-MM-DD"
        integer cycle_day "CHECK 1..180, nullable"
        integer pain_level "CHECK 0..10, nullable"
        integer fatigue_level "CHECK 0..10, nullable"
        integer acne_severity "CHECK 0..5, nullable"
        real sleep_hours "CHECK 0..24, nullable"
        text mood "nullable"
        text menstrual_flow "CHECK None|Spotting|Light|Medium|Heavy, nullable"
        text focus_mode "CHECK Cycle|PCOS|Perimenopause|Postpartum, nullable"
        timestamp created_at
    }

    LIVE_LOCATION_ROOM {
        string sessionId PK "Ephemeral RAM only"
        string hostToken "Timing-safe write auth"
        number lat
        number lng
        string label
        boolean active
        number expiresAt "30m TTL, extend <=2h via /extend"
    }

    BROWSER_OFFLINE_CACHE {
        string key PK "localStorage only"
        json cachedContacts "Offline SOS & Contacts fallback"
        json savedPlaces "Offline Saved Safe Places"
        json checklists "Guest local + UID offline mirror"
        json starredChats "Guest local + UID offline mirror"
        json checkInTimer "Active safety check-in timer"
        json sosLiveTab "Active SOS room persistence"
        json eduProgress "hershield_edu_completed & steps"
        string theme "light | dark"
        string language "9 languages (RTL)"
        string focusMode "Symptom tracker mode pref"
    }
```

### 4.3 Backend REST & SSE Endpoints (`server.js`)

| Method & Route | Auth | Purpose |
|---|---|---|
| `GET /api/health` | Public | Server readiness & uptime health check |
| `GET /api/nearby-places` | Public (Rate-limited) | Overpass + Nominatim lookup for Police, Hospitals, Pharmacies, Support & Women-Only Stays |
| `GET /api/geocode` | Public (Rate-limited) | Nominatim city/postcode fallback geocoding (10-min TTL cache) |
| `GET /api/reverse-geocode` | Public (Rate-limited) | Resolves coordinates to a concise street + city badge (`formatShortAddress()`) |
| `GET /api/approx-location` | Public (Rate-limited) | Server-side IP geolocation fallback (`ipwho.is` → `get.geojs.io`, 10-min cache) |
| `GET /api/route` | Public (Rate-limited) | OSRM foot walking route polyline + geodesic fallback (5-min TTL cache) |
| `POST /api/live-share` | Public (Rate-limited) | Create ephemeral 30-min live tracking room + `hostToken` |
| `GET /api/live-share/:sessionId` | Public | Initial snapshot of active live tracking room |
| `GET /api/live-share/:sessionId/stream` | Public (SSE) | Real-time GPS coordinate stream to trusted contacts |
| `POST /api/live-share/:sessionId/update` | `X-Host-Token` | Push updated GPS coordinates into ephemeral room |
| `POST /api/live-share/:sessionId/extend` | `X-Host-Token` | Extend active room TTL up to 2 hours ahead on the same tracking link |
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
  - [`HerShield_AI_Phase2_Architecture.svg`](phase%202%20diagrams/HerShield_AI_Phase2_Architecture.svg) & [`HerShield_AI_Phase2_System_Architecture.drawio`](phase%202%20diagrams/HerShield_AI_Phase2_System_Architecture.drawio) *(updated 17 Dec)*
  - [`HerShield_AI_Phase2_Polyglot_ERD.svg`](phase%202%20diagrams/HerShield_AI_Phase2_Polyglot_ERD.svg) *(updated 17 Dec vector ERD incl. `checklists`, `starredChats`, `menstrual_flow`, `focus_mode`, `CheckInTimer`, `SosLiveKeeper` & `/extend`)*
  - [`HerShield_AI_Phase2_Diagrams.md`](phase%202%20diagrams/HerShield_AI_Phase2_Diagrams.md) *(updated 17 Dec GitHub Mermaid ERD, C4 Component, Use Case & Runtime Sequence suite)*
  - High-resolution PNG exports *(regenerated 17 Dec)*: [`System Architecture`](phase%202%20diagrams/HerShield_AI_Phase2_System_Architecture.png), [`Polyglot ERD`](phase%202%20diagrams/HerShield_AI_Phase2_Polyglot_ERD.png), [`Use Case`](phase%202%20diagrams/HerShield_AI_Phase2_Use_Case_Diagram.png), [`UML Sequence`](phase%202%20diagrams/HerShield_AI_Phase2_UML_Sequence_Diagram.png), [`Data Flow`](phase%202%20diagrams/HerShield_AI_Phase2_Data_Flow_Diagram.png), [`C4 Component`](phase%202%20diagrams/HerShield_AI_Phase2_C4_Component_Diagram.png)

---

## 6. Testing, Linting & CI Pipeline

```bash
npm test && npm run lint && npm run build
```

All **49 automated unit, i18n, CSV, OSM, reverse-geocode, live-extend, check-in timer, voice, phone URI, AI checklist/follow-up, education quiz, regional support, & security tests** in `tests/app.test.js` pass alongside ESLint (`eslint server.js lib frontend/src`) and Vite PWA production compilation:

| # | Test Case (`tests/app.test.js`) | Verification Scope | Result |
|---|---|---|---|
| 1–3 | Safety Resources (`10`), Education (`8`) & Women's Health (`8`) + 7 Regional Helplines | Data completeness, self-defence & women's rights modules, emergency refs | **PASS** |
| 4–5 | `ROLE_INSTRUCTIONS`, Unified Instruction & `sanitizeHistory()` | Safety boundaries, multi-language system prompts, multi-turn filtering | **PASS** |
| 6–7 | Security & Repository Hygiene Guards | Zero `GEMINI_API_KEY`, `innerHTML`, or XSS sinks in client code; `.env` excluded | **PASS** |
| 8 | Fictional Seed Dataset Builder | 100 unique demo users & 200 schema-valid contacts | **PASS** |
| 9–13 | Rate Limiter, Coordinate Parser, Haversine Sort, Nearby Cache & Regional Presets | Sliding window limits, closest-first sorting, 3-min cache eviction, 7 regions (incl. India & EU) | **PASS** |
| 14 | `validatePcosLogInput` | Distinguishes explicit `0` from skipped `null`; validates `menstrualFlow` & 4 `focusMode` values (`Cycle`, `PCOS`, `Perimenopause`, `Postpartum`) + legacy normalization | **PASS** |
| 15 | `computePcosAnalytics` | Null-gap preservation in trend series, flow tracking & explicit-`0` severity banding | **PASS** |
| 16 | `createRouteCache` & `fetchWalkingRoute` | Walking route caching and graceful geodesic fallback | **PASS** |
| 17 | `createLiveLocationStore` | Ephemeral room creation, timing-safe `hostToken` verification, SSE events & TTL expiry | **PASS** |
| 18 | `createGeocodeCache` & `geocodePlaceQuery` | City/postcode geocoding query validation, Nominatim parsing & TTL caching | **PASS** |
| 19–21 | Multi-Language i18n, RTL, Voice-to-Text & Complete Nested Keys | 9 languages (`en`, `de`, `fr`, `es`, `ar`, `ur`, `hi`, `zh`, `pa`), BCP-47 speech locales, SOS/offline/theme parity | **PASS** |
| 22 | Women-Only Accommodation Classification | OSM Overpass & Nominatim filtering (`women_accommodation`) without mixing regular hotels | **PASS** |
| 23 | `formatPcosLogsCsv` Export Guard | CSV headers, preserves numeric `0`, escapes quotes/commas & neutralizes formula injection prefixes | **PASS** |
| 24 | `phoneUtils` Dialer & Multi-Recipient Builders | Validates `extractDialablePhone`, `buildSmsHref`, and multi-recipient `mailto:` URI formatting | **PASS** |
| 25–28 | Region Emergency Whitelisting, `splitFollowUps`, Urgency & History | Guards against prompt injection, parses `<<FOLLOWUPS>>` mid-stream, detects urgent danger across 9 languages | **PASS** |
| 29–34 | ChatWidget Visibility, Tick-Off Checklists, Starred Chats & Safe Exports | Enforces hidden widget paths, extracts `- [ ]` checklists & titles, trims & sanitizes starred chats (`sanitizeFirestoreValue`), exports TXT & XSS-safe HTML | **PASS** |
| 35–37 | Interactive Education Quizzes, Lesson Steps & 9-Lang Quiz Keys | Validates 8 translated `"What would you do?"` quizzes, step/progress math, 4 topics & i18n keys across all 9 languages | **PASS** |
| 38–46 | Timezone Region Detection, Regional Support Boxes, 9-Lang Guide/Health Extras & Tracker Dates | Validates timezone→region lookup, 7-region support/lesson help lines, all `why`/`when to see a doctor`/`source` copy across 9 languages, and local calendar date helpers | **PASS** |
| 47–49 | Reverse-Geocode Short Address, Live Share `/extend` (`≤2h`) & Check-In Timer | Validates `formatShortAddress()`, extending active `/track/:id` links without changing URL (`<= 2h`), and `checkInStore` start/extend/clear | **PASS** |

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
npm test               # Run automated test suite (49/49 passing)
npm run lint           # Run ESLint across server, lib & frontend
npm run dev            # Start Express + Vite on http://localhost:3000
npm run build          # Production build with offline PWA support
npm start              # Run in production mode
```

---

## 9. Mobile & App Store Roadmap (PWA → Capacitor)

HerShield AI adopts a **two-stage mobile delivery strategy** designed for safety-critical reliability and discreet accessibility:

- **Stage 1 — Installable Progressive Web App (Current):** Built with `vite-plugin-pwa` (Workbox precaching, standalone Web App Manifest with purple `#6D28D9` theme and custom HerShield-AI icon suite, and an in-app **Install App** prompt) plus `localStorage` offline fallbacks for trusted contacts, Saved Safe Places, AI checklists, starred chats, and education progress. Users can install directly on Android (Chrome/Edge) and iOS (Safari *Add to Home Screen*) with instant zero-review emergency updates and no public app-store download history.
- **Stage 2 — Native App Store Packaging via Capacitor (Phase 3):** Rather than duplicating the codebase in React Native or Kotlin, future Play Store (`.aab`) and App Store (`.ipa`) builds will wrap `frontend/dist` with **Capacitor**, preserving the React UI and Express/Firebase/Cloud SQL backend while progressively adding native plugins (biometric app lock, haptic SOS feedback, native Share Sheet, and push check-in reminders).

---

## 10. AI-Powered App Development & Academic Transparency

HerShield AI applies **AI-powered web and mobile app development** across two distinct dimensions while keeping all architecture, security, and verification decisions under human engineering control:

- **Enterprise Downstream Application Architecture:** Following the enterprise pattern of creating governed **downstream applications**, HerShield AI's **React Web SPA**, **installable Mobile PWA**, future **Capacitor Android/iOS builds**, and clinical **CSV/PDF doctor exports** sit downstream of validated upstream data stores (Cloud SQL PostgreSQL 3NF, Cloud Firestore, ephemeral RAM rooms, and OpenStreetMap/OSRM) mediated by the Express 5 API layer (`server.js`).
- **AI Inside the Product:** Server-side `@google/genai` endpoints (`/api/ai/chat`, `/api/ai/chat/stream`) deliver a persistent multilingual SSE Safety & Wellness Assistant (`ChatWidget` + `/assistant`, `gemini-3.5-flash-lite` primary → `gemini-4-hydrogen` `ThinkingLevel.LOW` fallback) with whitelisted regional helpline instructions, structured `- [ ]` tick-off checklists, `<<FOLLOWUPS>>` chips, urgent SOS detection, and strict non-diagnostic boundaries.
- **AI-Assisted Engineering Workflow:** Iterative prompt-driven development across **Google AI Studio** and **Claude Code** was used by Team HSVATA to build, debug, refactor, and benchmark the platform, with every change verified against PostgreSQL 3NF `CHECK` constraints, Firebase UID isolation, ESLint (`npm run lint`), and `49/49` automated tests (`npm test`). Full prompt records, architecture decision records, development chronology, and studio/latency evaluations are documented in [`Specifications.md`](Specifications.md), [`Architecture Decision Records (ADR).md`](Architecture%20Decision%20Records%20%28ADR%29.md), [`Development_Logs.md`](Development_Logs.md), [`AI_Evaluation.md`](AI_Evaluation.md), and [`AI_Studio_Comparison.md`](AI_Studio_Comparison.md).

> **Disclaimer:** Educational, self-defence, AI assistant, and Women's Health content (including the Women's Symptom Tracker) is informational only and does not replace professional medical, legal, or emergency services. Emergency SOS opens device dialer links (`tel:`) or prepares location-aware alerts for manual dispatch via Share, WhatsApp, SMS, or Email and does not place automatic or silent calls.
