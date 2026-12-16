# HerShield AI — Data Pipelines & Processing Flows

**Project:** HerShield AI — Women's Safety, Health & Empowerment Platform  
**Execution Model:** Unified Node.js 22 / Express 5 Pipeline Server (`server.js`) + Offline-Capable React 18 PWA Client  
**Date Updated:** 16 December 2026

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
   - `computePcosAnalytics` sorts entries chronologically (`logDate`, `id`), computes **6 KPIs** (`count`, `avgPain`, `avgFatigue`, `avgSleep`, `latestCycleDay`, `latestFlow`, plus `bleedingDays`), counts severity bands (`None (0)` kept separate from `Mild`/`Moderate`/`Severe`), and leaves `null` gaps unbroken in SVG line charts.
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

## 4. Pipeline 3 — Registered-Only SOS 2.0 & Ephemeral Live Location Streaming

1. **Member Privilege Soft Gate (`SOSButton.jsx`, `GlobalSosLauncher.jsx`):** Unauthenticated visitors can dial highlighted regional numbers (`112`, `911`, `999`, `110`) directly, while interactive SOS dispatch, Fake Call, and Global Quick SOS prompt `Log In / Create Free Account` before launching a tracking session.
2. **Session Creation (`POST /api/live-share`):** `liveShareRateLimiter` (`120 req/min`) validates coordinates, allocates a `9`-byte random `sessionId` and `18`-byte `hostToken` in RAM (`maxRooms = 500`, `5–60 min` TTL), and returns `/track/:sessionId`.
3. **Offline-Resilient Contact Retrieval & Phone Parsing (`contactsService.js`, `phoneUtils.js`):** Reads `users/{uid}/contacts` from Firestore and mirrors every successful fetch into `localStorage` (`hershield_cached_contacts_{uid}`); if offline or unreachable, SOS automatically loads the cached contacts snapshot, extracts dialable numbers via `extractDialablePhone`, and constructs single or multi-recipient `tel:`, `sms:`, and `mailto:` dispatch URIs.
4. **Optional Speech-to-Text (`voiceUtils.js`):** Maps the active UI language (`en`, `de`, `fr`, `es`, `ar`, `ur`, `hi`, `zh`) to a BCP-47 speech locale (`en-GB`, `de-DE`, `ur-PK`, etc.) and appends dictated SOS notes cleanly.
5. **SSE Broadcast Loop (`/api/live-share/:id/stream`):** Sends initial snapshot, emits `25s` keep-alive heartbeats, pushes live updates verified via `crypto.timingSafeEqual(hostToken)`, and broadcasts `type: "ended"` upon manual `/stop` or TTL expiry before purging the room from RAM.

---

## 5. Pipeline 4 — Persistent Gemini `"Ask AI"` Streaming, Checklists & Privacy Wipe

1. **Client State & Floating Continuity (`ChatContext.jsx`, `ChatWidget.jsx`, `AssistantChatPanel.jsx`):** A single `ChatProvider` holds live messages, stream cancellation (`AbortController`), tick state, and starring across `/assistant` and the floating `ChatWidget` launcher (hidden on `/assistant`, `/focus-notes`, and `/track/:id`). Navigating to `/focus-notes` via **Quick Exit** (`2× Esc`) immediately calls `reset()` and closes the widget, wiping conversation memory.
2. **Ingress, Urgency Scan & Guardrails (`POST /api/ai/chat` & `/stream`, `chatUtils.js`):**
   - Client scans user prompts with `detectUrgentMessage()` (multilingual patterns across 8 languages) to render an inline emergency card with regional `tel:` links and **`Open SOS`** (`requestOpenSos()`).
   - `aiRateLimiter` (`20 req/min` per IP) validates non-empty messages (`<= 4,000` chars) and verifies `GEMINI_API_KEY` server-side.
3. **Prompt Localization, Whitelisted Region Helplines & Follow-Ups (`lib/aiChatUtils.js`):**
   - `buildAssistantSystemInstruction` attaches language-matching rules, `- [ ]` tick-off checklist formatting (`CHECKLIST_INSTRUCTION`), `<<FOLLOWUPS>>[...]` suggestion instructions (`FOLLOWUP_MARKER`), and whitelisted emergency numbers (`buildRegionInstruction` allowing only known IDs: `eu-de`, `uk`, `us-ca`, `pk`, `intl`).
   - `sanitizeHistory` retains the last `30` non-empty turns, coerces roles (`user` / `model`), merges consecutive same-role messages, and ensures the sequence starts with `user`.
4. **Resilient Stream, Structured Extraction & Hybrid Sync (`server.js`, `userListStore.js`, `checklistExport.js`):**
   - Express iterates `["gemini-3.5-flash-lite", "gemini-4-hydrogen"]` (`ThinkingLevel.LOW` fallback) with `callWithRetry` (`400ms * 2^attempt`).
   - `splitReplyAndFollowUps` hides incomplete `<<FOLLOWUPS>>` tokens mid-stream and surfaces 2–3 next-question chips on completion; `ChatMarkdown.jsx` renders interactive checklists (`extractChecklistItems`), synced locally and to `users/{uid}/checklists` / `users/{uid}/starredChats` via `createUserListStore()`, plus `.txt` download and HTML-escaped print view (`checklistToPrintHtml`).

---

## 6. Pipeline 5 — Interactive Education Quizzes & CI Quality Pipeline

- **Education Step & Quiz Progression (`EducationPage.jsx`, `EducationLessonPage.jsx`, `educationUtils.js`):** Tracks furthest step (`hershield_edu_steps`) and translated `"What would you do?"` quiz completion across all 8 languages (`educationQuizzes.js`, `quizTranslations.js`) before awarding completion badges (`hershield_edu_completed`).
- **Seed & Cleanup Pipeline (`scripts/seedFictionalUsers.js`):** Deterministically constructs `100` users and `200` contacts (`buildFictionalUsers`), previews via `--dry-run`, bulk-imports via Firebase Admin `auth.importUsers()` + Firestore `batch.set()`, and removes demo records cleanly via `--cleanup`.
- **Automated Verification Pipeline (`.github/workflows/ci.yml`):** On every push/PR to `main`, GitHub Actions runs Node 22:
  1. `npm test` — **37** automated unit, validation, OSM classification, CSV safety, phone URI, AI checklist/follow-up/urgency, education quiz, i18n, and client security assertions.
  2. `npm run lint` — ESLint v10 across `server.js`, `lib/`, and `frontend/src/`.
  3. `npm run build` — Production Vite + Workbox PWA bundle into `frontend/dist/`.

---

## 7. Academic Scope and Pipeline Classification

**Project:** HerShield AI  
**Module:** IT505 – Fundamentals of Database Technologies  
**Document:** Data Pipelines & Processing Flows  
**Version:** 1.2  
**Date:** 16 December 2026

This supplement retains the original pipeline descriptions in Sections 1–6. It explains their database and ETL significance using the implemented source code. ETL means Extract, Transform and Load: obtain data from a source, prepare it for use, and write it to a destination. A pipeline may instead return a response, stream events or perform software verification without loading a persistent database.

| Pipeline | Processing model | Trigger | Destination |
|---|---|---|---|
| PCOS ingestion | Transactional, ETL-like | Create or edit request | PostgreSQL |
| PCOS analytics/export | On-demand extraction and transformation | Read/export request | JSON, chart, CSV or print output |
| Nearby places and routes | API integration and caching | Location/search request | RAM cache and UI; optional local bookmark |
| Trusted contacts | Transactional document operations and cache replication | Contact read/write | Firestore and localStorage |
| Live location | Event-driven streaming | Session creation and GPS updates | RAM and SSE subscribers |
| Gemini | Request/response or streaming inference | Chat request | Client response and optional saved lists |
| Education | Interactive client processing | Lesson/quiz interaction | Browser progress |
| Fictional data | Batch generation, transformation and loading | Manual script execution | Firebase Auth and Firestore |
| CI | Software quality pipeline | Push or pull request to main | Test/lint results and build output |

There is no dedicated analytical warehouse, scheduled external dataset ingestion, Python/Pandas ETL job or distributed streaming broker established by these implementations. Node.js and JavaScript perform the documented transformations.

## 8. Input and Output Data Inventory

| Source / input | Format | Transformation | Output / destination | Sensitivity |
|---|---|---|---|---|
| Firebase ID token | Bearer token | Verify identity; extract UID and email | Authenticated request context; SQL identity sync | Restricted credential |
| Symptom form | JSON | Date, numeric and category validation | `pcos_logs` row | Sensitive health data |
| SQL symptom rows | Relational records | Owner/date filtering, chronological ordering, aggregation | JSON analytics, chart, CSV | Sensitive health data |
| Trusted contact form | Document fields | Primary-contact updates and timestamp on creation | Firestore contact document | Personal data |
| Firestore contact snapshot | Documents | Normalize selected fields and serialize | UID-scoped browser cache | Personal data |
| Browser GPS / geocode query | Coordinates / text | Coordinate validation, geocoding | Location and nearby results | Potentially sensitive location |
| Overpass / Nominatim | External JSON | Classify, deduplicate fallback results, sort by distance | Nearby places list | Public place data; query location sensitive |
| OSRM | Route JSON | Convert geometry, distance and duration | Route display or estimated fallback | Location data |
| Live share updates | JSON coordinates and host token | Validate coordinates and token; update snapshot | SSE event | Sensitive location and credential |
| AI message, history and locale | JSON/text | Normalize history and localize instructions | Gemini response / SSE deltas | Potentially sensitive user text |
| Synthetic user generator | In-memory fictional records | Map fields, hash demo passwords, attach timestamps | Firebase Auth and Firestore | Synthetic demo data; credentials restricted |

## 9. ETL Workflow — PCOS Transactional Ingestion

```mermaid
flowchart TD
    A[Symptom form JSON] --> B[Verify Firebase ID token]
    B --> C[Validate and normalize input]
    C --> D{Valid?}
    D -- No --> E[HTTP 400; no symptom insert]
    D -- Yes --> F[Upsert SQL user by Firebase UID]
    F --> G[Insert or owner-scoped update of PCOS row]
    G --> H[Return saved record]
    I[Authenticated GET request] --> J[Owner and optional date filter]
    J --> K[Compute analytics in JavaScript]
    K --> L[JSON logs and analytics]
    L --> M[Charts / client CSV / print]
```

### 9.1 Extract

The React client collects user-entered symptoms and submits JSON through `frontend/src/services/pcosService.js`. Firebase authentication provides the identity used by the backend. On reads, `listPcosLogsForUser` extracts only records belonging to the SQL user resolved from the verified UID. Optional date filters restrict the returned records.

### 9.2 Transform

`lib/pcosValidation.js` validates actual calendar dates in YYYY-MM-DD format; converts optional numeric fields; rounds sleep hours to one decimal place; validates mood, flow and focus categories; and requires at least one symptom metric. Cycle day must be 1–180, pain and fatigue 0–10, acne 0–5, and sleep 0–24 hours. Missing values become null rather than zero. The SQL user ID is resolved from the Firebase UID, not accepted as an arbitrary owner ID from the form.

### 9.3 Load

`src/db/pcosLogs.ts` upserts the SQL identity by UID and inserts the validated symptom record through Drizzle. Updates and deletes are restricted by both record ID and user ID. These are transactional application operations, not a separate warehouse ETL job. Identity upsert and symptom insertion are separate operations in the supplied code; a single atomic transaction spanning them is not established.

### 9.4 Worked example (fictional)

| Field | Raw input | Transformed value |
|---|---|---|
| logDate | `2026-12-10` | `2026-12-10` |
| painLevel | `"0"` | integer 0 |
| fatigueLevel | `"4"` | integer 4 |
| acneSeverity | empty string | null |
| sleepHours | `"7.46"` | 7.5 |
| mood | `" Steady "` | `Steady` |

The validated fields are loaded with the resolved `userId`. A pain value of 11 would be rejected instead. For three illustrative pain entries of 0, 6 and null, the mean is (0 + 6) / 2 = 3; null is excluded, while zero is a genuine observation. These examples demonstrate the rules, not actual user records or newly executed tests.

## 10. Batch Loading — Fictional Data

```mermaid
flowchart LR
    A[Generate fictional users and contacts] --> B{Dry run?}
    B -- Yes --> C[Print counts and examples]
    B -- No --> D[Initialize Firebase Admin]
    D --> E[Prepare Auth import records and password hashes]
    E --> F[Import Auth users]
    F --> G[Map profile/contact fields and timestamps]
    G --> H[Commit Firestore batches]
    H --> I[Report counts]
```

`buildFictionalUsers` generates 100 users and 200 contacts. The extraction stage is synthetic generation rather than downloading a real dataset. Transformation creates authentication import records, scrypt password hashes and Firestore documents. Loading uses `auth.importUsers()` followed by Firestore batch writes (commit threshold 420 operations). The expected Firestore payload comprises 100 profile documents and 200 contact documents. `--dry-run` previews generated records without cloud writes. `--cleanup` deletes the generated Auth accounts and corresponding Firestore documents. It does not clean PostgreSQL records. Auth import and Firestore loading are not a single cross-service transaction; partial failures require reconciliation. A separate PCOS sample endpoint inserts four example rows only when the authenticated user has no existing symptom records.

## 11. Streaming, Caching and External Integration

Live location is a stateful event pipeline: a validated coordinate update replaces the current room snapshot and broadcasts it to connected SSE clients. The RAM store is not a historical location database or durable message queue. Restarting the process loses its rooms. The public session identifier grants access to the snapshot/stream; the host token authorizes changes. SOS prepares a message and offers user-initiated sharing through device mechanisms (SMS, email, WhatsApp, native sharing or copy); the implementation does not establish automatic emergency dispatch or confirmed delivery.

Firestore contact reads are mirrored into localStorage with a timestamp and normalized contact fields. The cache can provide previously fetched contacts when offline, but it does not establish offline synchronization of contact writes or offline live tracking. Geospatial results and routes use temporary server caches; saved places are optional client-side persistence. A straight-line route fallback is an estimate, not verified pedestrian navigation. Gemini normalizes conversation history and streams responses; this is inference, not database ETL, and the route does not write chat data; explicit starring persists selected conversations through a separate client store.

## 12. Data Quality, Security and Failure Handling

| Control | Implemented behavior | Limitation / improvement opportunity |
|---|---|---|
| Identity | Firebase token verification for PCOS routes | Verify deployed authentication configuration |
| Ownership | SQL user-scoped reads, updates and deletes | Add integration tests for cross-user isolation |
| Validation | Symptom ranges, categories, calendar dates | Review whitespace-only numeric inputs and date filter semantics |
| Missing data | Null distinct from zero | Report completeness alongside averages |
| CSV safety | Quoting and formula-prefix neutralization | Test exported files in supported spreadsheet clients |
| Contact cache | UID-scoped normalized snapshots | Review staleness and shared-device retention |
| External APIs | Timeout, cache and fallback logic | Measure fallback frequency and label estimates |
| Live sharing | Host token checks, bounded rooms and expiry | Review bearer-link exposure and idle expiry behavior |
| Synthetic loading | Dry run, batches and cleanup | Reconcile Auth and Firestore counts after partial failures |
| AI | Message limits, history normalization, retry/failover | Avoid logging sensitive prompt text; measure actual usage separately |

### 12.1 Clarifications to original descriptions

The following implementation notes clarify the pipeline behavior:

- Section 2 lists seven summary fields, not five. `bleedingDays` counts qualifying log entries rather than distinct calendar dates. Analytics are computed in JavaScript after SQL extraction, not by SQL aggregation. CSV generation is client-side in `PcosTrackerPage.jsx`.
- Section 4: manual stop marks a room inactive and clears listeners; it does not immediately delete the room. Expired rooms are removed when store operations invoke cleanup. A heartbeat alone does not guarantee expiry cleanup at the exact deadline.
- Section 6: the CI workflow executes tests, lint and build; it does not itself prove a successful run. Historical test counts are retained as originally reported.

## 13. Proposed Pipeline Monitoring and Evaluation

The following measures are recommendations, not existing monitoring results. Collect aggregate counts and timings without storing health values, raw coordinates, host tokens or chat text in telemetry.

| Metric | Calculation / observation | Purpose |
|---|---|---|
| Validation rejection rate | Rejected inputs / submitted inputs × 100 | Detect input-quality problems |
| Successful write rate | Successful writes / attempted writes × 100 | Assess storage reliability |
| Missing-field rate | Null values / eligible records × 100 per field | Assess completeness |
| Cache hit rate | Cache hits / cache lookups × 100 | Evaluate efficiency |
| External fallback rate | Fallback requests / external requests × 100 | Assess dependency reliability |
| SSE update latency | Client receipt time minus update time (synchronized clocks) | Assess responsiveness |
| Batch reconciliation | Expected versus confirmed Auth/profile/contact counts | Detect partial loading |
| API latency | Median and 95th percentile request duration | Identify bottlenecks |

Suggested verification scenarios include invalid dates and ranges, zero versus null, unauthorized cross-user access, CSV formula-like text, offline contact retrieval, external API failure, invalid host tokens, expired rooms and partial synthetic imports. Use isolated test accounts and fictional data. No production data should be required for these checks.

## 14. Source Traceability and Verification Status

| Topic | Repository source |
|---|---|
| API orchestration | `server.js` |
| Authentication | `src/middleware/auth.ts`, `src/lib/firebase-admin.ts` |
| Relational schema and operations | `src/db/schema.ts`, `src/db/pcosLogs.ts` |
| Validation, analytics and CSV | `lib/pcosValidation.js`, `frontend/src/pages/PcosTrackerPage.jsx` |
| Contacts and offline cache | `frontend/src/services/contactsService.js`, `frontend/src/utils/offlineSafetyStorage.js` |
| SOS and location streaming | `frontend/src/components/SOSButton.jsx`, `lib/liveLocationStore.js` |
| Nearby places and routes | `lib/nearbyPlacesUtils.js`, `lib/routeUtils.js` |
| AI transformation | `lib/aiChatUtils.js`, `server.js` |
| Batch seeding and CI | `scripts/seedFictionalUsers.js`, `.github/workflows/ci.yml`, `tests/app.test.js` |

Related documentation: [Database Design](Database_Design.md), [Data Dictionary](DATA_DICTIONARY.md), [Database Normalization](DATABASE_NORMALIZATION.md), and [AI Evaluation](AI_Evaluation.md).

**Documentation scope:** HerShield’s implemented workflows and ETL principles are described alongside illustrative examples and proposed quality metrics.

## 15. New pipelines: persistent assistant lists and interactive education

```mermaid
flowchart TD
  A[User message and region ID] --> B[Sanitize history and build assistant instructions]
  B --> C[Gemini stream]
  C --> D[Split reply and follow-ups]
  D --> E[Shared ChatContext]
  E --> F{Save or star?}
  F -- No --> G[Active conversation only]
  F -- Yes --> H[Extract checklist or bounded messages]
  H --> I[Write local UID or guest list]
  I --> J{Signed in and online?}
  J -- Yes --> K[Firestore setDoc]
  J -- No --> L[Device-local copy]
  K --> M[Later reads merge by ID and updatedAt]
  N[Quick Exit] --> O[Abort and clear active conversation]
```

The client detects urgency from message patterns and renders an alert with region-aware links; this is a heuristic, not a verified danger classifier. The server composes region guidance only from a whitelist, then applies checklist and follow-up formatting instructions. The client hides follow-up markers during streaming and extracts up to three suggestions. Checklist extraction parses ordered items, preserves ticks and headings, and saves editable objects; starring stores up to 60 messages (6,000 characters each) without transient alert cards. Text and escaped HTML export are generated on the client. The local-first list store does not guarantee eventual synchronization, especially failed deletes. Quick Exit clears active state but not saved records or provider-side retention.

Education extracts static module content and localized quizzes, transforms key takeaways into lesson steps, checks the selected answer, and records the furthest step and completed module ID in browser storage. Progress is calculated from steps and completion; no cloud quiz history or SQL grade table is introduced.

SOS now parses contact numbers and constructs single/all-recipient messaging links. Guests retain emergency quick-dial access while the UI gates SOS tools. The create-session API itself is public and rate-limited; update/stop require host token. The simulated call is a local UI feature, not a real incoming call or dispatch.

| Additional pipeline | Source | Transform | Destination |
|---|---|---|---|
| Checklist | Reply markdown | Extract up to 40 items, headings and ticks | Local list; signed-in Firestore |
| Starred chat | Active history | Trim turns/text, retain ticks and follow-ups | Local list; signed-in Firestore |
| Education | Static quiz/lesson | Validate choice, calculate progress | Browser steps/completion |
| Contact communication | Phone note/email | Parse phone, construct URIs | User-controlled external channel |

**Quality checks:** The 16 December repository's 37-test suite passed in a local Node 24 run, including region, follow-up, urgency, phone, checklist export and education helpers. This is separate from the reported Node 22 CI, lint and build results. Live Firestore synchronization, account isolation, external API responses and browser E2E behavior require environment-specific testing.
