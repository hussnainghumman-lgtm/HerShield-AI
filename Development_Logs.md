# HerShield AI — Development Logs (Day 1 to Running Production App)

**Project:** HerShield AI — Women's Safety, Health & Empowerment Platform  
**Repository:** [hussnainghumman-lgtm/HerShield-AI](https://github.com/hussnainghumman-lgtm/HerShield-AI)  
**Live App:** [https://hershieldai-315726698357.europe-west2.run.app/](https://hershieldai-315726698357.europe-west2.run.app/)  
**Timeline Covered:** Phase 1 Baseline through Phase 2 Final, Live SOS Persistence, Check-In Timer, Resilient Geolocation & Full UX Refresh (`17 December 2026`)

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
4. **Emergency SOS, Call Contact & Fake Call (`SOSButton.jsx`, `GlobalSosLauncher.jsx`, `FakeCallModal.jsx`, `EmergencyContactsPage.jsx`, `phoneUtils.js`):**
   - Added `phoneUtils.js` (`extractDialablePhone`, `buildSmsHref`, `buildMailtoHref`) enabling one-tap `tel:` dialing to primary/selected trusted contacts from both the SOS bar/drawer and Trusted Contacts cards, plus Single vs. All Contacts SMS/Email/Copy dispatch.
   - Added one-tap situation presets (*Walking Home*, *Check-In*, *Urgent Help*), a floating `GlobalSosLauncher` modal accessible across every non-decoy module, and a discreet `FakeCallModal` simulated incoming/active call screen with 5-second delay and optional Web Audio ringtone.
- **Updated Verification Status (14 December 2026):**
  - `npm test`: **24 / 24 passing** (`tests/app.test.js`, including `phoneUtils` & new SOS translation checks)
  - `npm run lint`: **Clean** (`eslint server.js lib frontend/src`)
  - `npm run build` / `compile_applet`: **Build succeeded**
  - Dev server HTTP check: `/`, updated components, and routes return `200`.

---

## Log Entry 6 — Member SOS Gate, Persistent AI ChatWidget, Interactive Education Quizzes & Final GitHub Sync (15–16 December 2026)
**Goal:** Restrict live SOS dispatch safely to signed-in members while preserving urgent emergency access for guests, integrate teammate floating AI assistant, checklist, and interactive quiz modules, and regenerate every diagram (including static PNGs) and documentation file for GitHub handover.

1. **Registered-Only SOS Soft Gate & Dashboard Cleanup (`SOSButton.jsx`, `GlobalSosLauncher.jsx`, `DashboardPage.jsx`, `HomePage.jsx`):**
   - Applied **Option 2** access gating: unauthenticated visitors see immediate `112`/`911`/`999` quick-dial links alongside a clear `Log In / Create Free Account` CTA before launching live SOS, Fake Call, or Global Quick SOS.
   - Removed the redundant Personal Check-In Status card from `DashboardPage.jsx` and kept team attribution (`Design By HSVATA`) visible on the Home hero.
   - Resolved dev-server PWA startup cleanly on port `3000`.
2. **Floating `"Ask AI"` ChatWidget, Checklists, Starred Chats & Urgency SOS (`ChatWidget.jsx`, `ChatContext.jsx`, `AssistantChatPanel.jsx`, `ChatMarkdown.jsx`, `userListStore.js`, `lib/aiChatUtils.js`):**
   - Merged persistent single `ChatProvider` state shared between `/assistant` and a floating `"Ask AI"` orb launcher (auto-hidden on `/assistant`, `/focus-notes`, and `/track/:sessionId`, and automatically wiped when Double-`Esc` Quick Exit navigates to `/focus-notes`).
   - Added whitelisted `REGION_EMERGENCY_GUIDANCE` prompt injection defense (`buildRegionInstruction`), `CHECKLIST_INSTRUCTION` rendering interactive `- [ ]` tick-off checklists inside replies, `splitFollowUps` extracting `<<FOLLOWUPS>>` chips cleanly during streaming, and multilingual `detectUrgentMessage()` surfacing inline `Call` + `Open SOS` links (`requestOpenSos()`).
   - Built hybrid Firestore + `localStorage` persistence (`createUserListStore`) for **Saved Checklists** (`users/{uid}/checklists` displayed and editable on Dashboard via `ChecklistCard.jsx` with `.txt` & XSS-safe HTML print export) and **Starred Chats** (`users/{uid}/starredChats`).
3. **Interactive Education Lessons, Quizzes & UI Components (`/education/:moduleId`, `EducationLessonPage.jsx`, `educationQuizzes.js`, `RevealCard.jsx`, `InfoDialog.jsx`, `ThemeToggle.jsx`):**
   - Upgraded `/education` with an SVG progress ring, 4 topic filters, and interactive multi-step lessons at `/education/:moduleId` ending in a translated `"What would you do?"` quiz across all 9 languages before earning badges (`hershield_edu_steps`, `hershield_edu_completed`).
4. **Gurmukhi Punjabi (`pa` / ਪੰਜਾਬੀ) as 9th Language (`translations.js`, `contentTranslations.js`, `detailTranslations.js`, `quizTranslations.js`, `voiceUtils.js`, `chatUtils.js`, `lib/aiChatUtils.js`):**
   - Added complete Gurmukhi Punjabi localization (498 UI keys, all safety guides, checklists, education modules & quizzes, women's health guides, `pa-IN` Web Speech locale, AI prompt language directive, urgent danger patterns, and checklist keyword triggers).
5. **Full Phase 2 Diagram Regeneration & GitHub Documentation Sync (`phase 2 diagrams/`, root `*.md`):**
   - Updated `HerShield_AI_Phase2_Diagrams.md`, `HerShield_AI_Phase2_Architecture.svg`, `HerShield_AI_Phase2_Polyglot_ERD.svg`, and `HerShield_AI_Phase2_System_Architecture.drawio`, then rendered and visually verified all 5 high-resolution (`2160px`-wide) PNGs (`System Architecture`, `Use Case`, `C4 Component`, `Data Flow`, `UML Sequence`) via headless Chromium.
   - Synchronized all 7 root documentation files (`README.md`, `Specifications.md`, `Development_Logs.md`, `Database_Design.md`, `Data_Pipeline.md`, `AI_Evaluation.md`, `HerShield_AI_Project_Progress_Report_Updated.md`).
- **Verification Status (Milestone Snapshot — 16 December 2026):**
  - `npm test`: **37 / 37 passing** (`tests/app.test.js`, covering AI checklist/follow-up/region/urgency, ChatWidget, checklist export, and 9-language education quiz assertions)
  - `npm run lint`: **Clean** (`eslint server.js lib frontend/src`)
  - `npm run build` / `compile_applet`: **Build succeeded** (`frontend/dist/` + Workbox PWA)

---

## Log Entry 7 — Full 9-Language `pa` Parity, Bundle Chunking, Separated Cycle & PCOS Option 1 & Publication-Grade Diagrams (16 December 2026)
**Goal:** Resolve Workbox PWA bundle overflow after merging extra translated guides/quizzes, complete all missing Gurmukhi Punjabi (`pa`) strings, separate **Cycle** and **PCOS** cleanly in both UI and Cloud SQL PostgreSQL, and elevate all Phase 2 diagrams and GitHub documentation to publication quality.

1. **Workbox PWA Chunking & Complete 9-Language `pa` Completion (`frontend/vite.config.js`, `translations.js`, `guideExtras.js`, `healthExtras.js`):**
   - Split the growing client bundle via `build.rollupOptions.output.manualChunks` (`app-i18n`, `vendor-firebase`, `vendor-leaflet`, `vendor-react`, `vendor-icons`, `vendor-misc`) and set `workbox.maximumFileSizeToCacheInBytes = 4 * 1024 * 1024` so Vite PWA precaching succeeds cleanly.
   - Completed all remaining Gurmukhi Punjabi (`pa`) translations in `translations.js` (`603/603` keys in parity with `en`), `guideExtras.js`, and `healthExtras.js`, expanding test validation to `46/46` tests.
2. **Separated `Cycle` & `PCOS` (Option 1 — Shared Table, Explicit Check Constraint & Composite Index):**
   - Replaced the combined `Cycle & PCOS` focus mode with separate **`Cycle`** and **`PCOS`** modes alongside `Perimenopause` and `Postpartum` in `src/db/schema.ts` (`pcos_logs_focus_mode_v2_check`, new composite index `pcos_logs_user_mode_date_idx` on `(user_id, focus_mode, log_date)`), `lib/pcosValidation.js` (normalizing legacy `"Cycle & PCOS"` → `"Cycle"`), `src/db/pcosLogs.ts`, and `GET /api/pcos-logs?focusMode=...`.
   - Migrated live Cloud SQL records (`UPDATE public.pcos_logs SET focus_mode = 'Cycle' WHERE focus_mode = 'Cycle & PCOS'`) and pushed the updated schema cleanly via Drizzle.
   - Updated `LogForm.jsx`, `TrendsPanel.jsx`, `HistoryList.jsx`, and `PcosTrackerPage.jsx` with tailored per-mode field ordering, an `All modes | Cycle | PCOS | Perimenopause | Postpartum` filter bar, entry mode badges, and localized `Mode` column in printable doctor reports.
3. **Publication-Grade Phase 2 Diagrams & Full GitHub Sync (`phase 2 diagrams/`, root `*.md`):**
   - Redesigned `HerShield_AI_Phase2_Polyglot_ERD.svg` (crisp `PK`/`FK`/`UQ`/`IDX` badges, crow's-foot connectors, shadow cards, footer legend, separated 4-mode PostgreSQL CHECK & composite index) and `HerShield_AI_Phase2_Architecture.svg` (modular pills, 9-lang `pa`, 7-region whitelist, Workbox chunked PWA).
   - Fixed connector gutter routing in the Data Flow & C4 diagrams and regenerated all **6** high-resolution (`2160px`-wide) PNGs (`System Architecture`, `Polyglot ERD`, `Use Case`, `UML Sequence`, `Data Flow`, `C4 Component`), `.drawio`, and Mermaid `HerShield_AI_Phase2_Diagrams.md`, visually verified via `view_file`.
- **Verification Status (16 December 2026 Snapshot):**
  - `npm test`: **46 / 46 passing** (`tests/app.test.js`)
  - `npm run lint`: **Clean** (`eslint server.js lib frontend/src`)
  - `npm run build` / `compile_applet`: **Build succeeded** (`frontend/dist/` + chunked Workbox PWA)
  - Visual PNG QA: All 6 `2160px` PNG diagrams inspected with zero clipping or overlapping labels.

---

## Log Entry 8 — Live SOS Persistence, Check-In Timer, Resilient GPS Fallback, Guided Tour & Firestore Starred Sync Fix (16–17 December 2026)
**Goal:** Keep live SOS streams running reliably across navigation/refreshes, add an app-wide safety Check-In Timer, eliminate GPS dead-ends inside embedded previews, resolve Firestore `starredChats` sync edge cases, refresh the Dashboard & Home narrative (`"A safer route, in 4 steps"`), and standardize all SOS labels and GitHub diagrams.

1. **Firestore `starredChats` & `checklists` Nested-Value Sync Fix (`frontend/src/utils/userListStore.js`):**
   - Added `sanitizeFirestoreValue()` to strip `undefined` nested fields cleanly before Firestore writes, queued failed/offline writes into `pendingUploads` for automatic retry upon login, and surfaced real sync status warnings when Firestore rejects or drops offline saves.
2. **Global `SosLiveKeeper`, Same-Link Extension & `CheckInWatcher` (`SosLiveKeeper.jsx`, `sosLiveStore.js`, `CheckInWatcher.jsx`, `checkInStore.js`, `server.js`, `lib/liveLocationStore.js`):**
   - Added `POST /api/live-share/:sessionId/extend` (`extendLiveRoom`, extendable up to `120 min` ahead on the exact same tracking URL) and mounted app-wide `SosLiveKeeper` so active SOS live streams survive page switches and browser reloads.
   - Added `CheckInWatcher` + `HomeExtras.jsx` (`CheckInTimer`, `YourSpace`, `TipOfTheDay`) with start/extend/clear countdown alerts across all pages and instant overdue **`Open SOS`** escalation.
3. **Resilient Geolocation, Reverse Geocode & Iframe Fallback (`server.js`, `lib/nearbyPlacesUtils.js`, `NearbyHelpExplorer.jsx`):**
   - Added `GET /api/reverse-geocode` (`formatShortAddress()`) for concise street + city badges and `GET /api/approx-location` (IP geolocation via `ipwho.is` → `get.geojs.io` with `10m` cache) plus auto-expanded manual search and an **Open in New Tab** link when browser GPS is unavailable in embedded iframes.
4. **Home Flow Refresh, First-Visit Tour & Checklist Sidebar (`HomePage.jsx`, `FlowBands.jsx`, `HeroChatDemo.jsx`, `HeroToasts.jsx`, `FirstVisitTour.jsx`, `ChecklistSidebar.jsx`, `DashboardLayout.jsx`, `DashboardPage.jsx`, `Reveal.jsx`):**
   - Replaced `"A safer evening, in 4 steps"` copy cleanly with **`"A safer route, in 4 steps"`** across all 9 translations, introduced an interactive **First-Visit Tour**, added slide-out `ChecklistSidebar` quick access, and redesigned the Member Dashboard with unified status cards (`DashboardLayout.jsx`).
5. **Standardized `"SOS"` Naming, Diagram Regeneration & Full GitHub Sync (`phase 2 diagrams/`, root `*.md`):**
   - Standardized every doc, diagram source, and asset to `"SOS"`, regenerated all Phase 2 SVG/Draw.io/Mermaid sources and **6** `2160px`-wide PNG diagrams (`@resvg/resvg-js` with `Noto Sans`), and visually verified every PNG via `view_file`.
- **Final Verification Status (17 December 2026):**
  - `npm test`: **49 / 49 passing** (`tests/app.test.js`, adding #47 `formatShortAddress`, #48 same-link live-share `/extend`, #49 check-in timer lifecycle)
  - `npm run lint`: **Clean** (`eslint server.js lib frontend/src`)
  - `npm run build` / `compile_applet`: **Build succeeded** (`frontend/dist/` + chunked Workbox PWA)
