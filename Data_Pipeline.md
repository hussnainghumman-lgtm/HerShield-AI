# HerShield AI — Data Pipelines & Processing Flows

**Project:** HerShield AI — Women's Safety, Health & Empowerment Platform  
**Execution Model:** Unified Node.js 22 / Express 5 Pipeline Server (`server.js`) + Offline-Capable React 18 PWA Client  
**Date Updated:** 14 December 2026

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
   - `validatePcosLogInput` normalizes optional integers/floats, rejects non-ISO dates or out-of-bounds values, validates `menstrualFlow` (`5` values) and `focusMode` (`3` values), requires at least one metric, and preserves explicit `0` separately from `null`.
4. **Relational Storage & Aggregation (`computePcosAnalytics`):**
   - Drizzle executes owner-scoped SQL (`WHERE user_id = users.id` + optional `startDate`/`endDate` filter using index `pcos_logs_user_date_idx`).
   - `computePcosAnalytics` sorts entries chronologically (`logDate`, `id`), computes 5 KPIs (`count`, `avgPain`, `avgFatigue`, `avgSleep`, `latestCycleDay`, `latestFlow`, `bleedingDays`), counts severity bands (`None (0)` kept separate from `Mild`/`Moderate`/`Severe`), and leaves `null` gaps unbroken in SVG line charts.
5. **Safe Output Formats:**
   - **Browser Print / PDF:** Renders `@media print` consultation summary (`PcosTrackerPage.jsx`).
   - **CSV Export (`formatPcosLogsCsv`):** Outputs 10-column RFC-quoted rows joined with `\r\n`, preserving `0` and neutralizing spreadsheet formula prefixes (`^[=+\-@\t\r]`) with a leading `'`.

---

## 3. Pipeline 2 — Geospatial Discovery, Classification & Walking Routes

```mermaid
flowchart TD
    GPS["Browser watchPosition OR<br/>GET /api/geocode (Nominatim, 10m cache)"] --> CacheCheck{"nearbyCache hit?<br/>(3m TTL, 3-decimal key)"}
    CacheCheck -- Yes --> Return["JSON Places + cached: true"]
    CacheCheck -- No --> Overpass["Overpass API (2 mirrors, 4s timeout)"]
    Overpass -- OK --> Classify["classifyOsmPlace() + mapOverpassElements()"]
    Overpass -- Error --> Nominatim["Nominatim Bounded Viewbox Fallback<br/>(7 category queries, 6s timeout, 0.15km dedup)"]
    Classify --> Sort["sortPlacesByDistance() (Haversine km)"]
    Nominatim --> Sort
    Sort --> Return2["JSON Places -> Map + Saved Safe Places (localStorage)"]
```

- **Women-Only Stay Isolation (`classifyOsmPlace`, `isMatchingWomenAccommodationNominatimRow`):**
  - Strictly accepts lodging (`hotel`, `hostel`, `guest_house`, `motel`, `apartment`) carrying explicit `female=only`, `women=only`, `women=yes`, `gender=female`, `(female=yes && male=no)`, or multilingual women-stay name/description hints (`women`, `ladies`, `frauen`, `femmes`, `mujeres`, `dames`), preventing regular mixed hotels from appearing under `women_accommodation`.
  - When OpenStreetMap returns zero local stays, the UI surfaces a parameterized **Google Maps Women-Only Stays** external query link (`NearbyHelpExplorer.jsx`) and allows bookmarking any discovered place into `localStorage` (`hershield_saved_places_{scope}`) for offline access.
- **Walking Route Pipeline (`GET /api/route`, `lib/routeUtils.js`):**
  - Checks `routeCache` (`300s` TTL, 4-decimal coordinate key, max 250 entries).
  - Queries `router.project-osrm.org/route/v1/foot` (`5s` timeout) for full GeoJSON coordinates (`[lat, lng]` array), distance (`km`), and duration (`min`).
  - Falls back automatically to a straight-line geodesic polyline at `4.8 km/h` walking speed when OSRM is unreachable.

---

## 4. Pipeline 3 — Ephemeral SOS & Real-Time Location Streaming

1. **Session Creation (`POST /api/live-share`):** `liveShareRateLimiter` (`120 req/min`) validates coordinates, allocates a `9`-byte random `sessionId` and `18`-byte `hostToken` in RAM (`maxRooms = 500`, `5–60 min` TTL), and returns `/track/:sessionId`.
2. **Offline-Resilient Contact Retrieval & Phone Parsing (`contactsService.js`, `phoneUtils.js`):** Reads `users/{uid}/contacts` from Firestore and mirrors every successful fetch into `localStorage` (`hershield_cached_contacts_{uid}`); if offline or unreachable, SOS automatically loads the cached contacts snapshot, extracts dialable numbers via `extractDialablePhone`, and constructs single or multi-recipient `tel:`, `sms:`, and `mailto:` dispatch URIs.
3. **Optional Speech-to-Text (`voiceUtils.js`):** Maps the active UI language (`en`, `de`, `fr`, `es`, `ar`, `ur`, `hi`, `zh`) to a BCP-47 speech locale (`en-GB`, `de-DE`, `ur-PK`, etc.) and appends dictated SOS notes cleanly.
4. **SSE Broadcast Loop (`/api/live-share/:id/stream`):** Sends initial snapshot, emits `25s` keep-alive heartbeats, pushes live updates verified via `crypto.timingSafeEqual(hostToken)`, and broadcasts `type: "ended"` upon manual `/stop` or TTL expiry before purging the room from RAM.

---

## 5. Pipeline 4 — Gemini AI SSE Streaming & Failover

1. **Ingress & Guardrails (`POST /api/ai/chat` & `/api/ai/chat/stream`):** `aiRateLimiter` (`20 req/min` per IP) validates non-empty messages (`<= 4,000` chars) and verifies `GEMINI_API_KEY` server-side.
2. **Prompt Localization & History Normalization (`lib/aiChatUtils.js`):**
   - `buildLocalizedSystemInstruction` attaches language-matching rules to `UNIFIED_ASSISTANT_INSTRUCTION` (or role-specific instructions).
   - `sanitizeHistory` retains the last `30` non-empty turns, coerces roles (`user` / `model`), merges consecutive same-role messages, and ensures the sequence starts with `user`.
3. **Resilient Dispatch (`server.js`):** Reuses a cached `GoogleGenAI` client, iterates through `["gemini-3.5-flash-lite", "gemini-4-hydrogen"]` (using `ThinkingLevel.LOW` on `gemini-4-hydrogen`) via `callWithRetry` (`400ms * 2^attempt` on `429`/`503`), and streams `data: {"delta": ...}` chunks until `data: {"done": true}`.

---

## 6. Pipeline 5 — Synthetic Seeding & CI Quality Pipeline

- **Seed & Cleanup Pipeline (`scripts/seedFictionalUsers.js`):** Deterministically constructs `100` users and `200` contacts (`buildFictionalUsers`), previews via `--dry-run`, bulk-imports via Firebase Admin `auth.importUsers()` + Firestore `batch.set()`, and removes demo records cleanly via `--cleanup`.
- **Automated Verification Pipeline (`.github/workflows/ci.yml`):** On every push/PR to `main`, GitHub Actions runs Node 22:
  1. `npm test` — `24` automated unit, validation, OSM classification, CSV safety, phone URI, i18n, and client security assertions.
  2. `npm run lint` — ESLint v10 across `server.js`, `lib/`, and `frontend/src/`.
  3. `npm run build` — Production Vite + Workbox PWA bundle into `frontend/dist/`.
