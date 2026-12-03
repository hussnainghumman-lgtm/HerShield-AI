# HerShield AI – Women's Safety, Empowerment & Support Platform

> **GitHub Artefacts & Project Progress Report**  
> **Repository:** [hussnainghumman-lgtm/HerShield-AI](https://github.com/hussnainghumman-lgtm/HerShield-AI)  
> **Updated:** 2 December 2026

---

## 1. Introduction *(Compulsory)*

**HerShield AI** is a privacy-first digital safety, empowerment, and personal well-being web platform built to solve a common real-world problem: women often have to rely on disconnected tools when planning safe commutes, learning practical self-defence and digital privacy habits, organizing trusted emergency contacts, locating nearby public support services, and preparing for healthcare appointments. HerShield AI brings these everyday needs together in one calm, accessible workspace combining a role-based Google Gemini AI Safety Assistant, Firebase-authenticated trusted contact management in Cloud Firestore, an interactive OpenStreetMap nearby-services finder, curated self-defence and educational modules, a Women's Health Hub, and a transparent Home Page SOS Safety Simulator—explicitly designed as an educational and planning platform rather than a replacement for emergency dispatch services (`112`, `999`, `911`).

---

## 2. Tech Stack & Reasoning *(Compulsory)*

### Technology Stack Overview

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend UI** | React 18, Vite 5, Tailwind CSS 3, Lucide React | Component-driven SPA, fast bundling, responsive utility styling |
| **Routing & Access** | React Router v6 (`ProtectedRoute`) | Public/member route separation and 404 fallback |
| **Maps & Geolocation** | Leaflet, React-Leaflet, OpenStreetMap, Overpass API | Interactive nearby police, hospital, pharmacy, and shelter discovery |
| **Backend Server** | Node.js 22, Express 5 (`server.js`) | Serves frontend assets on port `3000` and proxies AI requests |
| **AI Engine** | Google GenAI SDK (`@google/genai`, `gemini-4-hydrogen`) | Server-side multi-turn chat across 4 safety/wellness roles |
| **Authentication** | Firebase Authentication | Email/password registration, sign-in, and UID identity |
| **Database** | Google Cloud Firestore (`hershield-ai-80fbc`) | Serverless NoSQL document DB (`users/{uid}` and `contacts/{id}`) |
| **Testing & QA** | Node.js Test Runner (`node --test`), Rules Playground | Automated unit/security guard suite (`tests/app.test.js`) + rules simulations |

### Reasoning Behind the Technology Choices

- **React 18 + Vite + Tailwind CSS:** React modularizes complex workflows (multi-turn chat, interactive maps, CRUD forms, and simulators) into reusable components; Vite provides fast local builds and clean production bundling (`frontend/dist`); Tailwind CSS maintains consistent visual design (`navy`/`brand` palette) without sprawling custom stylesheets.
- **Node.js + Express (`server.js`) as a Unified Backend:** Express serves both the built React frontend (or Vite dev middleware) on port `3000` and the `POST /api/ai/chat` proxy. Running Gemini SDK calls on the Express server ensures `GEMINI_API_KEY` stays strictly server-side in environment secrets (`process.env.GEMINI_API_KEY`) and is never exposed in browser bundles.
- **Google Gemini (`@google/genai`, `gemini-4-hydrogen`):** Supports native multi-turn chat (`ai.chats.create`) with role-specific `systemInstruction`s (`Personal Safety Planner`, `Digital Privacy Advisor`, `Wellness Visit Prep`, `Bystander & Reporting`), enabling focused, structured guidance rather than generic chatbot answers.
- **Firebase Authentication + Google Cloud Firestore (NoSQL Document DB):** Eliminates custom password hashing and server-hosted SQL maintenance while naturally modeling HerShield AI's hierarchical user data (`users/{userId}` $\rightarrow$ `contacts/{contactId}`). Firestore Security Rules enforce strict owner isolation (`request.auth.uid == userId`) and field validation directly at the database boundary.
- **Leaflet + OpenStreetMap + Overpass API:** Provides free, open-data interactive mapping and real-world emergency service lookups (`/location`) without proprietary map licensing lock-in, keeping user coordinates strictly in browser memory.

---

## 3. Components, Modules & Features *(Compulsory)*

### Application Modules (9 Routes)

1. **Home Page & SOS Safety Simulator (`/`, `HomePage.jsx` + `SOSButton.jsx`)**
   - Auth-aware hero actions (`Create Free Account` / `Log In` when signed out, `Open Dashboard` when signed in).
   - Compact **SOS Safety Simulator** (Home Page only) featuring scenario presets (`Late Commute`, `Unsafe Space`, `Medical Aid`, `Silent Check-In`), an optional 5-second abortable countdown, local primary-contact preview, optional browser-only coordinates preview, and copyable check-in draft (**Demo Only** — no real calls/SMS/alerts).
2. **Member Dashboard (`/dashboard`, `DashboardPage.jsx`)**
   - Protected overview displaying Firestore-persisted `safetyStatus`, trusted-contact count, completed education module progress, and quick shortcuts.
3. **AI Safety Assistant (`/assistant`, `AiAssistantPage.jsx`)**
   - Multi-turn Gemini chat via `POST /api/ai/chat` with 4 selectable assistant roles, quick-start prompts, copy-reply button, and downloadable `.txt` transcript export.
4. **Trusted Contacts Network (`/contacts`, `EmergencyContactsPage.jsx`)**
   - User-scoped Firestore CRUD (`Add`, `Edit`, `Delete`, `Set Primary`) using atomic `writeBatch` operations so at most one contact is primary at a time, plus a local simulated check-in banner.
5. **Location & Nearby Help (`/location`, `LocationSharingPage.jsx`)**
   - Browser geolocation (in-session only, never stored in Firestore) paired with Leaflet/OpenStreetMap and Overpass API filters for nearby **Police Stations**, **Hospitals**, **Pharmacies**, and **Women's Support Centres**.
6. **Safety Resources (`/resources`, `SafetyResourcesPage.jsx`)**
   - **9 safety guides** including **Personal Self-Defence & Escape Fundamentals**, keyword search, category filtering, bookmark persistence (`localStorage`), expandable action checklists, and international emergency reference numbers (`112`, `999`, `911`).
7. **Education & Awareness (`/education`, `EducationPage.jsx`)**
   - **8 self-paced learning modules** including **Self-Defence Basics: Awareness, De-escalation & Escape** and **Women's Rights: Legal Protections, Workplace Equity & Autonomy**, level filters, key takeaways, scenario practice tips, and browser progress tracking (`localStorage`).
8. **Women's Health Hub (`/health`, `WomensHealthPage.jsx`)**
   - **6 wellness guides** covering preventive care, cycle health, mental resilience, postpartum support, nutrition, and long-term wellness, each with medical disclaimers and copyable doctor-appointment questions.
9. **Registration & Login (`/register`, `/login`, `RegisterPage.jsx`, `LoginPage.jsx`)**
   - Firebase email/password registration, sign-in with password visibility toggle, and a fallback `404 Page Not Found` route (`*`) in `App.jsx`.

### Shared Components & Backend Services

- **Layout & Navigation:** `Navbar.jsx`, `Footer.jsx`, `SafetyBanner.jsx`, `DashboardLayout.jsx`, `ProtectedRoute.jsx`
- **Client Services:** `AuthContext.jsx` (Auth state, registration, login, `safetyStatus` sync), `contactsService.js` (Firestore `writeBatch` CRUD), `aiService.js` (`POST /api/ai/chat` client)
- **Backend Modules:** `server.js` (Express server, retry wrapper, Vite/static router) & `lib/aiChatUtils.js` (`ROLE_INSTRUCTIONS`, `sanitizeHistory`)

---

## 4. Database Design, ER Schema & Data Flow

**Database Type:** **Google Cloud Firestore** — a serverless, cloud-hosted **NoSQL document database** storing JSON-like documents inside hierarchical collections and subcollections (`users/{userId}/contacts/{contactId}`).  
**Populated Demonstration Dataset:** Firebase Authentication (`hershield-ai-80fbc`) currently holds **100 fictional demonstration accounts**, and Cloud Firestore holds **100 fictional user profiles** (`users/{userId}`) plus **200 fictional trusted contacts** (`users/{userId}/contacts/{contactId}`). Existing owner-only Firestore Security Rules remain unchanged—each authenticated user can access only their own profile and contacts, and no admin dashboard or global 100-user listing UI is exposed.

### Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    FIREBASE_AUTH_ACCOUNT ||--|| USER_PROFILE : "identifies (1:1 via uid)"
    USER_PROFILE ||--o{ TRUSTED_CONTACT : "owns (1:N subcollection)"

    FIREBASE_AUTH_ACCOUNT {
        string uid PK "Unique Firebase Auth UID"
        string email "Login email address"
        string displayName "User display name"
    }

    USER_PROFILE {
        string userId PK "Matches Firebase Auth uid (users/{userId})"
        string name "Full name / display name"
        string email "Account email"
        string safetyStatus "Safe | Needs Check-In (Demo)"
        timestamp createdAt "Account creation timestamp"
        timestamp lastCheckIn "Updated on dashboard check-in (nullable)"
    }

    TRUSTED_CONTACT {
        string contactId PK "Auto-generated doc ID (users/{userId}/contacts/{contactId})"
        string userId FK "Parent user UID (subcollection path)"
        string name "Required, 1-100 chars"
        string relationship "Required, 1-100 chars"
        string phoneNote "Optional, max 50 chars"
        string email "Optional, max 150 chars"
        boolean isPrimary "True for at most one contact per user"
        timestamp createdAt "Immutable creation timestamp"
    }
```

### Data Flow Diagram

```mermaid
flowchart LR
    UI["React Frontend (Pages & Components)"] --> Auth["Firebase Authentication"]
    Auth -->|"UID + Auth Token"| AuthCtx["AuthContext.jsx"]
    UI --> AuthCtx
    UI --> ContactsSvc["contactsService.js"]

    AuthCtx -->|"getDoc / setDoc (users/{uid})"| Rules{"Firestore Security Rules<br/>(auth.uid == userId)"}
    ContactsSvc -->|"getDocs / writeBatch / deleteDoc<br/>(users/{uid}/contacts/{id})"| Rules
    Rules --> DB[("Cloud Firestore<br/>hershield-ai-80fbc")]

    UI -->|"POST /api/ai/chat"| Express["Express Server (server.js)"]
    Express -->|"GEMINI_API_KEY"| Gemini["Google Gemini API"]
    UI -.->|"Session / Local Only"| Browser["Browser Geolocation, SOS Demo & localStorage"]
```

*(Diagram image copy: [`diagrams/HerShield_AI_Data_Flow_Diagram.png`](diagrams/HerShield_AI_Data_Flow_Diagram.png))*

![HerShield AI Data Flow Diagram](diagrams/HerShield_AI_Data_Flow_Diagram.png)

---

## 5. Diagrams *(How the App Works)*

All architectural and UML diagrams were custom-generated for HerShield AI and are included directly below and in the [`diagrams/`](diagrams) folder:

### 5.1 System Architecture Diagram
Shows how the React + Vite UI connects to the Node.js/Express backend (`server.js`), Firebase Authentication, Cloud Firestore NoSQL DB, Gemini AI proxy, Firestore Security Rules, and safety/privacy boundaries.  
*(Editable source: [`diagrams/HerShield_AI_System_Architecture_Updated.drawio`](diagrams/HerShield_AI_System_Architecture_Updated.drawio))*

![HerShield AI System Architecture Diagram](diagrams/HerShield_AI_System_Architecture_Updated.png)

### 5.2 C4 Component Diagram (Level 3)
Breaks down the internal components inside the **React 18 SPA Container** (`Public UI Pages`, `Member UI Pages`, `aiService.js`, `AuthContext.jsx`, `contactsService.js`, `React-Leaflet`) and **Express Server Container** (`server.js`, `lib/aiChatUtils.js`) along with their external boundaries (`Firebase Auth`, `Cloud Firestore`, `OpenStreetMap/Overpass`, `Google Gemini API`).

![HerShield AI C4 Component Diagram](diagrams/HerShield_AI_C4_Component_Diagram.png)

### 5.3 UML Use Case Diagram
Illustrates interactions between **Visitor / Guest**, **Authenticated Member** (inheriting guest capabilities), and external services (`Google Gemini API`, `Firebase Auth & Firestore`, `OSM / Overpass API`), highlighting `<<include>>` authentication dependencies for check-in status and trusted contact management.

![HerShield AI UML Use Case Diagram](diagrams/HerShield_AI_Use_Case_Diagram.png)

### 5.4 UML Sequence Diagram
Traces three core runtime flows step-by-step: **(A)** Sign-in and Firestore `safetyStatus` restore, **(B)** Atomic `writeBatch` primary contact update validated by Firestore Security Rules, and **(C)** Server-side Gemini AI chat query via `POST /api/ai/chat` without exposing `GEMINI_API_KEY` to the browser.

![HerShield AI UML Sequence Diagram](diagrams/HerShield_AI_UML_Sequence_Diagram.png)

---

## 6. Testing & Test Suite *(Compulsory)*

### Automated Test Suite (`npm test` → `tests/app.test.js`)

The repository includes an automated test suite built with Node.js's native test runner (`node --test tests/app.test.js`) verifying application data integrity, AI chat sanitization/role guards, and static security invariants:

```bash
npm test
```

| # | Test Case (`tests/app.test.js`) | Verification Scope | Result |
|---|---|---|---|
| 1 | `Safety Resources data includes 9 complete guides including self-defence` | Unique IDs, checklists ($\ge 4$ steps), `res-9` Self-Defence | **PASS** |
| 2 | `Education Modules data includes 8 complete modules including self-defence and women's rights` | Unique IDs, takeaways, scenario tips, `edu-7` Self-Defence & `edu-8` Women's Rights | **PASS** |
| 3 | `Women's Health Hub & Emergency Reference Numbers are complete` | 6 wellness topics, doctor questions, `112`/`999`/`911` refs | **PASS** |
| 4 | `AI Chat ROLE_INSTRUCTIONS exposes all 4 roles with safety boundaries` | 4 roles present, emergency & non-diagnostic disclaimers | **PASS** |
| 5 | `sanitizeHistory filters invalid turns, normalizes roles, and starts with user` | Drops leading model/invalid turns, trims & normalizes roles | **PASS** |
| 6 | `Security & Data-Leakage Guard` | Asserts zero `GEMINI_API_KEY`, `innerHTML`, `eval`, or XSS sinks in `frontend/src` | **PASS** |
| 7 | `Repository hygiene` | Asserts `.gitignore` excludes `.env` / `.env.*` and no `.env` is committed | **PASS** |
| 8 | `Fictional user seed builder produces 100 unique schema-valid users & contacts` | Validates 100 unique demo UIDs/emails & 200 schema-valid contacts | **PASS** |

*Latest execution:* **8/8 tests passing** (`0` failures).

### Functional, Firestore Security Rules & Build Tests

- **Website Functional Checks (Passed):** Registration/Login (`Test User 1`), loading existing trusted contacts, creating fictional contact (`Emily Johnson`), empty-name form guard, primary contact toggle, and deleting a contact.
- **Firebase Rules Playground Simulations (Passed):** Cross-user `read`, `create`, `update`, `delete` attempts denied; missing `name`, unexpected `secretAdmin` field, and numeric `name` writes denied.
- **Production Build Check (`npm run build`):** Vite + React + Tailwind + Express bundle compiles cleanly.

---

## 7. Security Scan & Data-Leakage Audit *(Recommended)*

A static code & secret-leakage scan plus dependency vulnerability audit (`npm audit`) was conducted across the repository:

### 7.1 Secret & Data-Leakage Scan Findings

- **No Committed Secrets:** `.env` is absent from the repository and ignored via `.gitignore` (`.env`, `.env.*`, `!.env.example`).
- **Server-Side AI Key Isolation:** `GEMINI_API_KEY` is read exclusively inside `server.js` via `process.env.GEMINI_API_KEY`; static scanning confirms zero occurrences in `frontend/src`.
- **Firebase Web Config Clarification:** `frontend/src/firebase/config.js` contains Firebase's standard public Web SDK configuration (`apiKey`, `projectId`, `appId`) with `VITE_FIREBASE_*` overrides. Per Firebase architecture, this `apiKey` is a public project identifier rather than a private secret—access control relies on Firebase Authentication and owner-only Firestore Security Rules (`request.auth.uid == userId`), and Google Cloud API key HTTP referrer restrictions should be enabled for deployment.
- **XSS & Code Injection Hygiene:** Zero instances of `dangerouslySetInnerHTML`, `innerHTML`, `eval()`, or `new Function()` exist across `frontend/src` and `server.js`.
- **Browser Privacy Boundaries:** Location coordinates (`/location` and Home SOS simulator) stay strictly in React memory and are never written to Firestore or `localStorage`; `localStorage` stores only non-sensitive bookmark and module IDs.

### 7.2 Dependency Audit (`npm audit`) Findings

Running `npm audit` against the current dependency tree reports **8 advisories (2 moderate, 6 high)** in transitive/framework dependencies:

| Package | Severity | Advisory Context | Mitigation / Relevance to HerShield AI |
|---|---|---|---|
| `react-router` / `react-router-dom` (`6.28.0`) | High (4) | Open redirect via backslash/tab in `<Link>`/`useNavigate`, SSR hydration deserialization, ReDoS in `matchPath` | HerShield AI runs client-side SPA routing only (no SSR hydration or untrusted redirect URLs); upgrade to `react-router-dom@7.x` (breaking major version) when scheduled. |
| `@grpc/grpc-js` (`<=1.13.5` via `firebase@13.4.0`) | High (2) | Server-side gRPC auth context / status error message advisories | Client browser uses Firestore WebChannel/REST rather than running a Node gRPC server; upgrade `firebase` SDK when patched. |
| `esbuild` (`<=0.24.2` via `vite@5.4.11`) | Moderate (1–2) | Allows unauthorized sites to query local Vite dev server | Affects development mode only, not production `dist/` builds; upgrade `vite` major version when convenient. |

---

## 8. Project Artefacts & Local Setup

### Project Artefacts Included in Repository
1. [`README.md`](README.md) — Complete GitHub Project Documentation & Progress Report
2. [`HerShield_AI_Project_Progress_Report_Updated.docx`](HerShield_AI_Project_Progress_Report_Updated.docx) — Formatted Word Progress Report with embedded diagrams
3. [`HerShield_AI_Midterm_Presentation.pptx`](HerShield_AI_Midterm_Presentation.pptx) — **Midterm Presentation (4 Slides: Title Slide by Hussnain Iqbal, Intro & Website Front Page, Tech & Features, DB & Data Flow)**
4. [`HerShield_AI_Presentation.pptx`](HerShield_AI_Presentation.pptx) — Full 5-Slide Project Summary Presentation
5. [`diagrams/HerShield_AI_System_Architecture_Updated.drawio`](diagrams/HerShield_AI_System_Architecture_Updated.drawio) & [`diagrams/HerShield_AI_System_Architecture_Updated.png`](diagrams/HerShield_AI_System_Architecture_Updated.png) — System Architecture Diagram
6. [`diagrams/HerShield_AI_Data_Flow_Diagram.png`](diagrams/HerShield_AI_Data_Flow_Diagram.png), [`diagrams/HerShield_AI_C4_Component_Diagram.png`](diagrams/HerShield_AI_C4_Component_Diagram.png), [`diagrams/HerShield_AI_Use_Case_Diagram.png`](diagrams/HerShield_AI_Use_Case_Diagram.png), [`diagrams/HerShield_AI_UML_Sequence_Diagram.png`](diagrams/HerShield_AI_UML_Sequence_Diagram.png) — Data Flow, C4 & UML Diagrams
7. [`tests/app.test.js`](tests/app.test.js) — Automated Test Suite (`npm test`)

### Running Locally

```bash
git clone https://github.com/hussnainghumman-lgtm/HerShield-AI.git
cd HerShield-AI
npm install
cp .env.example .env   # Add your GEMINI_API_KEY
npm test               # Run automated test suite (8/8 passing)
npm run dev            # Start Express + Vite on http://localhost:3000
npm run build          # Production build
npm start              # Run in production mode
```

> **Disclaimer:** Educational, self-defence, AI assistant, and Women's Health content is informational only and does not replace professional medical, legal, or emergency services. The SOS Safety Simulator is a demonstration only.