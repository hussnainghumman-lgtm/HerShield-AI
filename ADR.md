# HerShield AI — Architecture Decision Records (ADR)

**Project:** HerShield AI — Women's Safety, Health & Empowerment Platform  
**Team:** HSVATA (Hussnain, Simprab, Timothy, Wishwas, Ankith, Aveesh)  
**Repository:** [hussnainghumman-lgtm/HerShield-AI](https://github.com/hussnainghumman-lgtm/HerShield-AI)  
**Date Updated:** 18 December 2026

> Each Architecture Decision Record below follows the **Problem – Solution – Reasoning** structure to capture the key technical, database, security, and UX decisions made across Phase 1 and Phase 2 of HerShield AI.

---

## ADR-001: Four-Tier Polyglot Persistence Strategy

* **Status:** Accepted (Phase 1 → Phase 2 Final)
* **Owner:** Hussnain (Backend & Database Architecture)

### Problem
HerShield AI manages four fundamentally different kinds of data:
1. User profiles, owner-isolated trusted emergency contacts, saved checklists, and starred AI conversations.
2. Longitudinal women's health & hormonal symptom logs requiring strict numeric ranges, explicit `0` vs. missing `null` differentiation, and clinician date-range analytics.
3. Active live GPS coordinates shared during an emergency or late-night commute.
4. Safety guides, emergency contacts, checklists, timers, and learning progress that must still open reliably offline or in poor connectivity.

Forcing all four domains into a single database engine creates severe trade-offs: storing ephemeral GPS breadcrumbs in a persistent SQL/NoSQL database leaves an unnecessary surveillance trail, whereas forcing relational analytics and `CHECK` constraints into Firestore complicates multi-metric numeric aggregation and `ON DELETE CASCADE` guarantees.

### Solution
Implement a **Four-Tier Polyglot Persistence architecture**:
1. **Cloud Firestore (NoSQL Document DB):** `users/{uid}`, `users/{uid}/contacts/{contactId}`, `users/{uid}/checklists/{checklistId}`, and `users/{uid}/starredChats/{chatId}`.
2. **Google Cloud SQL — PostgreSQL (3NF Relational DB via Drizzle ORM):** `public.users` and `public.pcos_logs`.
3. **Ephemeral Server RAM (`lib/liveLocationStore.js`):** Bounded in-memory `Map` of active `LIVE_LOCATION_ROOM` sessions with automatic TTL cleanup (`30m` default, extendable `<= 2h`).
4. **Client Offline Storage (`localStorage` + `sessionStorage` + Workbox PWA):** Offline mirror for cached SOS contacts, Saved Safe Places, AI checklists/starred chats (`pendingUploads` sync queue), check-in timers, active tab live SOS state, and education progress.

### Reasoning
* **Least-friction authorization for personal lists:** Firestore hierarchical paths align cleanly with `request.auth.uid == userId` security rules and atomic `writeBatch` primary-contact swaps.
* **Clinical integrity in PostgreSQL:** Enforces column-level `CHECK` bounds, typed numerics, foreign-key cascades, and indexed date-range + mode SQL queries (`(user_id, log_date)` and `(user_id, focus_mode, log_date)`).
* **Privacy by design:** Volatile RAM rooms guarantee that live SOS location trails expire automatically and never persist on disk.
* **Offline resilience:** Emergency contacts and saved safe places stay readable on the device even if cellular connectivity drops.

---

## ADR-002: Cloud SQL 3NF Schema, Explicit Zero vs. Null & Separated `Cycle` / `PCOS` Focus Modes

* **Status:** Accepted (Phase 2 — Upgraded 16 December 2026)
* **Owner:** Hussnain (Backend & Database) & Simprab (Women's Health UI)

### Problem
Two clinical usability and schema challenges emerged during Symptom Tracker expansion:
1. Skipped ratings (`""` / omitted) must never be coerced into `0`, because in medical tracking a logged **`0`** ("logged no pain today") carries clinical meaning different from skipping the question (`null`).
2. Originally `Cycle & PCOS` shared a single `focus_mode` tag, even though users tracking routine menstrual cycles need cycle-day & flow fields first, whereas PCOS tracking prioritizes acne, pain, fatigue, and hormonal patterns.

### Solution
* Store all optional numeric ratings (`cycle_day`, `pain_level`, `fatigue_level`, `acne_severity`, `sleep_hours`) as **nullable columns** in `public.pcos_logs` with PostgreSQL `CHECK` bounds, explicit validation in `lib/pcosValidation.js`, and null-gap-preserving SVG trend charts in `PcosCharts.jsx`.
* Normalize identity into `public.users` (`uid` unique, `email`) referenced via `user_id ON DELETE CASCADE` (strict 3NF).
* Replace `'Cycle & PCOS'` with separate valid enum values (`'Cycle'`, `'PCOS'`, `'Perimenopause'`, `'Postpartum'`) enforced by `pcos_logs_focus_mode_v2_check`, add composite index `pcos_logs_user_mode_date_idx` on `(user_id, focus_mode, log_date)`, migrate live rows (`'Cycle & PCOS'` → `'Cycle'`), and normalize legacy payloads in `validatePcosLogInput`.

### Reasoning
* **Accurate clinical KPIs:** Averages (`Avg Pain`, `Avg Fatigue`, `Avg Sleep`) exclude skipped `null` days while accurately counting explicit `0` days.
* **Cleaner consultation reports & UX:** Separating `Cycle` and `PCOS` inside a shared 3NF table ("Option 1") avoids duplicating tables, migrations, and API endpoints while allowing mode-tailored form field ordering, filtered trend charts, and mode columns in printable PDF/CSV doctor reports.

---

## ADR-003: Ephemeral In-Memory Live Location Sharing & Same-Link Extension

* **Status:** Accepted (Phase 2 Final — Extended 17 December 2026)
* **Owner:** Wishwas (Live Location Sharing) & Hussnain (Express API Store)

### Problem
During an SOS alert or late-night commute, a trusted contact needs a live map link (`/track/:sessionId`) that stays continuous across browser page switches or extensions past the initial 30-minute window—without saving the user's real-time GPS path to any cloud database.

### Solution
* Store active sessions exclusively inside a bounded server RAM `Map` (`maxRooms = 500`, `createLiveLocationStore`), keyed by a `9`-byte random `base64url` `sessionId` and protected on writes (`/update`, `/extend`, `/stop`) by an `18`-byte `hostToken` compared via `crypto.timingSafeEqual`.
* Broadcast updates over Server-Sent Events (`/api/live-share/:sessionId/stream`).
* Add `POST /api/live-share/:sessionId/extend` (`MAX_EXTEND_MINUTES = 120`) alongside global client component `SosLiveKeeper.jsx` (`sosLiveStore.js`) so active tracking survives route navigation and keeps the **same share URL**.

### Reasoning
* **Zero persistent movement history:** Even in a server restart or after TTL expiry, no historical coordinate log exists on disk.
* **Reliability in panic situations:** Extending `expiresAt` in place avoids forcing a user under stress to resend a brand-new link to every contact mid-commute.

---

## ADR-004: Hybrid Firestore & Local Storage Sync with Recursive Payload Sanitization

* **Status:** Accepted (Updated 17 December 2026)
* **Owner:** Simprab (AI Chatbot Lists) & Hussnain (Firebase Integration)

### Problem
When signed-in users starred AI chats or saved checklists, occasional client objects contained optional nested `undefined` properties (or writes occurred momentarily offline), causing Firestore `setDoc` serialization or security-rule checks to fail silently or leave items only on the device.

### Solution
* Build a unified persistence helper (`createUserListStore` in `frontend/src/services/userListStore.js`) used for both `users/{uid}/checklists` and `users/{uid}/starredChats`.
* Implement `sanitizeFirestoreValue()` to recursively strip `undefined` keys/elements before calling Firestore, queue offline/failed writes in a per-UID `pendingUploads` bucket for automatic retry upon sign-in/re-sync, ensure parent `users/{uid}` profile existence (`ensureUserProfile()` in `AuthContext.jsx`), and surface explicit sync warnings (`starSyncError`) in the UI instead of failing silently.

### Reasoning
* **Immediate responsiveness + cloud durability:** Local updates render instantaneously even without network access, while `pendingUploads` and sanitized payloads keep authenticated Firestore accounts consistent across devices.

---

## ADR-005: Server-Side Gemini Streaming, Model Failover & Whitelisted Regional Grounding

* **Status:** Accepted (Phase 1 → Phase 2 Final)
* **Owner:** Simprab (AI Chatbot Frontend) & Hussnain (Express AI Proxy)

### Problem
1. Direct browser calls to Gemini would expose `GEMINI_API_KEY` in client bundles.
2. Initial streaming calls using a heavy default model with full thinking took `~17.5s` total latency (`~4.6s` TTFB).
3. Accepting arbitrary emergency phone strings from the client for system prompts would risk prompt injection.

### Solution
* Isolate `@google/genai` strictly behind server routes `POST /api/ai/chat` and `/api/ai/chat/stream` with per-IP rate limiting (`20 req/60s`).
* Order models `["gemini-3.5-flash-lite", "gemini-4-hydrogen"]` (`ThinkingLevel.LOW` on fallback), reuse a cached `GoogleGenAI` client, sanitize conversation history (`sanitizeHistory`), and stream SSE deltas while holding back incomplete `<<FOLLOWUPS>>` tokens (`splitReplyAndFollowUps`).
* Whitelist region IDs (`buildRegionInstruction`) strictly to the 7 curated presets (`eu-de`, `eu`, `uk`, `us-ca`, `in`, `pk`, `intl`) and run client-side 9-language urgency detection (`detectUrgentMessage`) to surface inline `Call` + `Open SOS` cards.

### Reasoning
* **>4× faster responses:** TTFB dropped from `~4.62s` to `~1.84s` and total response time from `~17.48s` to `~4.23s`.
* **Prompt-injection & key safety:** Enforced continuously by automated Test #6 (zero secrets in `frontend/src`) and Test #25 (unknown regions fall back safely).

---

## ADR-006: Registered-Only SOS Soft Gate vs. Always-Accessible Emergency Calling

* **Status:** Accepted (15 December 2026 — Option 2)
* **Owner:** Ankith (Emergency SOS) & Hussnain (Access Rules)

### Problem
Live SOS dispatching (`/api/live-share`, contact selection, Check-In Watcher, Fake Call modal) relies on personal trusted contacts and prevents abusive automated session creation when completely open, yet blocking an unauthenticated person in acute danger from seeing local emergency numbers would be unsafe.

### Solution
Adopt **Option 2 (Member Soft Gate + Open Emergency Callout)**:
* Keep `ImmediateDangerCallout.jsx` (`112`, `110`, `911`, `999`, etc. `tel:` links) and `SafetyBanner` visible and one-tap dialable for every visitor without sign-in.
* Gate live SOS session creation, trusted contact alerting, Check-In timer sync, Global Quick SOS, and Fake Call behind authenticated Firebase sign-in with a clear `Log In / Create Free Account` CTA.

### Reasoning
Balances public safety accessibility with abuse prevention and personal contact privacy.

---

## ADR-007: Resilient OpenStreetMap + IP Geolocation Fallback & Strict Women-Only Accommodation Filter

* **Status:** Accepted (Updated 17 December 2026)
* **Owner:** Wishwas (Nearby Help & Routing) & Hussnain (Express Geo Proxies)

### Problem
1. Proprietary mapping SDKs introduce API billing lock-in; additionally, embedded preview iframes often block `navigator.geolocation`, leaving users stuck with an error banner.
2. Searching OpenStreetMap naively for `"accommodation"` returns regular mixed commercial hotels under the **Women-Only Stays** filter.

### Solution
* Proxy Overpass (dual mirrors), Nominatim geocoding, and OSRM walking routes through rate-limited, TTL-cached Express endpoints (`/api/nearby-places`, `/api/geocode`, `/api/reverse-geocode`, `/api/route`) with geodesic straight-line route fallback and server IP city lookup (`/api/approx-location` via `ipwho.is` → `get.geojs.io`) plus auto-opened search & an **Open in New Tab** escape link when GPS is blocked.
* Enforce `women_accommodation` tag rules (`female=only`, `women=only`, `women=yes`, `gender=female`, `(female=yes && male=no)`, or explicit women-stay names) paired with an external Google Maps Women-Only Stays fallback link when OSM returns zero nearby stays.

### Reasoning
Zero-cost open mapping, high reliability inside restricted mobile webviews/iframes, and zero false-positive mixed-hotel listings.

---

## ADR-008: Chunked Offline PWA, Shared Chat Context & Double-`Esc` Privacy Wipe

* **Status:** Accepted (Phase 2 Final — 16 December 2026)
* **Owner:** Simprab (Frontend & Chatbot) & Aveesh (Education & Resources)

### Problem
1. Expanding full 9-language translations (including Gurmukhi Punjabi `pa`), safety guides, interactive education quizzes, and Leaflet maps pushed the single Vite JS bundle past Workbox's default 2 MiB precache limit.
2. Keeping AI chat open in a floating orb across pages risks exposing sensitive prompts if someone approaches the user's screen.

### Solution
* Split bundles cleanly with `build.rollupOptions.output.manualChunks` (`app-i18n`, `vendor-firebase`, `vendor-leaflet`, `vendor-react`, `vendor-icons`, `vendor-misc`) and set `workbox.maximumFileSizeToCacheInBytes = 4 * 1024 * 1024` in `frontend/vite.config.js`.
* Share a single `ChatProvider` between `/assistant` and `ChatWidget.jsx` (auto-hidden on `/assistant`, `/focus-notes`, `/track/:sessionId`), and wire Double-`Esc` **Quick Exit** (`2× Esc` within `650 ms` → `/focus-notes`) to immediately clear `ChatContext` state and replace browser history.

### Reasoning
Guarantees fast repeat loads, full offline PWA precaching of guides and helplines, and instant visual + in-memory privacy on Quick Exit.
