# HerShield AI — Data Pipelines & Processing Flows

**Project:** HerShield AI — Women's Safety, Health & Empowerment Platform  
**Execution Model:** Unified Node.js 22 / Express 5 Pipeline Server (`server.js`) + Offline-Capable React 18 PWA Client  
**Date Updated:** 17 December 2026

---

## 1. End-to-End Pipeline Architecture Overview

```mermaid
flowchart LR
    Client["Client Browser / PWA<br/>(React 18 + Local Cache)"]
    Auth["Auth & Rate Gate<br/>(requireAuth + RateLimiter)"]
    Transform["Validation & Classification<br/>(pcosValidation, nearbyPlacesUtils, aiChatUtils)"]
    Stores["Data Stores & Upstream APIs<br/>(PostgreSQL, Firestore, RAM, OSM, OSRM, Gemini)"]

    Client --> Auth --> Transform --> Stores
    Stores --> Transform --> Client
```

---

## 2. Pipeline 1 — Clinical Symptom Ingestion, Analytics & Safe CSV Export

1. **Client Request (`frontend/src/services/pcosService.js`):**
   - Attaches Firebase ID token (`Authorization: Bearer <token>`) to `GET`, `POST`, `PATCH`/`PUT`, or `DELETE /api/pcos-logs*`.
2. **Authentication & Throttling (`server.js`, `src/middleware/auth.ts`):**
   - `pcosRateLimiter` enforces `60 requests / 60s` per client IP.
   - `requireAuth` validates the JWT with `firebase-admin` (`verifyFirebaseIdToken`) and attaches `req.user.uid` + `req.user.email`.
3. **Identity Sync & Validation (`src/db/pcosLogs.ts`, `lib/pcosValidation.js`):**
   - `getOrCreateUser` performs an idempotent `INSERT ... ON CONFLICT (uid) DO UPDATE` into `public.users`.
   - `validatePcosLogInput` normalizes optional integers/floats, rejects non-ISO dates or out-of-bounds values, validates `menstrualFlow` (`5` values) and `focusMode` (`4` separated values: `Cycle`, `PCOS`, `Perimenopause`, `Postpartum`, normalizing legacy `"Cycle & PCOS"` → `"Cycle"`), requires at least one metric, and preserves explicit `0` separately from `null`.
4. **Relational Storage & Aggregation (`computePcosAnalytics`):**
   - Drizzle executes owner-scoped SQL (`WHERE user_id = users.id` + optional `startDate`/`endDate`/`focusMode` filter using indexes `pcos_logs_user_date_idx` and `pcos_logs_user_mode_date_idx`).
   - `computePcosAnalytics` sorts entries chronologically (`logDate`, `id`), computes **6 KPIs** (`count`, `avgPain`, `avgFatigue`, `avgSleep`, `latestCycleDay`, `latestFlow`, plus `bleedingDays`), counts severity bands (`None (0)` kept separate from `Mild`/`Moderate`/`Severe`), and leaves `null` gaps unbroken in SVG line charts.
5. **Safe Output Formats:**
   - **Browser Print / PDF:** Renders `@media print` consultation summary (`PcosTrackerPage.jsx`).
   - **CSV Export (`formatPcosLogsCsv`):** Outputs 10-column RFC-quoted rows joined with `\r\n`, preserving `0` and neutralizing spreadsheet formula prefixes (`^[=+\-@\t\r]`) with a leading `'`.

---

## 3. Pipeline 2 — Geospatial Discovery, Classification & Walking Routes

```mermaid
flowchart TD
    GPS["Browser watchPosition -> GET /api/reverse-geocode<br/>OR IP Fallback (/api/approx-location) / Geocode (/api/geocode)"] --> CacheCheck{"nearbyCache hit?<br/>(3m TTL, 3-decimal key)"}
    CacheCheck -- Yes --> Return["JSON Places + cached: true"]
    CacheCheck -- No --> Overpass["Overpass API (2 mirrors, 4s timeout)"]
    Overpass -- OK --> Classify["classifyOsmPlace() + mapOverpassElements()"]
    Overpass -- Error --> Nominatim["Nominatim Bounded Viewbox Fallback<br/>(7 category queries, 6s timeout, 0.15km dedup)"]
    Classify --> Sort["sortPlacesByDistance() (Haversine km)"]
    Nominatim --> Sort
    Sort --> Return2["JSON Places -> Map + Saved Safe Places (localStorage)"]
```

- **Resilient GPS, Reverse Geocoding & Embedded-Iframe Fallback (`NearbyHelpExplorer.jsx`, `server.js`, `nearbyPlacesUtils.js`):**
  - `GET /api/reverse-geocode` resolves live GPS coordinates to a concise street + city label (`formatShortAddress()`), while embedded previews or blocked browser geolocation automatically query `GET /api/approx-location` (`ipwho.is` → `get.geojs.io` server-side lookup with `10m` cache), surface an **Open in New Tab** escape link, and auto-open the manual city/postcode search bar (`GET /api/geocode`).

- **Women-Only Stay Isolation (`classifyOsmPlace`, `isMatchingWomenAccommodationNominatimRow`):**
  - Strictly accepts lodging (`hotel`, `hostel`, `guest_house`, `motel`, `apartment`) carrying explicit `female=only`, `women=only`, `women=yes`, `gender=female`, `(female=yes && male=no)`, or multilingual women-stay name/description hints (`women`, `ladies`, `frauen`, `femmes`, `mujeres`, `dames`), preventing regular mixed hotels from appearing under `women_accommodation`.
  - When OpenStreetMap returns zero local stays, the UI surfaces a parameterized **Google Maps Women-Only Stays** external query link (`NearbyHelpExplorer.jsx`) and allows bookmarking any discovered place into `localStorage` (`hershield_saved_places_{scope}`) for offline access.
- **Walking Route Pipeline (`GET /api/route`, `lib/routeUtils.js`):**
  - Checks `routeCache` (`300s` TTL, 4-decimal coordinate key, max 250 entries).
  - Queries `router.project-osrm.org/route/v1/foot` (`5s` timeout) for full GeoJSON coordinates (`[lat, lng]` array), distance (`km`), and duration (`min`).
  - Falls back automatically to a straight-line geodesic polyline at `4.8 km/h` walking speed when OSRM is unreachable.

---

## 4. Pipeline 3 — Registered-Only SOS, Check-In Timer & Ephemeral Live Location Streaming

1. **Member Privilege Soft Gate (`SOSButton.jsx`, `GlobalSosLauncher.jsx`):** Unauthenticated visitors can dial highlighted regional numbers (`112`, `911`, `999`, `110`) directly, while interactive SOS dispatch, Fake Call, and Global Quick SOS prompt `Log In / Create Free Account` before launching a tracking session.
2. **Session Creation & Same-Link Extension (`POST /api/live-share`, `POST /api/live-share/:id/extend`, `SosLiveKeeper.jsx`):** `liveShareRateLimiter` (`120 req/min`) validates coordinates, allocates a `9`-byte random `sessionId` and `18`-byte `hostToken` in RAM (`maxRooms = 500`, `30 min` default TTL), and returns `/track/:sessionId`. While `SosLiveKeeper` (`sosLiveStore.js`) keeps GPS streaming alive across route changes (and restores active sessions on refresh), hosts can extend `expiresAt` up to `2 hours` ahead (`MAX_EXTEND_MINUTES = 120`) on the exact same tracking link.
3. **Check-In Safety Timer (`CheckInWatcher.jsx`, `checkInStore.js`):** Runs an app-wide countdown timer (`checkInTimer`) synced across Home and all pages; users can pause/extend/mark safe anytime, and an unanswered expiry triggers an overdue safety modal with one-click **`Open SOS`** launch.
4. **Offline-Resilient Contact Retrieval & Phone Parsing (`contactsService.js`, `phoneUtils.js`):** Reads `users/{uid}/contacts` from Firestore and mirrors every successful fetch into `localStorage` (`hershield_cached_contacts_{uid}`); if offline or unreachable, SOS automatically loads the cached contacts snapshot, extracts dialable numbers via `extractDialablePhone`, and constructs single or multi-recipient `tel:`, `sms:`, and `mailto:` dispatch URIs.
5. **Optional Speech-to-Text (`voiceUtils.js`):** Maps the active UI language (`en`, `de`, `fr`, `es`, `ar`, `ur`, `hi`, `zh`, `pa`) to a BCP-47 speech locale (`en-GB`, `de-DE`, `ur-PK`, `pa-IN`, etc.) and appends dictated SOS notes cleanly.
6. **SSE Broadcast Loop (`/api/live-share/:id/stream`):** Sends initial snapshot, emits `25s` keep-alive heartbeats, pushes live updates verified via `crypto.timingSafeEqual(hostToken)`, and broadcasts `type: "ended"` upon manual `/stop` or TTL expiry before purging the room from RAM.

---

## 5. Pipeline 4 — Persistent Gemini `"Ask AI"` Streaming, Checklists & Privacy Wipe

1. **Client State & Floating Continuity (`ChatContext.jsx`, `ChatWidget.jsx`, `AssistantChatPanel.jsx`):** A single `ChatProvider` holds live messages, stream cancellation (`AbortController`), tick state, and starring across `/assistant` and the floating `ChatWidget` launcher (hidden on `/assistant`, `/focus-notes`, and `/track/:id`). Navigating to `/focus-notes` via **Quick Exit** (`2× Esc`) immediately calls `reset()` and closes the widget, wiping conversation memory.
2. **Ingress, Urgency Scan & Guardrails (`POST /api/ai/chat` & `/stream`, `chatUtils.js`):**
   - Client scans user prompts with `detectUrgentMessage()` (multilingual patterns across 9 languages) to render an inline emergency card with regional `tel:` links and **`Open SOS`** (`requestOpenSos()`).
   - `aiRateLimiter` (`20 req/min` per IP) validates non-empty messages (`<= 4,000` chars) and verifies `GEMINI_API_KEY` server-side.
3. **Prompt Localization, Whitelisted Region Helplines & Follow-Ups (`lib/aiChatUtils.js`):**
   - `buildAssistantSystemInstruction` attaches language-matching rules, `- [ ]` tick-off checklist formatting (`CHECKLIST_INSTRUCTION`), `<<FOLLOWUPS>>[...]` suggestion instructions (`FOLLOWUP_MARKER`), and whitelisted emergency numbers (`buildRegionInstruction` allowing only the 7 known IDs: `eu-de`, `eu`, `uk`, `us-ca`, `in`, `pk`, `intl`).
   - `sanitizeHistory` retains the last `30` non-empty turns, coerces roles (`user` / `model`), merges consecutive same-role messages, and ensures the sequence starts with `user`.
4. **Resilient Stream, Structured Extraction & Hybrid Sync (`server.js`, `userListStore.js`, `checklistExport.js`):**
   - Express iterates `["gemini-3.5-flash-lite", "gemini-4-hydrogen"]` (`ThinkingLevel.LOW` fallback) with `callWithRetry` (`400ms * 2^attempt`).
   - `splitReplyAndFollowUps` hides incomplete `<<FOLLOWUPS>>` tokens mid-stream and surfaces 2–3 next-question chips on completion; `ChatMarkdown.jsx` renders interactive checklists (`extractChecklistItems`), synced locally and to `users/{uid}/checklists` / `users/{uid}/starredChats` via `createUserListStore()` with `sanitizeFirestoreValue()` nested cleanup, `pendingUploads` retry on login, and explicit sync warnings—plus `ChecklistSidebar` drawer access, `.txt` download, and HTML-escaped print view (`checklistToPrintHtml`).

---

## 6. Pipeline 5 — Interactive Education Quizzes & CI Quality Pipeline

- **Education Step & Quiz Progression (`EducationPage.jsx`, `EducationLessonPage.jsx`, `educationUtils.js`):** Tracks furthest step (`hershield_edu_steps`) and translated `"What would you do?"` quiz completion across all 9 languages (`educationQuizzes.js`, `quizTranslations.js`) before awarding completion badges (`hershield_edu_completed`).
- **Seed & Cleanup Pipeline (`scripts/seedFictionalUsers.js`):** Deterministically constructs `100` users and `200` contacts (`buildFictionalUsers`), previews via `--dry-run`, bulk-imports via Firebase Admin `auth.importUsers()` + Firestore `batch.set()`, and removes demo records cleanly via `--cleanup`.
- **Automated Verification Pipeline (`.github/workflows/ci.yml`):** On every push/PR to `main`, GitHub Actions runs Node 22:
  1. `npm test` — **49** automated unit, validation, OSM classification, CSV safety, phone URI, AI checklist/follow-up/urgency, education quiz, regional support, i18n, live-share extend, check-in timer, short-address formatting, and client security assertions.
  2. `npm run lint` — ESLint v10 across `server.js`, `lib/`, and `frontend/src/`.
  3. `npm run build` — Production Vite + Workbox PWA bundle into `frontend/dist/`.
