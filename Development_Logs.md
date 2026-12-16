# HerShield AI — Development Logs (Day 1 to Running Production App)

**Project:** HerShield AI — Women's Safety, Health & Empowerment Platform  
**Repository:** [hussnainghumman-lgtm/HerShield-AI](https://github.com/hussnainghumman-lgtm/HerShield-AI)  
**Live App:** [https://hershieldai-315726698357.europe-west2.run.app/](https://hershieldai-315726698357.europe-west2.run.app/)  
**Timeline Covered:** Phase 1 Baseline through Phase 2 Final & UI/SOS Polish (`14 December 2026`)

---

## Log Entry 1 — Phase 1: Foundation, Unified Server & Core Safety MVP
**Goal:** Establish a running full-stack web application with authentication, owner-isolated emergency contacts, curated safety education, AI guidance, and privacy exit controls.

- **Application Shell & Server (`server.js`, `frontend/`):**
  - Scaffolded a single-origin Node.js + Express 5 + React 18 + Vite 5 + Tailwind CSS application listening on port `3000`.
  - Set `metadata.json` permissions (`geolocation`, `microphone`) and server-side Gemini capability flags.
- **Firebase Auth & Cloud Firestore (`frontend/src/firebase/config.js`, `AuthContext.jsx`, `contactsService.js`):**
  - Connected Firebase Authentication (Register, Login, Password Reset) and Cloud Firestore (`hershield-ai-80fbc`).
  - Modeled `users/{uid}` safety profile status (`Safe` / `Needs Check-In`) and `users/{uid}/contacts/{contactId}` with atomic `writeBatch` updates for primary-contact selection.
- **Core Pages & Safety Features:**
  - Built **Home + One-Tap Emergency SOS** (`/`, `SOSButton.jsx`), **Safety Resources** (10 guides, `/resources`), **Education** (8 modules incl. self-defence & women's rights, `/education`), **Women's Health Hub** (8 guides, `/health`), **Member Dashboard** (`/dashboard`), **Trusted Contacts** (`/contacts`), and **Double-`Esc` Quick Exit** (`/focus-notes`).
  - Built `/api/ai/chat` backed by `@google/genai` keeping `GEMINI_API_KEY` server-side only.
- **Demo Dataset & Baseline Diagrams:**
  - Created `scripts/seedFictionalUsers.js` (`--dry-run`, batch `auth.importUsers()`, `--cleanup`) generating 100 unique schema-valid users and 200 contacts.
  - Exported Phase 1 baseline architecture, DFD, C4, Use Case, and Sequence diagrams into `phase 1 diagrams/`.

---

## Log Entry 2 — Phase 2 Core: Polyglot Cloud SQL, Geolocation Maps, 8-Language i18n & PWA
**Goal:** Introduce relational clinical tracking (3NF), real-time GPS sharing without storing travel history on disk, open mapping/routing, multi-language accessibility, and offline PWA resilience.

- **Google Cloud SQL PostgreSQL + Drizzle ORM (`src/db/`):**
  - Provisioned PostgreSQL in `europe-west2` and configured Drizzle ORM (`src/db/index.ts`, `src/db/schema.ts`, `src/db/drizzle.config.ts`).
  - Created 3NF tables `public.users` (`id`, `uid` unique, `email`, `created_at`) and `public.pcos_logs` (`user_id` FK `ON DELETE CASCADE`, `(user_id, log_date)` index, domain `CHECK` constraints).
  - Implemented `src/middleware/auth.ts` (`requireAuth`) verifying Firebase ID tokens via `firebase-admin` before every SQL operation in `src/db/pcosLogs.ts`.
  - Built `lib/pcosValidation.js` ensuring explicit numeric `0` values remain distinct from skipped `null` values across KPIs and 4 custom SVG charts (`PcosCharts.jsx`), plus `@media print` doctor report formatting.
- **Ephemeral Live Location Sharing & OSM Mapping (`lib/liveLocationStore.js`, `lib/nearbyPlacesUtils.js`, `lib/routeUtils.js`):**
  - Implemented RAM-only live location rooms (`POST /api/live-share`, SSE `GET /api/live-share/:id/stream`, `X-Host-Token` updates/stop, 5–60 min TTL cleanup).
  - Added Leaflet interactive maps (`NearbyHelpExplorer.jsx`, `LocationSharingPage.jsx`, `TrackLocationPage.jsx`) backed by Overpass API mirror failover, Nominatim geocoding fallback, and OSRM walking routes with geodesic fallback.
- **Unified AI Streaming, 8 Languages & PWA:**
  - Added SSE AI streaming (`POST /api/ai/chat/stream`), model failover (`gemini-4-hydrogen` → `gemini-3.5-flash-lite`), and 8-language Web Speech API Voice-to-Text (`voiceUtils.js`).
  - Implemented 8-language translation tables (`en`, `de`, `fr`, `es`, `ar` RTL, `ur` RTL, `hi`, `zh`) and Workbox offline PWA (`vite-plugin-pwa`).

---

## Log Entry 3 — Phase 2 Final Upgrades (9–10 December 2026)
**Goal:** Expand clinical versatility, strengthen urgent emergency clarity, add offline safety continuity, and improve daily usability.

1. **Multi-Stage Women's Symptom Tracker (`PcosTrackerPage.jsx`, `schema.ts`, `pcosValidation.js`):**
   - Renamed surface labels to **Women's Symptom Tracker**, added `menstrual_flow` (`None`, `Spotting`, `Light`, `Medium`, `Heavy`) and `focus_mode` (`Cycle & PCOS`, `Perimenopause`, `Postpartum`) to PostgreSQL + Drizzle + printable doctor reports.
2. **Immediate Danger Callout (`ImmediateDangerCallout.jsx`, `SafetyBanner.jsx`):**
   - Highlighted `112 (Emergency) / 110 (Police)` (and regional equivalents) in a high-contrast red callout with direct `tel:` dial links on Home/SOS and Live Tracking pages.
3. **Women-Only Stays & Google Maps Fallback (`nearbyPlacesUtils.js`, `NearbyHelpExplorer.jsx`):**
   - Added `women_accommodation` discovery using strict Overpass/Nominatim rules (`female=only`/`women=only`/`frauenhotel`/verified tags) that exclude generic mixed hotels, paired with a quick **Search Google Maps** fallback button.
4. **Inline Editing, Formula-Safe CSV & Offline Safety Storage (`offlineSafetyStorage.js`, `contactsService.js`):**
   - Added `PATCH` / `PUT /api/pcos-logs/:id` for inline editing of logged entries and `formatPcosLogsCsv` with CRLF formatting and formula-injection neutralization (`^[=+\-@\t\r]`).
   - Added automatic `localStorage` caching for trusted contacts (`hershield_cached_contacts_{uid}`) and offline **Saved Safe Places** bookmarks (`hershield_saved_places_{scope}`).
5. **Dark Mode, Compact Mobile Header & Responsive Navbar Fix (`RegionContext.jsx`, `Navbar.jsx`):**
   - Added persistent Light / Dark Night Mode (`darkMode: "class"`), compacted the mobile top header, and resolved a desktop `lg`–`xl` layout overflow where the **Sign Out** button clipped at the right edge on split-screen/laptop widths.

---

## Log Entry 4 — Documentation Sync, Hygiene & Verification (10–11 December 2026)
**Goal:** Synchronize GitHub documentation, architecture/ERD diagrams, CI hygiene, and handover reports for final submission and push.

- Updated `phase 2 diagrams/` source diagrams (`HerShield_AI_Phase2_Diagrams.md`, `HerShield_AI_Phase2_Polyglot_ERD.svg`, `HerShield_AI_Phase2_Architecture.svg`, `HerShield_AI_Phase2_System_Architecture.drawio`) and validated XML well-formedness.
- Updated `README.md` (removed `(Compulsory)` heading tags, fixed anchors, added **Mobile & App Store Roadmap: PWA → Capacitor** and **AI-Powered App Development & Academic Transparency**) and `HerShield_AI_Project_Progress_Report_Updated.md` (synced to 11 Dec with Methodology Transparency section).
- Created dedicated engineering documentation suite at the repository root (`Specifications.md`, `AI_Evaluation.md`, `Development_Logs.md`, `Database_Design.md`, `Data_Pipeline.md`).
- Excluded `dev-dist/` in `.gitignore` alongside `.env*`, `node_modules/`, `dist/`, and `firebase-applet-config.json`.
- Fixed `Navbar.jsx` responsive spacing across `lg`–`2xl` widths so **Sign Out** stays cleanly inside the header, and optimized `/api/ai/chat/stream` (`gemini-3.5-flash-lite` primary, `ThinkingLevel.LOW` fallback, cached client, and concise formatting), cutting total response time from ~17.5s to ~4.2s.
- **Final Verification Status (as of 11 December):**
  - `npm test`: **23 / 23 passing** (`tests/app.test.js`)
  - `npm run lint`: **Clean** (`eslint server.js lib frontend/src`)
  - `npm run build` / `compile_applet`: **Build succeeded**
  - Live HTTP smoke check: `/`, `/api/health`, core modules return `200`; unauthenticated `PATCH /api/pcos-logs/1` returns `401 Unauthorized`.

---

## Log Entry 5 — Brand Identity, Module Artwork System, AI Conciseness & SOS Upgrade (11–14 December 2026)
**Goal:** Unify brand visuals across PWA/web, apply topic-matched dark-glass artwork cards across all modules, tighten AI Assistant responses, and expand Emergency SOS with one-tap contact calling, global reach, and Fake Call protection.

1. **Brand Logo, Purple PWA Theme & Route Scroll Reset (`App.jsx`, `vite.config.js`, `index.html`, `public/`):**
   - Integrated the custom HerShield-AI shield icon with a matching lavender/purple palette across navbar branding and PWA manifest icons (`#6D28D9` theme color).
   - Fixed route navigation scroll position by resetting scroll to top (`window.scrollTo(0, 0)`) on pathname/search transitions.
2. **Full-Card Module Artwork & Navigation Backdrop (`ModuleArtworkCard.jsx`, `pillarImages.js`, `Navbar.jsx`, `index.css`):**
   - Built a reusable `ModuleArtworkCard` component and `getArtworkForTopic()` matcher pairing 5 bespoke 4:3 illustrations with soft dark-navy contrast scrims and print-safe resets (`print:hidden` overlays for clean doctor PDF printing).
   - Upgraded inner content cards, forms, checklists, chat panels, KPIs, and SVG charts across Safety Resources, Education, Women's Health, Symptom Tracker, AI Assistant, Trusted Contacts, Nearby Help, Live Tracking, and Dashboard workspace—keeping `/focus-notes` Quick Exit intentionally plain.
   - Strengthened primary top-bar navigation (`Home`, `Safety Resources`, `Education`, `Women's Health`, `AI Assistant`) with bold typography and an active underline indicator over a lavender-indigo frosted glass header and subtle light/dark `.hershield-canvas` background.
3. **Concise AI Assistant Prompts & Greetings (`lib/aiChatUtils.js`, `AiAssistantPage.jsx`, `translations.js`):**
   - Updated `UNIFIED_ASSISTANT_INSTRUCTION` and 8-language `aiGreeting` strings so greetings and routine messages remain direct and brief without appending `*Reminder:*` footers, while keeping `112`/`911`/`999` emergency guidance active whenever urgent danger is reported.
4. **Emergency SOS 2.0, Call Contact & Fake Call (`SOSButton.jsx`, `GlobalSosLauncher.jsx`, `FakeCallModal.jsx`, `EmergencyContactsPage.jsx`, `phoneUtils.js`):**
   - Added `phoneUtils.js` (`extractDialablePhone`, `buildSmsHref`, `buildMailtoHref`) enabling one-tap `tel:` dialing to primary/selected trusted contacts from both the SOS bar/drawer and Trusted Contacts cards, plus Single vs. All Contacts SMS/Email/Copy dispatch.
   - Added one-tap situation presets (*Walking Home*, *Check-In*, *Urgent Help*), a floating `GlobalSosLauncher` modal accessible across every non-decoy module, and a discreet `FakeCallModal` simulated incoming/active call screen with 5-second delay and optional Web Audio ringtone.
- **Updated Verification Status (14 December 2026):**
  - `npm test`: **24 / 24 passing** (`tests/app.test.js`, including `phoneUtils` & new SOS translation checks)
  - `npm run lint`: **Clean** (`eslint server.js lib frontend/src`)
  - `npm run build` / `compile_applet`: **Build succeeded**
  - Dev server HTTP check: `/`, updated components, and routes return `200`.

---

## Log Entry 6 — Code Review Fixes: Contact Dialling & Live Share Eviction (16 December 2026)
**Goal:** Review safety-critical helpers and fix bugs that could stop an emergency call or leave a viewer watching a stale location.

1. **Trusted contact dialling (`frontend/src/utils/phoneUtils.js`):**
   - `extractDialablePhone` kept the German trunk `(0)` after the country code, so `+49 (0)170 1234567` became the undiallable `+4901701234567`. It now drops `(0)` and returns `+491701234567`.
   - A note with two numbers (`0176 1234567, home 06221 12345`) was joined into one long, invalid number. It now returns the first number; `,` `;` `|` ` / ` `or` and `oder` separate numbers.
2. **Live location sharing (`lib/liveLocationStore.js`):**
   - When the store was full, the oldest session was removed without notifying its viewers, so their tracking page kept showing the last location as if it were live and the SSE stream stayed open. Removal now sends an `ended` event with reason `evicted`, through the same `endRoom` helper used for expiry.
- **Verification (16 December 2026):**
  - `npm test`: **38 / 38 passing**, including new regression tests for both fixes (the eviction test fails on the previous code).
  - `npm run lint`: **Clean**
  - `npm run build`: **Build succeeded**
