# HerShield AI — Comparison of Developer's AI Studios

**Project:** HerShield AI — Women's Safety, Health & Empowerment Platform  
**Team HSVATA Tooling Split:**
* **Google AI Studio:** Hussnain (Backend & Database), Timothy (Documentation), Aveesh (Education & Safety Resources)
* **Claude Code:** Simprab (Frontend, AI Chatbot & Women's Health), Wishwas (Live Location Sharing), Ankith (Emergency SOS)
* **Comparison Baseline:** **Mistral Vibe** (evaluated as an alternative lightweight coding CLI/studio)

**Date Updated:** 18 December 2026

---

## 1. Studio Comparison Matrix (`Claude Code` vs. `Mistral Vibe` vs. `Google AI Studio`)

| Evaluation Dimension | Google AI Studio *(Used by Hussnain, Timothy, Aveesh)* | Claude Code *(Used by Simprab, Wishwas, Ankith)* | Mistral Vibe *(Comparative Reference)* |
|---|---|---|---|
| **Primary Role in Our Project** | Full-stack workspace builder, Express/PostgreSQL/Firebase setup, Cloud SQL migrations, diagram SVG/PNG generation, & end-to-end verification | Terminal/repo-native implementation of interactive React UI modules (SOS, Live Location maps, Women's Health Symptom Tracker UI, Floating ChatWidget) | Fast local code-editing CLI useful for small refactors, boilerplate scaffolding, and quick single-file diffs |
| **Environment & Preview Loop** | Integrated cloud preview iframe (port `3000`), one-click Firebase & Cloud SQL provisioning, automated build/lint/compile tools | Local developer CLI inside git repo working directly against local files, branches, and PR merges | Local terminal agent running against local workspace files; relies on manual terminal/browser checks |
| **Multi-File & Architecture Handling** | Strong across full-stack vertical slices (`server.js` + `schema.ts` + frontend + tests + documentation + SVGs) | Very strong at complex React component trees, state/context refactoring, and multi-branch feature composition | Good for focused 1–3 file changes; weaker context retention across large 9-language translation files & polyglot schemas |
| **Database & Cloud Provisioning** | Built-in interactive UI workflows for Firebase (`set_up_firebase`) and Cloud SQL (`cloudsql-setup`, Drizzle schema push, SQL execution) | Standard CLI/file editing; requires manual CLI login (`firebase`, `gcloud`, SQL proxy) configured separately by the developer | Manual local CLI setup; no native cloud-project provisioning workflow |
| **Diagram & Visual Inspection** | Can edit `.svg` / `.drawio` / Mermaid, run headless Chromium / `@resvg/resvg-js` renders, and visually inspect output PNGs | Strong SVG/React chart coding, though external browser visual checks require extra local commands | Text/code output only unless wired to external preview tools |
| **Cost & Access Control Model** | Managed in Google AI Studio cloud workspace with explicit UI consent gates for cloud provisioning and OAuth/Firebase rules | Per-token API / Pro subscription billing in local CLI; explicit terminal confirmation for shell/write actions | Lightweight / low-cost Mistral API billing with local CLI permission prompts |

---

## 2. Performance & Workflow Reflection Notes

### What went well?
* **Parallel Team Velocity Across Two Studios:** Splitting backend/database/docs/education in **Google AI Studio** (Hussnain, Timothy, Aveesh) alongside feature branches in **Claude Code** (Simprab, Wishwas, Ankith) let the team build 13 routes, polyglot Cloud SQL + Firestore + RAM persistence, 9-language RTL/Gurmukhi translations, interactive education quizzes, and floating streaming AI chat within ~2 weeks.
* **Test-Driven Verification Caught Regressions Immediately:** Expanding `tests/app.test.js` continuously (from `13` → `24` → `37` → `46` → `49` passing checks) plus `npm run lint` and Vite production builds ensured branch merges (e.g., teammate ChatWidget + Quizzes + Cycle/PCOS split) never silently broke security rules, CSV escaping, or 9-language parity.
* **Live Latency & Reliability Tuning:** Guided diagnostics in Google AI Studio cut `/api/ai/chat/stream` total response time by >4× (`~17.5s` → `~4.2s`), solved embedded-iframe GPS failures via `/api/approx-location`, and eliminated Vite/Workbox PWA precache overflows via Rollup `manualChunks`.

### What was strange?
* **Duplicate Config Keys & Silent Preview Quirks:** During merged configuration updates, a duplicate `build:` object inside `frontend/vite.config.js` kept the Vite dev server from starting until inspected directly; similarly, embedded preview iframes silently blocked `navigator.geolocation` until server-side IP geolocation fallback + `"Open in New Tab"` recovery was added.
* **Diagram Text Clipping in Raw Headless SVG:** Early automated PNG conversions clipped or shifted labels because system fonts differed from browser typography; explicitly specifying `Noto Sans` + `Noto Sans Gurmukhi` via `@resvg/resvg-js` and inspecting every `2160px` PNG fixed the geometry.
* **Signed-Out Origin Confusion in Hybrid Saves:** When testing `starredChats` across local/dev/shared origins, Firebase auth state was isolated per browser origin—causing signed-out tabs to show *"Starred on this device only"* even though Firestore rules were valid, which surfaced once we added explicit parent `users/{uid}` initialization and sync warning banners.

### How many tokens did you use?
* **Transparency Note on Exact Numbers:** Neither Google AI Studio's workspace files nor the Git repository records an exact cumulative per-turn token counter (long chats compact prior history, and team members worked across both Google AI Studio and Claude Code accounts).
* **Observed Usage Footprint:**
  * Across **~50+ iterative build, debug, merge, translation, diagram, and documentation prompts** spanning two phases (~`12,000+` lines across `frontend/`, `server.js`, `lib/`, `src/`, `tests/`, 9 language dictionaries, and 7 root docs + diagrams), repeated full-file reads, multi-file refactors, and visual PNG inspections place multi-session usage across the team in the **several million cumulative tokens range** (predominantly **input/context tokens** from reading large files like `translations.js`, `server.js`, and test/doc files repeatedly, with smaller output token diffs).
  * Exact billed token counts per API key/session are viewed directly in each developer's **Google AI Studio / Google Cloud Billing** and **Anthropic Console** usage dashboard rather than inside the application codebase.

### How transparent was the model?
* **High technical visibility in tool-using studios:** Both **Google AI Studio** and **Claude Code** showed every file read, diff, command run (`npm test`, `npm run lint`, `npm run build`), build failure, and test output verbatim rather than guessing success.
* **Explicit uncertainty boundaries:** When telemetry (such as exact earlier wall-clock turn timers or cumulative token billing totals) was absent from workspace logs, the models documented what was directly measured (`AI_Evaluation.md` Section 1) instead of fabricating numbers—and distinguished clearly between *"reconstructed Phase 1 prompts"* and *"verbatim Phase 2 prompts"* (`Specifications.md` Section 3).
* **Where transparency required caution:** After conversation compaction or multi-branch merges, models occasionally needed explicit re-verification (`view_file`, `grep`, `npm test`) to confirm runtime state rather than relying on summary assumptions.

### What was the interaction like?
* **Collaborative, Fast, Yet Guarded by Explicit Trade-Off Options:** Instead of making breaking choices silently, the assistant proposed numbered options (`Option 1` vs. `Option 2`) on critical design forks—for example, whether to soft-gate live SOS for registered users while keeping `112`/`911`/`999` open, or whether to separate `Cycle` and `PCOS` inside a shared 3NF table vs. separate tables—and executed quickly once the team confirmed a direction.
* **Iterative Screenshot Feedback Worked Well:** Sharing actual browser screenshots (e.g., navbar right-edge overflow between `AI Assistant` and `Install App`, mobile padding, diagram overlaps) led to exact CSS and layout fixes within 1–2 turns.

### What access rights did it ask you to provide?
Across **Google AI Studio** and **Claude Code**, the workflow explicitly requested only the permissions needed for development and deployment:
1. **Workspace File Read / Edit & Terminal Execution:** Reading source/doc files and running `npm test`, `npm run lint`, Vite builds, Drizzle pushes, and verification checks inside the project container.
2. **Explicit Cloud Provisioning Confirmations (Google AI Studio Interactive UI):** User approval before provisioning **Firebase Authentication / Cloud Firestore** (`set_up_firebase` / `firebase-integration-rpc`) and **Google Cloud SQL PostgreSQL** (`cloudsql-setup`) and deploying Firestore security rules.
3. **Browser Runtime Capabilities (`metadata.json`):** `geolocation` (for Nearby Help & SOS location sharing) and `microphone` (for optional 9-language Voice-to-Text dictation), each still requiring standard browser user permission at runtime.
4. **Git / GitHub Repository Access:** Push/sync permissions controlled manually by team members in GitHub when merging branches (`Simprab`, `Wishwas`, `Ankith`) and pushing verified changes.
5. **Server Secrets Strictly Excluded from Code:** `GEMINI_API_KEY`, Firebase Admin credentials, and `DATABASE_URL` stay solely in `.env` / server environment variables (never hardcoded or sent to browser bundles).

### Did it follow your commands?
* **Yes — with high fidelity on explicit constraints:**
  * Followed exact product decisions (`"option 2"` for SOS access gate, `"option 1"` for separated `Cycle` & `PCOS`, declining the unwanted automatic safety-walk timer in Sprint 5 while building all requested SOS/Fake Call upgrades).
  * Followed direct copy & cleanup instructions (`"SOS 2.0"` → `"SOS"` everywhere across code, `.svg`, `.drawio`, `.png`, and `.md`; `"evening"` → `"route"` across all 9 languages; removing `(compulsory)` from headings).
  * Followed architectural & security constraints (zero secrets in `frontend/src`, Firestore owner isolation, Drizzle 3NF bounds, `49/49` passing unit tests before handover).
* **Lesson Learned:** Short, ambiguous prompts (*"update everything needed in github"*) required the AI to audit code vs. docs systematically, whereas pairing clear goals with automated checks (`npm test && npm run lint && npm run build`) ensured complete, verifiable execution.
