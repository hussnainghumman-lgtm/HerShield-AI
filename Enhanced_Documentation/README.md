# HerShield AI — Women's Safety, Health & Empowerment Platform

[![Tests](https://img.shields.io/badge/tests-37%2F37%20passing-16a34a)](#6-testing-linting--ci-pipeline)
[![Lint](https://img.shields.io/badge/eslint-clean-0284c7)](#6-testing-linting--ci-pipeline)
[![Stack](https://img.shields.io/badge/stack-React%2018%20%7C%20Express%205%20%7C%20PostgreSQL%20%7C%20Firestore-6d28d9)](#2-tech-stack--reasoning)
[![Languages](https://img.shields.io/badge/i18n-8%20Languages%20%2B%20RTL-e11d48)](#3-components-modules--features)

> **GitHub Artefacts & Project Progress Report (Phase 1 + Phase 2 Final)**  
> **Repository:** [hussnainghumman-lgtm/HerShield-AI](https://github.com/hussnainghumman-lgtm/HerShield-AI)  
> **Live Published App:** [https://hershieldai-315726698357.europe-west2.run.app/](https://hershieldai-315726698357.europe-west2.run.app/)  
> **Updated:** 16 December 2026

### Quick Navigation
[1. Introduction](#1-introduction) · [2. Tech Stack & Reasoning](#2-tech-stack--reasoning) · [3. Features & Routes](#3-components-modules--features) · [4. Polyglot Database & API](#4-database-design-er-schema--api-reference) · [5. Diagrams](#5-diagrams-phase-1-baseline--phase-2-suite) · [6. Testing & QA](#6-testing-linting--ci-pipeline) · [7. Security & Privacy](#7-security--privacy-architecture) · [8. Local Setup](#8-running-locally) · [9. Mobile Roadmap](#9-mobile--app-store-roadmap-pwa--capacitor) · [10. AI-Powered Development](#10-ai-powered-app-development--academic-transparency)

**Technical Docs:** [`Specifications.md`](../Specifications.md) · [`AI_Evaluation.md`](AI_Evaluation.md) · [`Development_Logs.md`](../Development_Logs.md) · [`Database_Design.md`](Database_Design.md) · [`Data_Pipeline.md`](Data_Pipeline.md) · [`Progress Report`](../HerShield_AI_Project_Progress_Report_Updated.md)


**Enhanced academic documentation:** [Data Dictionary](DATA_DICTIONARY.md) · [Database Normalization](DATABASE_NORMALIZATION.md) · [Academic and technical guide](#11-academic-and-technical-documentation)

---

## 1. Introduction

**HerShield AI** is a privacy-first digital safety, health literacy, and personal support web platform built for an MSc *Fundamentals of Database Technologies* project. Women frequently have to switch across disconnected tools when planning safe commutes, alerting trusted contacts in an urgent moment, locating nearby public support services or women-only stays, tracking hormonal symptoms across life stages, and preparing questions for medical visits.

HerShield AI brings these workflows together in one calm workspace powered by a **four-layer polyglot persistence architecture**:
- **Firebase Authentication & Google Cloud Firestore (NoSQL)** for user accounts, owner-isolated trusted emergency contacts (`users/{uid}/contacts`), and hybrid cloud-synced **Saved Checklists** (`users/{uid}/checklists`) & **Starred AI Chats** (`users/{uid}/starredChats`), each backed by automatic `localStorage` caching for offline access.
- **Google Cloud SQL — PostgreSQL (3NF Relational + Drizzle ORM)** for structured **Women's Symptom Tracking** (`Cycle & PCOS`, `Perimenopause`, and `Postpartum` modes with `menstrual_flow`, 6 summary KPIs, inline editing, formula-safe CSV export, and printable doctor reports).
- **Ephemeral In-Memory Live Share Rooms (SSE)** + **Leaflet / OpenStreetMap / OSRM** for live GPS tracking, nearby emergency help, **Women-Only Stays** discovery (with Google Maps fallback and offline **Saved Safe Places**), walking routes, and 30-minute shareable tracking links.
- **Registered-Only SOS 2.0, Persistent `"Ask AI"` Floating ChatWidget & Interactive Education Quizzes:** Member-gated Emergency SOS (`SOS 2.0` with **Global Quick SOS**, one-tap `tel:` contact dialing, Single vs. All Contacts dispatch, quick preset alerts, **Fake Call**, and Voice-to-Text while unauthenticated guests keep immediate `112`/`911`/`999` quick-dial access behind a Log In / Register soft gate), a persistent floating **`"Ask AI"` `ChatWidget`** sharing `ChatContext` across pages (with tick-off `- [ ]` checklists, `<<FOLLOWUPS>>` chips, urgent danger `Open SOS` links, and automatic wipe on **Double-`Esc` Quick Exit**), **Interactive Multi-Step Lessons & Translated Quizzes (`/education/:moduleId`)**, **Light/Dark Night Mode (`ThemeToggle`)**, and **8-Language UI + RTL support** (`en`, `de`, `fr`, `es`, `ar`, `ur`, `hi`, `zh`) — explicitly noting that HerShield AI prepares alerts/dialer intents for user action and does not place automatic emergency calls (`112`, `999`, `911`).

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
| **Internationalization** | Built-in 8-Language i18n & RTL Engine | English, Deutsch, Français, Español, العربية (RTL), اردو (RTL), हिन्दी, 中文 |
| **Offline & Resilience** | Vite PWA (`vite-plugin-pwa`, Workbox), `userListStore`, `localStorage`, `ErrorBoundary` | Custom purple PWA (`#6D28D9`), offline precaching, hybrid Firestore/local checklists & starred chats, cached SOS contacts |
| **Testing, Lint & CI** | Node Test Runner (`37/37`), ESLint v10, GitHub Actions | Automated unit/i18n/CSV/OSM/phone/AI-checklist/quiz/security tests, linting & CI (`.github/workflows/ci.yml`) |

### Reasoning Behind the Technology Choices

- **Polyglot Persistence (Firestore + PostgreSQL + Ephemeral RAM + Browser Offline Cache):** Matches each data domain to the right consistency and privacy model. Hierarchical trusted contacts (`users/{uid}/contacts/{id}`), **Saved Checklists** (`users/{uid}/checklists/{id}`), and **Starred Chats** (`users/{uid}/starredChats/{id}`) fit Firestore's owner-isolated rules cleanly, with `userListStore.js` and `localStorage` keeping lists responsive offline and on guest devices. Clinical symptom logging (`pcos_logs`) requires relational `CHECK` constraints, typed numerics where `0` is strictly distinct from skipped `null`, `ON DELETE CASCADE` integrity, and date-range SQL queries in PostgreSQL via Drizzle ORM. Ephemeral 30-minute live tracking sessions stay strictly in server RAM with timing-safe host tokens and automatic TTL cleanup so GPS trails never touch persistent storage.
- **Node.js 22 + Express 5 Unified Server (`server.js`):** Serves the Vite/React SPA on port `3000`, verifies Firebase ID tokens via `firebase-admin` prior to every PostgreSQL `GET`/`POST`/`PATCH`/`PUT`/`DELETE` request, proxies Overpass/Nominatim/OSRM geospatial requests with caching and rate limiting, and streams Gemini AI responses with whitelisted regional helpline instructions (`lib/aiChatUtils.js`) while isolating `GEMINI_API_KEY` and SQL credentials server-side.
- **Leaflet + OSRM Foot Router + Overpass & Google Maps Fallback:** Powers interactive maps on `/` (expandable below SOS) and `/location` with continuous `watchPosition` movement, manual city/postcode geocoding, offline **Saved Safe Places**, and a direct Google Maps fallback search for Women-Only Stays when OpenStreetMap has no tagged listings nearby.

---

## 3. Components, Modules & Features

### Application Routes (13 Pages + 404 Fallback)

1. **Home Page, Member-Gated SOS 2.0, Call Contact, Fake Call & Global Launcher (`/`, `HomePage.jsx`, `SOSButton.jsx`, `GlobalSosLauncher.jsx`, `FakeCallModal.jsx`, `ImmediateDangerCallout.jsx`)**
   - Auth-aware hero (`Design By HSVATA`, `Create Free Account` / `Log In` or `Open Dashboard`), bold high-contrast navigation (`Navbar` with `ThemeToggle`), ambient lavender/midnight backdrop, and persistent **Light / Dark Night Mode**.
   - **High-Visibility Immediate Danger Callout:** Dedicated red callout always available to both guests and signed-in members highlighting regional emergency numbers (`112 (Emergency) / 110 (Police)` etc.) with direct `tel:` quick-dial buttons.
   - **Registered-Only Emergency SOS 2.0 (`Option 2 Soft Gate`):** Signed-in members unlock GPS capture, ephemeral 30-minute Live Track Link (`/track/:sessionId`), one-tap **`tel:` Call** buttons for trusted contacts, **Single vs. All Contacts** alerting, quick preset situation messages (*Walking Home*, *Check-In*, *Urgent Help*), 8-language Voice-to-Text dictation, and **Share Now**, **WhatsApp**, **SMS**, **Email**, or **Copy Alert** dispatch. Unauthenticated guests see a clear `Log In / Create Free Account` prompt alongside immediate emergency numbers.
   - **Discreet Fake Call & Global Quick SOS:** One-tap **Fake Call** overlay (`FakeCallModal.jsx` with caller presets, 5s delay, Web Audio ringtone + mute, live timer) and a floating **SOS** button (`GlobalSosLauncher.jsx`) accessible across every module (guarded for members and hidden on `/focus-notes`).
2. **Location, Walking Routes, Women-Only Stays & Saved Safe Places (`/location`, `LocationSharingPage.jsx`, `NearbyHelpExplorer.jsx`)**
   - Public interactive Leaflet map displaying continuous `watchPosition` movement, nearby **Police Stations**, **Hospitals**, **Pharmacies**, **Women's Support Centres**, and **Women-Only Stays** (`women_accommodation`, filtered safely via Overpass/Nominatim rules without mixing generic hotels), OSRM walking route polylines (`GET /api/route`), a quick **Google Maps search fallback**, offline-ready **Saved Safe Places** bookmarks, and 30-minute **Share Live Location** controls.
3. **Public Live Location Tracker (`/track/:sessionId`, `TrackLocationPage.jsx`)**
   - Real-time SSE (`EventSource`) viewer enabling trusted contacts with the share link to follow live GPS coordinates until stopped or expired.
4. **Women's Symptom Tracker & Analytics (`/health/pcos-tracker`, `PcosTrackerPage.jsx`, `PcosCharts.jsx`)**
   - Authenticated PostgreSQL-backed symptom tracker supporting three focus modes (**`Cycle & PCOS`**, **`Perimenopause`**, **`Postpartum`**) and **Menstrual Flow** (`None`, `Spotting`, `Light`, `Medium`, `Heavy`), date-range filters, **6 summary KPIs** (`Logged Entries`, `Avg Pain`, `Avg Fatigue`, `Avg Sleep`, `Latest Cycle Day`, `Latest Flow`), numeric ratings preserving explicit `0` vs. `null`, **inline entry editing (`PATCH`/`PUT`)**, **Load Sample Data**, **Copy Visit Summary**, **formula-safe CSV Export**, **One-Click Printable / PDF Doctor Report**, and 4 localized interactive SVG charts.
5. **Member Dashboard & Saved Checklists (`/dashboard`, `DashboardPage.jsx`, `ChecklistCard.jsx`)**
   - Protected workspace showing trusted-contact count, completed education progress, artwork-backed module shortcuts, and editable **Saved Checklists** created from the AI Assistant (with inline add/reorder/rename/reset items, `.txt` download, and safe HTML print export via `checklistExport.js`). *(Legacy Personal Check-In Status card removed for cleaner emergency-first focus.)*
6. **Trusted Contacts Network (`/contacts`, `EmergencyContactsPage.jsx`)**
   - User-scoped Firestore CRUD (`Add`, `Edit`, `Delete`, `Set Primary`) using atomic `writeBatch` operations, one-tap **`tel:` Call** buttons directly on contact cards, and offline cache fallback with read-only notice when disconnected.
7. **Persistent AI Safety Assistant & Floating `"Ask AI"` ChatWidget (`/assistant`, `AiAssistantPage.jsx`, `ChatWidget.jsx`, `AssistantChatPanel.jsx`, `ChatContext.jsx`)**
   - Shared single conversation across the full `/assistant` workspace and a floating **`"Ask AI"`** orb launcher (`ChatWidget.jsx`, auto-hidden on `/assistant`, `/focus-notes`, and `/track/:sessionId`, and automatically wiped when **Quick Exit** routes to `/focus-notes`).
   - Features `POST /api/ai/chat/stream` SSE streaming (`gemini-3.5-flash-lite` → `gemini-4-hydrogen`), whitelisted regional helpline instructions (`buildRegionInstruction`), interactive `- [ ]` tick-off checklists (`ChatMarkdown.jsx`), `<<FOLLOWUPS>>` suggested next questions (`splitFollowUps`), multilingual urgent danger detection (`detectUrgentMessage`) surfacing inline `Call` + **`Open SOS`** buttons, **Star Chat** cloud/local saving, 8-language Voice-to-Text dictation, copy reply, and `.txt` transcript export.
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
- `users/{userId}/checklists/{checklistId}` & `users/{userId}/starredChats/{chatId}` synced via `createUserListStore()` with immediate `localStorage` offline mirrors.
- Demonstration seed baseline: 100 fictional accounts/profiles and 200 trusted contacts.

### 4.2 Polyglot Entity-Relationship Diagram
Combines **Cloud Firestore** (`users/{uid}` profiles, `contacts`, `checklists`, `starredChats`), **Cloud SQL PostgreSQL** (`europe-west2`, 3NF relational schema defined in `src/db/schema.ts` & `src/db/drizzle.config.ts` via Drizzle ORM), **Ephemeral Server RAM** (`lib/liveLocationStore.js`), and **Browser `localStorage` Offline Cache** ([`HerShield_AI_Phase2_Polyglot_ERD.svg`](../phase%202%20diagrams/HerShield_AI_Phase2_Polyglot_ERD.svg)):

![HerShield AI Polyglot Entity-Relationship Diagram](../phase%202%20diagrams/HerShield_AI_Phase2_Polyglot_ERD.svg)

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
        text focus_mode "CHECK Cycle & PCOS|Perimenopause|Postpartum, nullable"
        timestamp created_at
    }

    LIVE_LOCATION_ROOM {
        string sessionId PK "Ephemeral RAM only"
        string hostToken "Timing-safe write auth"
        number lat
        number lng
        string label
        boolean active
        number expiresAt "5-60m Auto TTL purge"
    }

    BROWSER_OFFLINE_CACHE {
        string key PK "localStorage only"
        json cachedContacts "Offline SOS & Contacts fallback"
        json savedPlaces "Offline Saved Safe Places"
        json checklists "Guest local + UID offline mirror"
        json starredChats "Guest local + UID offline mirror"
        json eduProgress "hershield_edu_completed & steps"
        string theme "light | dark"
        string language "8 languages (RTL)"
        string focusMode "Symptom tracker mode pref"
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

- **Phase 1 Baseline Diagrams** remain preserved in [`phase 1 diagrams/`](../phase%201%20diagrams):
  - System Architecture ([PNG](../phase%201%20diagrams/HerShield_AI_System_Architecture_Updated.png) / [Draw.io](../phase%201%20diagrams/HerShield_AI_System_Architecture_Updated.drawio))
  - [Data Flow Diagram](../phase%201%20diagrams/HerShield_AI_Data_Flow_Diagram.png) · [C4 Component Diagram](../phase%201%20diagrams/HerShield_AI_C4_Component_Diagram.png) · [UML Use Case Diagram](../phase%201%20diagrams/HerShield_AI_Use_Case_Diagram.png) · [UML Sequence Diagram](../phase%201%20diagrams/HerShield_AI_UML_Sequence_Diagram.png)

- **Phase 2 Polyglot & Real-Time Diagrams** live in [`phase 2 diagrams/`](../phase%202%20diagrams):
  - [`HerShield_AI_Phase2_Architecture.svg`](../phase%202%20diagrams/HerShield_AI_Phase2_Architecture.svg) & [`HerShield_AI_Phase2_System_Architecture.drawio`](../phase%202%20diagrams/HerShield_AI_Phase2_System_Architecture.drawio) *(updated 16 Dec)*
  - [`HerShield_AI_Phase2_Polyglot_ERD.svg`](../phase%202%20diagrams/HerShield_AI_Phase2_Polyglot_ERD.svg) *(updated 16 Dec vector ERD incl. `checklists`, `starredChats`, `menstrual_flow`, `focus_mode` & Offline Cache)*
  - [`HerShield_AI_Phase2_Diagrams.md`](../phase%202%20diagrams/HerShield_AI_Phase2_Diagrams.md) *(updated 16 Dec GitHub Mermaid ERD, C4 Component, Use Case & Runtime Sequence suite)*
  - High-resolution PNG exports *(regenerated 16 Dec)*: [`System Architecture`](../phase%202%20diagrams/HerShield_AI_Phase2_System_Architecture.png), [`Use Case`](../phase%202%20diagrams/HerShield_AI_Phase2_Use_Case_Diagram.png), [`UML Sequence`](../phase%202%20diagrams/HerShield_AI_Phase2_UML_Sequence_Diagram.png), [`Data Flow`](../phase%202%20diagrams/HerShield_AI_Phase2_Data_Flow_Diagram.png), [`C4 Component`](../phase%202%20diagrams/HerShield_AI_Phase2_C4_Component_Diagram.png)

---

## 6. Testing, Linting & CI Pipeline

```bash
npm test && npm run lint && npm run build
```

All **37 automated unit, i18n, CSV, OSM, voice, phone URI, AI checklist/follow-up, education quiz, & security tests** in `tests/app.test.js` pass alongside ESLint (`eslint server.js lib frontend/src`) and Vite PWA production compilation:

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
| 19–21 | Multi-Language i18n, RTL, Voice-to-Text & Complete Nested Keys | 8 languages (`en`, `de`, `fr`, `es`, `ar`, `ur`, `hi`, `zh`), BCP-47 speech locales, SOS/offline/theme parity | **PASS** |
| 22 | Women-Only Accommodation Classification | OSM Overpass & Nominatim filtering (`women_accommodation`) without mixing regular hotels | **PASS** |
| 23 | `formatPcosLogsCsv` Export Guard | CSV headers, preserves numeric `0`, escapes quotes/commas & neutralizes formula injection prefixes | **PASS** |
| 24 | `phoneUtils` Dialer & Multi-Recipient Builders | Validates `extractDialablePhone`, `buildSmsHref`, and multi-recipient `mailto:` URI formatting | **PASS** |
| 25–28 | Region Emergency Whitelisting, `splitFollowUps`, Urgency & History | Guards against prompt injection, parses `<<FOLLOWUPS>>` mid-stream, detects urgent danger across 8 languages | **PASS** |
| 29–34 | ChatWidget Visibility, Tick-Off Checklists, Starred Chats & Safe Exports | Enforces hidden widget paths, extracts `- [ ]` checklists & titles, trims starred chats, exports TXT & XSS-safe HTML | **PASS** |
| 35–37 | Interactive Education Quizzes, Lesson Steps & 8-Lang Quiz Keys | Validates 8 translated `"What would you do?"` quizzes, step/progress math, 4 topics & i18n keys across all 8 languages | **PASS** |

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
npm test               # Run automated test suite (37/37 passing)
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
- **AI-Assisted Engineering Workflow:** Iterative prompt-driven development was used to build, debug, refactor, and benchmark the platform, with every change verified against PostgreSQL 3NF `CHECK` constraints, Firebase UID isolation, ESLint (`npm run lint`), and `37/37` automated tests (`npm test`). Full prompt records, development chronology, and latency/quality evaluations are documented in [`Specifications.md`](../Specifications.md), [`Development_Logs.md`](../Development_Logs.md), and [`AI_Evaluation.md`](AI_Evaluation.md).

> **Disclaimer:** Educational, self-defence, AI assistant, and Women's Health content (including the Women's Symptom Tracker) is informational only and does not replace professional medical, legal, or emergency services. Emergency SOS opens device dialer links (`tel:`) or prepares location-aware alerts for manual dispatch via Share, WhatsApp, SMS, or Email and does not place automatic or silent calls.

---

## 11. Academic and Technical Documentation

**Project:** HerShield AI  
**Module:** IT505 – Fundamentals of Database Technologies  
**Document:** README  
**Version:** 1.2  
**Documentation update:** 16 December 2026

### 11.1 Documentation guide

| Document | Academic and technical coverage |
|---|---|
| [Data Dictionary](DATA_DICTIONARY.md) | Field definitions, data types, constraints, storage structures, sensitivity and validation. |
| [Database Normalization](DATABASE_NORMALIZATION.md) | Functional dependencies, candidate keys, UNF to 3NF, anomalies and controlled duplication. |
| [AI Evaluation](AI_Evaluation.md) | Individual evaluation of 41 numbered development entries, corrective prompting, verification evidence and token optimization. |
| [Data Pipeline](Data_Pipeline.md) | Input/output inventory, ETL-style ingestion, synthetic batch loading, streaming and proposed monitoring. |
| [Database Design](Database_Design.md) | ERD, cardinality, referential integrity, CRUD, indexing, storage trade-offs and SQL examples. |
| [Specifications](../Specifications.md) | Development requirements and chronological prompt history. |
| [Development Logs](../Development_Logs.md) | Development activities and reported verification results. |
| [Project Progress Report](../HerShield_AI_Project_Progress_Report_Updated.md) | Project progress and phase deliverables. |

### 11.2 Database architecture and relationships

HerShield uses polyglot persistence to match each type of data to an appropriate storage mechanism.

| Storage | Data | Design rationale |
|---|---|---|
| PostgreSQL / Drizzle ORM | `users`, `pcos_logs` | Structured records, relational integrity and date-range queries. |
| Firestore | User profiles, trusted contacts, checklists and starred chats | Hierarchical documents associated with Firebase identities. |
| Server RAM | Live location rooms | Temporary session state and SSE delivery. |
| Browser localStorage | Cached contacts, saved places, checklists, starred chats, education progress and preferences | Local availability and convenience; not a substitute for protected server storage. |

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
| AI assistant | User message, selected role and conversation history | History sanitization, model request and streamed response | Safety and wellness guidance, optional saved checklists and starred chats |
| Education | Static lessons and quiz selection | Validate choice, calculate progress | Browser-local steps and completion badges |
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

The primary academic evaluation concerns how AI responds to development prompts, rather than only how the in-app assistant responds to users. The expanded [AI Evaluation](AI_Evaluation.md) assesses all 41 numbered development entries against specifications, logs and implementation evidence. Entry 40 describes teammate integration rather than a verbatim AI prompt.

Evaluation considers objectives, instruction adherence, generated outputs, strengths, limitations, corrective actions and verification. Entries 1–3 are reconstructed from project artefacts; exact prompt execution durations are not recorded. Reported test and build timings are not treated as AI prompt execution durations.

Token minimization during development can be evaluated through focused prompts, relevant context selection, incremental changes and targeted corrective instructions. Proposed measurements include input/output tokens, corrective prompt frequency, cost per accepted task and quality before and after optimization. These are evaluation methods, not claims of measured savings. Runtime assistant evaluation remains a complementary topic.

### 11.6 Security, quality and academic limitations

- Preserve the distinction between database constraints and application-level validation (for example, mood validation).
- Treat live location links as sensitive and avoid assuming temporary storage guarantees confidentiality in every deployment.
- Avoid including personal health records, live coordinates, authentication tokens or secrets in evaluation examples and monitoring logs.
- Distinguish reported historical test results in Section 6 from proposed tests and monitoring metrics in the expanded documentation.
- HerShield prepares SOS alerts for manual dispatch; it does not automatically contact emergency services. Health and AI guidance is informational, not diagnostic.

**Documentation scope:** This section provides a comprehensive overview of HerShield’s system architecture, database design, normalization, ETL processes, data pipelines, AI-assisted development evaluation and token optimization. It demonstrates the practical application of database technologies and identifies opportunities for future improvements.

### 11.7 Release updates — 16 December 2026

- SOS 2.0 adds contact calling, single/all-contact options, situation presets and simulated calls. The interface gates live SOS for members while preserving guest emergency quick dial. The session creation endpoint itself does not authenticate the creator; stronger server enforcement is a future improvement.
- A shared ChatProvider powers the full assistant and floating Ask AI widget. Explicitly saved checklists and starred chats use UID-scoped Firestore paths with local browser copies; guest lists are device-local. Quick Exit clears live chat state, not explicitly saved records.
- Interactive lessons and translated quizzes add device-local step and completion tracking. No additional PostgreSQL table is introduced, and both existing SQL tables remain normalized.
- The Phase 2 diagram suite and project documentation were synchronized. The updated project reports 37/37 tests, clean lint and production build. A local Node 24 run of the included suite also passed all 37 tests. Live database rules, offline cross-device sync and browser deployment require their own verification.
- Token efficiency is assessed during AI-assisted engineering; runtime usage and development prompt duration are distinct metrics.

### 11.8 Group contribution navigation

These six enhanced documents are grouped in `Enhanced_Documentation/` so they can coexist with the main project documentation. For the development history and original specifications, see [Development Logs](../Development_Logs.md) and [Specifications](../Specifications.md). The latest implementation is described in the companion documents; application code remains in the project root.
