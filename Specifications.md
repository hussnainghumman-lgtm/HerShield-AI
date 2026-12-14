# HerShield AI — System Specifications & Prompt History

**Project:** HerShield AI — Women's Safety, Health & Empowerment Platform  
**Repository:** [hussnainghumman-lgtm/HerShield-AI](https://github.com/hussnainghumman-lgtm/HerShield-AI)  
**Live App:** [https://hershieldai-315726698357.europe-west2.run.app/](https://hershieldai-315726698357.europe-west2.run.app/)  
**Date Updated:** 14 December 2026

---

## 1. Functional Specifications

### 1.1 Public Safety, Emergency SOS & Navigation
- **Immediate Danger Banner & Callout:** Region-aware emergency banner (`SafetyBanner.jsx`) and high-visibility red Immediate Danger callout (`ImmediateDangerCallout.jsx`) displaying regional numbers (`112 (Emergency) / 110 (Police)` for Germany & EU, plus UK, US/CA, Pakistan, and International presets) with direct `tel:` links.
- **Upgraded Emergency SOS & Call Emergency Contact (`SOSButton.jsx`, `phoneUtils.js`):** Captures GPS coordinates, starts an ephemeral 30-minute live tracking session (`/track/:sessionId`), attaches trusted contacts (Firestore when online, `localStorage` cache when offline), provides one-tap **`tel:` Call** buttons for primary/selected contacts, supports **Single vs. All Contacts** recipient dispatch (`sms:num1,num2`, multi-recipient `mailto:`, Copy/Share), includes one-tap **Preset Quick Messages** (*Walking Home*, *Check-In*, *Urgent Help*) alongside 8-language Voice-to-Text dictation, and dispatches alerts via **Share Now**, **WhatsApp**, **SMS**, **Email**, or **Copy Alert**.
- **Global Quick SOS & Discreet Fake Call (`GlobalSosLauncher.jsx`, `FakeCallModal.jsx`):** Floating bottom-right `SOS` launcher accessible across every non-decoy module opening the active SOS workspace in a modal, paired with a one-tap **Fake Call** simulated incoming/active call overlay (caller presets, optional 5-second delay, synthesized Web Audio ringtone + mute toggle, live call timer).
- **Interactive Nearby Help & Women-Only Stays (`NearbyHelpExplorer.jsx`, `/location`):** Displays live `watchPosition` location and manual city/postcode lookup (`/api/geocode`) on a Leaflet map, filtering nearby **Police Stations**, **Hospitals**, **Pharmacies**, **Women's Support Centres**, and **Women-Only Stays** (`women_accommodation`) with OSRM walking routes (`/api/route`), a direct **Google Maps Women-Only Stays** fallback link, and offline **Saved Safe Places** bookmarks.
- **Ephemeral Live Location Sharing (`/track/:sessionId`):** Streams real-time coordinate updates over Server-Sent Events (SSE) until stopped via `X-Host-Token` or automatic TTL expiry (5–60 minutes, default 30 minutes).
- **Quick Exit Privacy Decoy (`/focus-notes`):** Pressing `Esc` twice within `650 ms` or clicking **Quick Exit** replaces the active browser history entry with a neutral `"Daily Study & Transit Notes"` screen.

### 1.2 Member & Clinical Health Modules
- **Authentication & Dashboard (`/register`, `/login`, `/dashboard`):** Email/password registration, sign-in, password reset via Firebase Auth, and member safety overview (`Safe` / `Needs Check-In`).
- **Trusted Contacts Network (`/contacts`):** User-scoped Firestore CRUD (`users/{uid}/contacts/{contactId}`) with atomic `writeBatch` primary-contact assignment, one-tap **`tel:` Call** buttons directly on saved contact cards, and automatic `localStorage` offline caching.
- **Women's Symptom Tracker & Doctor Reports (`/health/pcos-tracker`):** PostgreSQL-backed symptom logging supporting:
  - Three selectable **Focus Modes:** `Cycle & PCOS`, `Perimenopause`, and `Postpartum`.
  - **Menstrual Flow:** `None`, `Spotting`, `Light`, `Medium`, `Heavy`.
  - Numeric metrics (`cycle_day`, `pain_level`, `fatigue_level`, `acne_severity`, `sleep_hours`) preserving explicit `0` distinctly from skipped `null`.
  - Date-range filtering, **inline row editing (`PATCH` / `PUT /api/pcos-logs/:id`)**, sample data seeding, 5 KPIs, 4 localized SVG analytics charts inside print-safe cards, **Copy Visit Summary**, **formula-safe CSV export**, and **One-Click Printable / PDF Doctor Report**.

### 1.3 Knowledge, AI Assistant, Visual System & Accessibility
- **Unified AI Safety Assistant (`/assistant`):** Single continuous SSE streaming Gemini conversation (`/api/ai/chat/stream`) tuned for concise greetings and direct answers (reserving `112`/`911`/`999` advisories for urgent danger situations rather than appending `*Reminder:*` footers to routine turns), with 4 topic starter packs (*Personal Safety*, *Digital Privacy*, *Wellness Visit Prep*, *Bystander & Reporting*), 8-language Voice-to-Text input, model failover, copy reply, and `.txt` export.
- **Educational & Wellness Portals (`/resources`, `/education`, `/health`):** 10 Safety Guides, 8 Education Modules (including Self-Defence & Women's Rights), and 8 Women's Health guides with local bookmarks and progress tracking.
- **Cohesive Artwork Card System, Purple PWA Theme & Navigation (`ModuleArtworkCard.jsx`, `Navbar.jsx`, `index.css`):** Full-card topic-matched dark-navy background artwork with soft contrast scrims across module headers and content cards, bold primary navigation typography on a translucent lavender-indigo glass header, ambient light/dark page canvas, scroll-to-top restoration on route change, custom purple-themed HerShield-AI icons/PWA (`#6D28D9`), 8-language RTL support, and Light/Dark Night Mode.

---

## 2. Non-Functional Specifications

| Requirement Area | Specification |
|---|---|
| **Security & Isolation** | Server-only secrets (`GEMINI_API_KEY`, PostgreSQL credentials); Firebase ID token verification (`requireAuth`) on every `/api/pcos-logs*` route; Firestore owner-only security rules; zero unsafe DOM injection (`innerHTML` / `eval`); CSV formula-prefix neutralization (`^[=+\-@\t\r]`). |
| **Privacy by Design** | Live SOS GPS rooms live strictly in bounded server RAM (`500` rooms max, 5–60 min TTL) with timing-safe `hostToken` checks and zero database persistence. |
| **Performance & Resilience** | Sliding-window per-IP rate limiters (`20/min` AI, `30/min` OSM/OSRM, `60/min` symptom logs, `120/min` live share); server TTL caches (`180s` nearby places, `300s` walking routes, `600s` geocoder); Workbox PWA precache + `localStorage` offline fallbacks. |
| **Responsive UI & Accessibility** | Compact mobile header (`SafetyBanner` + `Navbar`), zero right-edge button overflow across tablet/split-pane/desktop widths (`lg`–`2xl`), keyboard Quick Exit (`2x Esc`), `@media print` report formatting, and RTL mirroring. |
| **Quality Assurance** | `24/24` automated Node tests (`npm test`), clean ESLint v10 (`npm run lint`), production Vite PWA build (`npm run build`), and GitHub Actions CI (`.github/workflows/ci.yml`). |

---

## 3. Chronological Prompt History Issued to Build the App

> **Transparency Note:** Prompts from **Phase 1** and early **Phase 2** occurred prior to the final active conversation window and are summarized from the committed Phase 1/Phase 2 codebase, diagrams, and progress documentation. All prompts from the **Phase 2 Final** window onward (9–11 December 2026) are recorded verbatim as issued.

### Phase 1 — Initial Foundation & Core Platform (Baseline Release)
1. **Initial Platform Build Prompt (Reconstructed from Phase 1 Artefacts):** Build **HerShield AI**, a privacy-first Women's Safety, Education & Empowerment web platform using React, Vite, Tailwind CSS, Express, Firebase Authentication, Cloud Firestore, and Gemini AI—featuring One-Tap Emergency SOS, Trusted Contacts (`users/{uid}/contacts`), 10 Safety Resources, 8 Education Modules, Women's Health Hub, Quick Exit decoy screen (`Esc` twice -> `/focus-notes`), 100-user fictional demo seed script, and Phase 1 architecture/UML diagrams.

### Phase 2 — Polyglot Cloud SQL, Geolocation, Multi-Language & PWA
2. **Polyglot Database & Clinical Tracker Prompt (Reconstructed from Phase 2 Artefacts):** Upgrade the platform with Google Cloud SQL (PostgreSQL + Drizzle ORM) implementing a normalized 3NF schema (`users` and `pcos_logs`) authenticated via Firebase Admin Bearer tokens, distinguishing explicit `0` from `null`, plus interactive SVG symptom analytics and printable clinician reports.
3. **Real-Time Location, Maps, 8-Language i18n, Voice & PWA Prompt (Reconstructed from Phase 2 Artefacts):** Add continuous GPS live tracking (`/track/:sessionId` SSE rooms in ephemeral memory), Leaflet + OpenStreetMap Overpass/Nominatim nearby help & OSRM walking routes, 8-language localization with RTL (`ar`, `ur`), Voice-to-Text dictation, unified streaming Gemini AI chat with failover, and Workbox PWA offline support.

### Phase 2 Final — Iterative Refinements, Verification & Documentation (Verbatim Recorded Prompts)
4. *"Best Future Upgrade (After This Push): Instead of building a separate tracker page, the cleanest v2 improvement is simply adding Menstrual Flow (None / Spotting / Light / Medium / Heavy) and Focus Mode (Cycle & PCOS / Perimenopause / Postpartum) directly into your existing tracker so everything stays in one printable doctor report. can you do this now"*
5. *"can i publish now?"*
6. *"In immediate danger (Germany & EU), call 112 (Emergency) / 110 (Police) directly. can you make it more visible or highlighted? what do you think"*
7. *"in near by help can we add women only hotel or accomodation on map?"*
8. *"Open PCOS Symptom Tracker. can we modify this as we are using multiple symptom tracker?"*
9. *"what do you think we can improve?"*
10. *"implement 2 3 4 and 5"* *(Added inline symptom entry editing via `PATCH`/`PUT` + formula-safe CSV export, offline Trusted Contacts cache + offline Saved Safe Places bookmarks, Google Maps search fallback for Women-Only Stays, and Light/Dark Night Mode + compacted mobile header.)*
11. *"is there any diagram changed or readme or project report so i can push to github at once?"*
12. *"can you update this plus create a clean Markdown project-report summary you can copy into your .doc in progress report?"*
13. *"yes please make it professional level"*
14. *"can i push now?"* *(Verified workspace and excluded `dev-dist/` in `.gitignore`.)*
15. *"the sign out is going little bit outside cant see it properly"* *(Fixed responsive `Navbar.jsx` sizing across `lg`/`xl`/`2xl` viewports so Sign Out stays inside the header.)*
16. *"what about app development?"*
17. *"what do you suggest?"*
18. *"If you'd like, I can add a brief Mobile & Store Deployment Roadmap (PWA → Capacitor) section to your README.md and progress report — do this part"*
19. *"i think i save the old readme file can you update in in this push and re move the compulsory word from readme headings"*
20. *"Looking at the progress we have made so far on this app, I want you to create the following md files. Specifications (here include all prompts that I have issued to you to develop the app), AI evaluation (here include how long the prompt run, the strengths and areas of improvement), Development logs (how we started from day 1 until fully achieveing a running app), database design, and data pipeline."*
21. *"why my ai assistant response is too slow?"* → *"yes"* *(Benchmarked live latency and optimized `/api/ai/chat/stream` with `gemini-3.5-flash-lite` primary, `ThinkingLevel.LOW` on `gemini-4-hydrogen` fallback, cached Gemini client, concise default system prompt, and instant hiding of the `"Thinking..."` bubble on stream start, cutting total time from ~17.5s to ~4.2s.)*
22. *"AI-powered App Development — what is this and how it is related to my project?"*
23. *"do we need to mentation it on our reports or files in github? what do you think"*
24. *"yes and see where can we have to update on other files or reports"* *(Added AI-Powered App Development & Academic Transparency sections and synchronized dates/milestones across `README.md`, `HerShield_AI_Project_Progress_Report_Updated.md`, `Specifications.md`, and `Development_Logs.md`.)*
25. *"AI-powered App Development / Mobile and web development / In an enterprise, it would be creating downstream applications. what is this and how it is related to my project?"*
26. *"is there something new to mention in our files or report from last push to github?"*
27. *"yes do it and see if anything else we can update"* *(Added explicit enterprise downstream-application framing to `README.md` & `HerShield_AI_Project_Progress_Report_Updated.md`, and synced the updated Gemini model failover order in `HerShield_AI_Phase2_Architecture.svg` and `HerShield_AI_Phase2_System_Architecture.drawio`.)*

### Phase 2 Polish — Brand Identity, Artwork System & SOS Upgrades (11–14 December 2026)
28. *"i want to use this? can we do it"* + *"match the background of logo with purple theme"* *(Integrated the custom HerShield-AI shield logo with a matching lavender/purple theme across the navbar, favicon, and PWA icon set.)*
29. *"why if i open a page it opened the middle of page not from start? why its like that"* *(Added automatic scroll-to-top restoration on route navigation in `App.jsx`.)*
30. *"can i only changes the colour of PWA?"* + *"more like attractive and eye catching colour"* *(Updated the PWA manifest theme and splash/status colors to vibrant brand purple `#6D28D9`.)*
31. *"can you add background picture related to these modules so it looks more interactive? what do you suggest?"* + *"full-card background artwork with a soft contrast overlay. i think its batter idea"* *(Generated bespoke module illustrations and applied full-card artwork + soft contrast overlays to Home pillar cards and module banners.)*
32. *"can you apply similar in side the modules as well?"* + *"behind these as well on every module and make it more attractive"* *(Built `ModuleArtworkCard.jsx` and `getArtworkForTopic()` in `pillarImages.js` and rolled out topic-matched artwork cards across Safety Resources, Education, Women's Health, Symptom Tracker KPIs/forms/charts, AI Assistant chat, Trusted Contacts, Nearby Help, Live Tracking, and Dashboard workspace.)*
33. *"Home / Safety Resources / Education / Women's Health / AI Assistant — can you make these little bit bold and do some changes on background to look more attractive?"* *(Upgraded top navigation links to bold/semibold with active underline accents, added a frosted lavender-indigo glass header, and applied an ambient light/dark `.hershield-canvas` backdrop.)*
34. *"can you make this message short and to the point remove the reminder?"* *(Shortened 8-language `aiGreeting` strings and updated `UNIFIED_ASSISTANT_INSTRUCTION` so greetings and routine replies stay concise without unsolicited `*Reminder:*` footers, while keeping `112`/`911`/`999` guidance strictly for urgent danger.)*
35. *"how can we improve sos and i also want to add call to emergency contact option? what do you suggest?"* + *"Safety Walk Timer (Auto-Prompt)... i dont want this you can implement all other changes"* *(Added one-tap `tel:` Call Contact buttons in SOS and Trusted Contacts, dark-glass SOS styling, Global Quick SOS launcher across every module, Single vs. All Contacts mode, Walking Home / Check-In / Urgent Help presets, and the discreet Fake Call deterrent screen with unit tests in `tests/app.test.js`.)*
36. *"can you update the documents for changes in github if there is any change in our readme or any other md file?"* *(Synchronized all repository `.md` documentation with the 14 Dec codebase and `24/24` passing tests.)*
