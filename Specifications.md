# HerShield AI — System Specifications & Prompt History

**Project:** HerShield AI — Women's Safety, Health & Empowerment Platform  
**Repository:** [hussnainghumman-lgtm/HerShield-AI](https://github.com/hussnainghumman-lgtm/HerShield-AI)  
**Live App:** [https://hershieldai-315726698357.europe-west2.run.app/](https://hershieldai-315726698357.europe-west2.run.app/)  
**Date Updated:** 16 December 2026

---

## 1. Functional Specifications

#### 1.1 Public Safety, Member-Gated SOS 2.0 & Navigation
- **Immediate Danger Banner & Callout:** Region-aware emergency banner (`SafetyBanner.jsx`) and high-visibility red Immediate Danger callout (`ImmediateDangerCallout.jsx`) displaying regional numbers (`112 (Emergency) / 110 (Police)` for Germany & EU, plus UK, US/CA, Pakistan, and International presets) with direct `tel:` links always accessible to both guests and members.
- **Registered-Only Emergency SOS 2.0 & Call Emergency Contact (`SOSButton.jsx`, `phoneUtils.js`):** Member-gated soft lock (`Option 2`): unauthenticated guests receive immediate `112`/`911`/`999` quick-dial access paired with a `Log In / Create Free Account` prompt; signed-in members unlock GPS capture, ephemeral 30-minute Live Track Link (`/track/:sessionId`), trusted contacts dispatch (Firestore when online, `localStorage` cache when offline), one-tap **`tel:` Call** buttons, **Single vs. All Contacts** alerting (`sms:num1,num2`, multi-recipient `mailto:`, Copy/Share), **Preset Quick Messages** (*Walking Home*, *Check-In*, *Urgent Help*), and 9-language Voice-to-Text dictation.
- **Global Quick SOS & Discreet Fake Call (`GlobalSosLauncher.jsx`, `FakeCallModal.jsx`):** Floating bottom-right `SOS` launcher accessible across every non-decoy module (respecting the member SOS soft gate and exposing `requestOpenSos()` for AI urgent handoffs), paired with a one-tap **Fake Call** simulated incoming/active call overlay (caller presets, optional 5-second delay, synthesized Web Audio ringtone + mute toggle, live call timer).
- **Interactive Nearby Help & Women-Only Stays (`NearbyHelpExplorer.jsx`, `/location`):** Displays live `watchPosition` location and manual city/postcode lookup (`/api/geocode`) on a Leaflet map, filtering nearby **Police Stations**, **Hospitals**, **Pharmacies**, **Women's Support Centres**, and **Women-Only Stays** (`women_accommodation`) with OSRM walking routes (`/api/route`), a direct **Google Maps Women-Only Stays** fallback link, and offline **Saved Safe Places** bookmarks.
- **Ephemeral Live Location Sharing (`/track/:sessionId`):** Streams real-time coordinate updates over Server-Sent Events (SSE) until stopped via `X-Host-Token` or automatic TTL expiry (5–60 minutes, default 30 minutes).
- **Quick Exit Privacy Decoy (`/focus-notes`):** Pressing `Esc` twice within `650 ms` or clicking **Quick Exit** replaces the active browser history entry with a neutral `"Daily Study & Transit Notes"` screen and wipes active `ChatContext` conversation memory.

### 1.2 Member & Clinical Health Modules
- **Authentication, Member Dashboard & Saved Checklists (`/register`, `/login`, `/dashboard`):** Email/password registration, sign-in, and password reset via Firebase Auth; Dashboard (`DashboardPage.jsx`) displays trusted-contact count, completed education progress, module shortcuts, and editable **Saved Checklists** (`ChecklistCard.jsx` supporting inline add/reorder/rename/reset, `.txt` download, and HTML-escaped print export via `checklistExport.js`). *(Legacy Personal Check-In Status card removed.)*
- **Trusted Contacts Network (`/contacts`):** User-scoped Firestore CRUD (`users/{uid}/contacts/{contactId}`) with atomic `writeBatch` primary-contact assignment, one-tap **`tel:` Call** buttons directly on saved contact cards, and automatic `localStorage` offline caching.
- **Women's Symptom Tracker & Doctor Reports (`/health/pcos-tracker`):** PostgreSQL-backed symptom logging supporting:
  - Four separate selectable **Focus Modes:** `Cycle`, `PCOS`, `Perimenopause`, and `Postpartum` (with composite `(user_id, focus_mode, log_date)` indexing and `GET /api/pcos-logs?focusMode=...` filtering).
  - **Menstrual Flow:** `None`, `Spotting`, `Light`, `Medium`, `Heavy`.
  - Numeric metrics (`cycle_day`, `pain_level`, `fatigue_level`, `acne_severity`, `sleep_hours`) preserving explicit `0` distinctly from skipped `null`.
  - Mode & date-range filtering, tailored per-mode field ordering, **inline row editing (`PATCH` / `PUT /api/pcos-logs/:id`)**, sample data seeding (2 `Cycle` + 2 `PCOS` rows), **6 KPIs** (`Logged Entries`, `Avg Pain`, `Avg Fatigue`, `Avg Sleep`, `Latest Cycle Day`, `Latest Flow`), 4 localized SVG analytics charts inside print-safe cards, **Copy Visit Summary**, **formula-safe CSV export**, and **One-Click Printable / PDF Doctor Report**.

### 1.3 Persistent AI Assistant, Interactive Lessons, Visual System & Accessibility
- **Persistent `"Ask AI"` Floating `ChatWidget` & `/assistant` (`ChatContext.jsx`, `ChatWidget.jsx`, `AssistantChatPanel.jsx`, `ChatMarkdown.jsx`):** Shares a single SSE streaming Gemini conversation (`/api/ai/chat/stream`) across `/assistant` and the floating bottom-right `"Ask AI"` launcher (hidden on `/assistant`, `/focus-notes`, and `/track/:sessionId`; wiped automatically on Quick Exit). Includes whitelisted regional helpline grounding (`buildRegionInstruction`), interactive `- [ ]` tick-off checklists (`extractChecklistItems`), `<<FOLLOWUPS>>` suggested follow-up chips (`splitFollowUps`), multilingual urgent danger detection (`detectUrgentMessage`) with `Call` + `Open SOS`, **Starred Conversations** (`users/{uid}/starredChats`), 9-language Voice-to-Text input, copy reply, and `.txt` export.
- **Interactive Education Lessons, Quizzes & Portals (`/resources`, `/education`, `/education/:moduleId`, `/health`):** 10 Safety Guides, 8 interactive multi-step **Education Modules** (`EducationLessonPage.jsx` with SVG progress ring, 4 topic filters, step persistence `hershield_edu_steps`, and translated *"What would you do?"* quizzes in `educationQuizzes.js` gating badge completion), and 8 Women's Health guides using `RevealCard` / `InfoDialog` components.
- **Cohesive Visual System, Purple PWA Theme & Navigation (`Navbar.jsx`, `ThemeToggle.jsx`, `index.css`):** Bold primary navigation typography on a translucent lavender-indigo glass header with `Design By HSVATA` credit on Home hero, ambient light/dark page canvas, scroll-to-top route restoration, custom purple-themed HerShield-AI icons/PWA (`#6D28D9`), 9-language RTL/LTR support (incl. Gurmukhi Punjabi `pa`), and Light/Dark Night Mode.

---

## 2. Non-Functional Specifications

| Requirement Area | Specification |
|---|---|
| **Security & Isolation** | Server-only secrets (`GEMINI_API_KEY`, PostgreSQL credentials); Firebase ID token verification (`requireAuth`) on every `/api/pcos-logs*` route; Firestore owner-only security rules (`contacts`, `checklists`, `starredChats`); registered-only SOS dispatch soft gate; zero unsafe DOM injection (`innerHTML` / `eval`); HTML-escaped checklist print templates; whitelisted region prompt injection guard; CSV formula-prefix neutralization (`^[=+\-@\t\r]`). |
| **Privacy by Design** | Live SOS GPS rooms live strictly in bounded server RAM (`500` rooms max, 5–60 min TTL) with timing-safe `hostToken` checks and zero database persistence; Double-`Esc` Quick Exit (`/focus-notes`) immediately clears `ChatContext` conversation memory. |
| **Performance & Resilience** | Sliding-window per-IP rate limiters (`20/min` AI, `30/min` OSM/OSRM, `60/min` symptom logs, `120/min` live share); server TTL caches (`180s` nearby places, `300s` walking routes, `600s` geocoder); Workbox PWA precache + hybrid `userListStore` / `localStorage` offline fallbacks. |
| **Responsive UI & Accessibility** | Compact mobile header (`SafetyBanner` + `Navbar` + `ThemeToggle`), docked desktop / full-sheet mobile floating `ChatWidget`, zero right-edge button overflow (`lg`–`2xl`), keyboard Quick Exit (`2x Esc`), `@media print` report formatting, and RTL mirroring. |
| **Quality Assurance** | **46/46** automated Node tests (`npm test`), clean ESLint v10 (`npm run lint`), chunked production Vite PWA build (`npm run build`), and GitHub Actions CI (`.github/workflows/ci.yml`). |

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

### Phase 2 Handover & Feature Merge — SOS Access Gate, Floating AI Chat, Education Quizzes & PNG Suite (15–16 December 2026)
37. *"do we need public folder in github?"* + *"yes"* + *"The dev server didn't start, please fix it"* *(Aligned PWA icon/dev-dist handling and verified clean Vite + Express 5 server startup on port 3000.)*
38. *"can we make the sos to the register users only? what do you suggest?"* + *"option 2"* *(Implemented the Registered-Only SOS 2.0 soft gate in `SOSButton.jsx` and `GlobalSosLauncher.jsx`: kept high-visibility `112`/`911`/`999` quick-dial access for guests alongside a `Log In / Create Free Account` CTA, removed the redundant Dashboard Personal Check-In Status card, and retained `Design By HSVATA` team attribution on Home.)*
39. *"i think all the diagrams needs to be update as well?"* + *"can you replace the old png with new png as well?"* *(Updated `.svg`, `.drawio`, and Mermaid diagrams and used headless Chromium to render high-resolution `2160px`-wide replacements for all 5 Phase 2 PNG diagrams.)*
40. **Teammate Branch Merge & Integration (16 Dec):** Integrated persistent floating `"Ask AI"` (`ChatWidget.jsx`, `ChatContext.jsx`), interactive `- [ ]` tick-off checklists (`ChatMarkdown.jsx`, `ChecklistCard.jsx`, `checklistExport.js`), `<<FOLLOWUPS>>` chips, whitelisted regional helplines, urgent danger `Open SOS` links, hybrid Firestore/local **Starred Chats** & **Saved Checklists** (`userListStore.js`), `RevealCard`/`InfoDialog`/`ThemeToggle` UI system, and interactive **Multi-Step Education Lessons & Quizzes (`/education/:moduleId`, `EducationLessonPage.jsx`)**, expanding `tests/app.test.js` to **37 / 37 passing**.
41. *"yes update everything needs to be update in github"* *(Synchronized all 7 root documentation files and regenerated all Phase 2 diagrams—Mermaid, SVG, `.drawio`, and all 5 `2160px` PNGs—with the complete 16 Dec 2026 codebase and verified `37/37` tests, ESLint, and Vite PWA build.)*
42. *"can you add this gurmukhi script punjabi as 9th language"* *(Added full Gurmukhi Punjabi `pa` (`ਪੰਜਾਬੀ`, LTR, `pa-IN` speech locale, Gemini language prompt directive, urgent danger & checklist keyword detection, full UI translation parity `603/603`, all safety/education/health guides & `guideExtras`/`healthExtras`, 8 translated quizzes, plus Rollup `manualChunks` + Workbox 4 MiB precache build fix.)*
43. *"can you separate cycles and pcos and and update the database as well? what do you suggest?"* → *"option 1"* *(Separated `Cycle` and `PCOS` into dedicated focus modes across `pcos_logs` PostgreSQL schema (`pcos_logs_focus_mode_v2_check`, composite index `pcos_logs_user_mode_date_idx`), migrated live Cloud SQL rows from `'Cycle & PCOS'` → `'Cycle'`, updated `pcosValidation.js` + `GET /api/pcos-logs?focusMode=...`, tailored `LogForm.jsx` field ordering per mode, added Mode filter pills in `TrendsPanel.jsx` / `PcosTrackerPage.jsx`, and verified `46/46` passing tests.)*
44. *"can you also makes changes for github as well if there is any changes in diagrams as well and make the diagrams more proffesionally"* *(Redesigned `HerShield_AI_Phase2_Polyglot_ERD.svg` and `HerShield_AI_Phase2_Architecture.svg` to publication quality, fixed DFD/C4 connector routing, regenerated all 6 high-res `2160px` PNGs + `.drawio` + Mermaid suite, and synchronized all GitHub docs at `46/46` tests.)*
