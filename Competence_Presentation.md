# HerShield AI — Competence Presentation & Technical Defense Guide

**Team HSVATA:** Hussnain, Simprab, Timothy, Wishwas, Ankith, Aveesh  
**Repository:** [hussnainghumman-lgtm/HerShield-AI](https://github.com/hussnainghumman-lgtm/HerShield-AI)  
**Date Updated:** 18 December 2026

> This presentation & Q&A guide consolidates how every member's work compounded from Phase 1 into Phase 2 and prepares clear, technical answers to typical grading questions (*"Why is it like that? What does it do? Explain what it is?"*).

---

## 1. Compounding Team Contributions Across Development (Team HSVATA)

| Member | AI Studio | Core Modules Owned | How Deliverables Compounded Across Phase 1 → Phase 2 |
|---|---|---|---|
| **Hussnain** | Google AI Studio | `server.js`, `src/db/*`, Firestore rules, Express proxies, `tests/app.test.js` | Built Express 5 single-origin server & Firebase schema (`Phase 1`) → added Cloud SQL 3NF PostgreSQL + Drizzle ORM, Firebase Admin `requireAuth`, `/extend` & `/approx-location` APIs, separated `Cycle`/`PCOS` schema migration, & grew test suite to `49/49` (`Phase 2`). |
| **Simprab** | Claude Code | React SPA shell, `ChatWidget` / `ChatContext`, Dashboard, `PcosTrackerPage` UI, Theme/i18n | Built core UI & Women's Health pages → integrated 4-mode Symptom Tracker charts & print report, Dark Night Mode, persistent floating `"Ask AI"` `ChatWidget` with interactive checklists & `starredChats`, `ChecklistSidebar`, and `userListStore` sync. |
| **Timothy** | Google AI Studio | `README.md`, `Specifications.md`, `Architecture Decision Records (ADR).md`, `Database_Design.md`, `Data_Pipeline.md`, Reports & Decks | Documented Phase 1 specs & midterm decks → authored full polyglot 3NF proofs, prompt history logs (`#1–52`), `AI_Evaluation.md`, `AI_Studio_Comparison.md`, and aligned GitHub diagrams & presentations. |
| **Wishwas** | Claude Code | `/location`, `NearbyHelpExplorer`, `/track/:sessionId`, OSM/OSRM UX | Built initial geolocation explorer → added live `watchPosition`, Overpass mirror + Nominatim fallbacks, strict **Women-Only Stays** classification, OSRM walking routes, offline **Saved Safe Places**, and IP/reverse-geocode fallback for blocked GPS iframes. |
| **Ankith** | Claude Code | `SOSButton`, `GlobalSosLauncher`, `CheckInWatcher`, `SosLiveKeeper`, `FakeCallModal`, `/contacts` | Built initial SOS bar & contacts CRUD → added atomic `writeBatch` primary-contact swaps, one-tap `tel:` calls, Single vs. All dispatch, Fake Call, Registered-Only SOS soft gate, app-wide Check-In Timer, and tab-persistent `SosLiveKeeper`. |
| **Aveesh** | Google AI Studio | `/education`, `EducationLessonPage`, `/resources`, `FocusNotesPage`, 9-Language Learning Content | Built static Safety & Education cards → upgraded to multi-step lessons (`/education/:moduleId`), SVG progress ring, translated *"What would you do?"* quizzes in 9 languages (incl. Punjabi `pa`), `RevealCard` / `InfoDialog`, and `FirstVisitTour`. |

---

## 2. 3-Slide Group Deck Outline (`HerShield_AI_Competence_Presentation.pptx`)

1. **Slide 1 — Compounding Team Ownership & Polyglot Architecture:** Team HSVATA studio split (**Google AI Studio**: Hussnain, Timothy, Aveesh · **Claude Code**: Simprab, Wishwas, Ankith) + how Phase 1 safety features compounded into the 4-tier Polyglot stack (`PostgreSQL 3NF`, `Firestore`, `Ephemeral RAM`, `Offline PWA`) with `49/49` tests.
2. **Slide 2 — Technical Defense Q&A (*"Why Is It Like That? What Does It Do?"*):** Side-by-side answers covering `0` vs `NULL` & separated `Cycle`/`PCOS` schema, `requireAuth` Bearer isolation, `userListStore` sync sanitization, Option 2 SOS soft gate, Double-`Esc` memory wipe, Gemini latency tuning, and IP fallback geolocation.
3. **Slide 3 — Comparison of LLMs (`Gemini` vs. `Claude` vs. `Mistral`):** Head-to-head group comparison of **Google Gemini (`3.5-flash-lite` / `4-hydrogen`)** vs. **Anthropic Claude (`Claude Code`)** vs. **Mistral (`Mistral Vibe` benchmark)** plus honest findings across the 7 reflection criteria (what went well, what was strange, cumulative token footprint, transparency, interaction, permissions, and command adherence).

---

## 3. Technical Defense Q&A ("Why Is It Like That? What Does It Do?")

### A. Databases & Data Modeling

#### Q1: *Why did you use two databases (Cloud Firestore + Cloud SQL PostgreSQL) plus server RAM instead of just one database?*
* **What it does:** Firestore handles hierarchical user documents (`users/{uid}/contacts`, `checklists`, `starredChats`); PostgreSQL enforces strict relational symptom tracking (`users`, `pcos_logs`); server RAM holds active live SOS GPS coordinates temporarily.
* **Why it is like that (`ADR-001`):** Each data shape has different rules. Relational symptom logs require typed numbers, SQL range `CHECK` constraints (`0..10`, `1..180`), `ON DELETE CASCADE`, and indexed date-range queries (`(user_id, focus_mode, log_date)`). Trusted contacts and saved lists map cleanly to Firestore UID path rules and atomic `writeBatch` updates. Meanwhile, storing live GPS coordinates in **volatile RAM only** with a 30-minute TTL guarantees zero permanent location-tracking history on disk.

#### Q2: *Explain how your PostgreSQL schema satisfies Third Normal Form (3NF).*
* **1NF:** Every column in `public.users` and `public.pcos_logs` stores atomic scalar values (no arrays or JSON strings) with a unique primary key `id`.
* **2NF:** Both tables use single-column surrogate PKs (`serial id`), so partial dependency on a composite key cannot occur.
* **3NF:** Identity columns (`uid`, `email`) belong only to `public.users`, linked via foreign key `pcos_logs.user_id REFERENCES users(id) ON DELETE CASCADE`. Therefore no non-key attribute in `pcos_logs` transitively depends on another non-key attribute (`pcos_logs.id -> user_id -> email` is eliminated).

#### Q3: *Why is `0` treated separately from `NULL` in `pcos_logs`, and why does your validation look strict?*
* **What it does:** Skipping a rating (empty input) stores SQL `NULL`, while selecting `0` stores numeric `0`.
* **Why it is like that (`ADR-002`):** Clinically, `"I logged 0 pain today"` is completely different from `"I skipped logging pain today"`. If empty fields defaulted to `0`, average pain scores (`Avg Pain`) and trend charts would artificially drop whenever a user only logged sleep hours. Our validator (`lib/pcosValidation.js`) rejects out-of-range inputs (`pain_level 0..10`, `sleep_hours 0..24`), requires at least one symptom metric per log, and our SVG charts (`PcosCharts.jsx`) skip `NULL` gaps rather than plotting fake zeros.

#### Q4: *Why did you separate `Cycle` and `PCOS` inside the same `pcos_logs` table instead of creating a brand-new table?*
* **What it does:** `focus_mode` accepts 4 discrete values (`Cycle`, `PCOS`, `Perimenopause`, `Postpartum`) enforced by `pcos_logs_focus_mode_v2_check`, indexed via `pcos_logs_user_mode_date_idx`, and filterable via `GET /api/pcos-logs?focusMode=...`.
* **Why it is like that:** Keeping one normalized table preserves unified longitudinal reporting (one printable doctor PDF & CSV across life stages) without duplicating Drizzle schemas, migrations, or REST routes, while still reordering form fields per selected mode and filtering analytics cleanly.

---

### B. Security, Privacy & Access Control

#### Q5: *How do you verify a user before allowing PostgreSQL writes so User A cannot edit or delete User B's health logs?*
* **What it does:** Every `/api/pcos-logs*` route runs Express middleware `requireAuth` (`src/middleware/auth.ts`).
* **Why it is like that:** Even though the React frontend holds a Firebase ID token, backend trust never relies on a user ID sent in the JSON body. `requireAuth` extracts the `Authorization: Bearer <token>` header, verifies its signature and expiration with `firebase-admin`, resolves the verified `uid` to `public.users.id`, and appends `WHERE user_id = <resolved_id>` to every `SELECT`, `PATCH`, `PUT`, and `DELETE`.

#### Q6: *Why is SOS gated for logged-in members, yet the red helpline numbers (`112`, `110`, `999`) are still clickable for guests?*
* **What it does:** Guests can immediately tap `tel:` links for local police/emergency services, while interactive Live SOS sharing, trusted-contact dispatch, Global Quick SOS, and Fake Call prompt `Log In / Create Free Account` (`Option 2` soft gate).
* **Why it is like that (`ADR-006`):** Calling an emergency hotline must never sit behind a login wall. However, creating live streaming rooms on the server and loading personal emergency contacts require authenticated ownership to prevent anonymous spam and protect contact privacy.

#### Q7: *What happens technically when someone presses `Esc` twice quickly (Quick Exit)?*
* **What it does:** Keyboard listeners detect two `Escape` presses within `650 ms` (or a click on **Quick Exit**), wipe in-memory `ChatContext` messages, close modals/widgets, and navigate via `replace: true` to `/focus-notes` (a plain study/transit notes page).
* **Why it is like that:** Replacing the history entry prevents pressing browser "Back" from revealing sensitive pages, and clearing `ChatContext` ensures open AI safety questions are removed from memory immediately (`ADR-008`).

#### Q8: *Explain what "CSV formula injection neutralization" in `formatPcosLogsCsv` means.*
* **What it does:** When exporting symptom logs to `.csv`, `escapeCsvCell` checks if a text cell starts with `=`, `+`, `-`, `@`, `\t`, or `\r` (excluding valid negative numbers if applicable) and prepends `'`.
* **Why it is like that:** If a user enters a note starting with `=cmd|...` or `=HYPERLINK(...)`, spreadsheet tools like Excel or LibreOffice can interpret it as an active formula. Prefixing `'` forces spreadsheets to treat it purely as plain text.

---

### C. AI Assistant, Geolocation & Reliability

#### Q9: *How does the AI Assistant prevent prompt injection on regional phone numbers and handle slow responses?*
* **What it does:** Express exposes `POST /api/ai/chat/stream` using `@google/genai` with `gemini-3.5-flash-lite` primary and `gemini-4-hydrogen` (`ThinkingLevel.LOW`) failover, paired with `buildRegionInstruction()` and `sanitizeHistory()`.
* **Why it is like that (`ADR-005`):**
  1. Keeping `@google/genai` server-side keeps `GEMINI_API_KEY` invisible to browsers (checked by automated Test `#6`).
  2. Switching to `gemini-3.5-flash-lite` first + reusing the GenAI client cut streaming latency from `~17.5s` to `~4.2s`.
  3. The client only sends a region ID (`eu-de`, `uk`, etc.); Express maps it via a **strict whitelist** (`REGION_EMERGENCY_GUIDANCE`) so an attacker cannot inject a fake emergency phone number through request payloads (`Test #25`).
  4. `splitReplyAndFollowUps()` strips partial `<<FOLLOWUPS>>` markers mid-stream so raw JSON tags never flash in the UI.

#### Q10: *Why did `starredChats` sometimes show "Starred on this device only" and how does `userListStore` handle offline sync?*
* **What it does:** `createUserListStore` (`frontend/src/services/userListStore.js`) saves starred chats and AI checklists locally right away (`localStorage`) for instant UX, then syncs to Firestore `users/{uid}/starredChats` or `users/{uid}/checklists` when logged in.
* **Why it is like that (`ADR-004`):** First, Firestore rejects any object containing nested `undefined` keys, so `sanitizeFirestoreValue()` strips them recursively and queues offline items in `pendingUploads` to retry on login. Second, Firebase auth sessions are scoped per browser domain/origin—if a user opens a different preview URL or signs out, the app safely falls back to device-local storage and shows a clear sign-in / sync banner rather than losing data.

#### Q11: *How does Nearby Help find places when browser GPS fails (like inside embedded iframes) and avoid mixing regular hotels into Women-Only Stays?*
* **What it does:** `NearbyHelpExplorer` requests `watchPosition`, falls back to server IP city lookup (`GET /api/approx-location` via `ipwho.is` → `get.geojs.io`), opens manual search (`GET /api/geocode`), and queries Overpass + Nominatim (`GET /api/nearby-places`).
* **Why it is like that (`ADR-007`):** Embedded preview iframes frequently deny `navigator.geolocation` silently; server-side IP lookup plus manual city search ensures the map still centers meaningfully. For **Women-Only Stays** (`women_accommodation`), `classifyOsmPlace` explicitly requires verified female/women tags (`female=only`, `women=only`, `gender=female`, etc.) so standard mixed hotels are excluded (`Test #22`), paired with a direct Google Maps query fallback when OpenStreetMap lacks tagged venues nearby.

#### Q12: *Why did you configure `manualChunks` in `frontend/vite.config.js`?*
* **What it does:** Groups build chunks into `app-i18n`, `vendor-firebase`, `vendor-leaflet`, `vendor-react`, `vendor-icons`, and `vendor-misc`, raising Workbox `maximumFileSizeToCacheInBytes` to `4 MiB`.
* **Why it is like that (`ADR-008`):** Once the team expanded all guides, quizzes, and UI strings to **9 full languages** (including Gurmukhi Punjabi `pa`), the single monolithic JS bundle exceeded Workbox's default 2 MiB precache ceiling and halted production PWA builds. Manual chunking caches translations, map libs, and React cleanly while accelerating incremental page loads.
