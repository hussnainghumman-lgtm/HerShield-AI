# HerShield AI – Women's Safety, Empowerment & Data Science Platform

## 1. Project Overview

HerShield AI is a full-stack web-based women's safety, awareness, and well-being platform developed as part of an MSc Data Science project.

The platform brings together multi-turn AI safety guidance powered by Google Gemini, Firebase Authentication and Cloud Firestore user/contact management, interactive nearby emergency services mapping, educational learning modules, women's health guides, and a compact SOS safety simulator.

## 2. Project Objectives

- Develop an accessible, privacy-conscious women's safety and empowerment platform.
- Provide multi-turn, role-based AI safety guidance via a secure server-side Gemini integration.
- Allow authenticated members to manage profiles, safety status, and trusted emergency contacts exclusively in Cloud Firestore.
- Demonstrate an interactive, non-escalatory SOS safety simulator exclusively on the Home Page.
- Offer interactive educational modules, self-defence fundamentals, safety checklists, local map discovery, and women's health appointment prep guides.
- Enforce owner-based Firestore Security Rules and server-side AI key protection.

## 3. Application Modules

| Module | Route | Description |
|---|---|---|
| Home Page & SOS Simulator | `/` | Platform overview, adaptive member CTA (`Log In` / `Create Free Account` or `Open Dashboard`), and compact **SOS Safety Simulator**. |
| Member Dashboard | `/dashboard` | Central workspace showing simulated safety check-in status, trusted contacts count, learning progress, and module shortcuts. |
| AI Safety Assistant | `/assistant` | Multi-turn Gemini chat (`gemini-4-hydrogen`) with 4 specialized roles, quick prompts, reply copy, and transcript export. |
| Trusted Contacts Network | `/contacts` | Add, edit, set primary, delete, and preview simulated check-ins for trusted contacts stored in Firestore. |
| Location & Nearby Help | `/location` | Browser geolocation with Leaflet/OpenStreetMap and Overpass API search for nearby police, hospitals, pharmacies, and women's support shelters. |
| Safety Resources | `/resources` | 9 safety guides (including self-defence & escape fundamentals) with search, category filters, bookmarking, expandable action checklists, and emergency number reference. |
| Education & Awareness | `/education` | 7 self-paced modules (including self-defence basics) with level filters, scenario practice tips, and persistent browser progress tracking. |
| Women's Health Hub | `/health` | 6 wellness guides with category filtering, medical disclaimer, and copyable doctor-appointment questions. |
| Registration & Login | `/register`, `/login` | User registration and authentication using Firebase Authentication. |

## 4. Technology Stack

**Frontend**
- React.js 18 & Vite
- Tailwind CSS
- React Router v6
- Leaflet & React-Leaflet (OpenStreetMap + Overpass API)
- Lucide React Icons

**Backend & AI Services**
- Node.js & Express (`server.js`)
- Google GenAI SDK (`@google/genai`, model `gemini-4-hydrogen`) via `/api/ai/chat`

**Cloud Authentication & Database**
- Firebase Authentication (Email & Password)
- Cloud Firestore (`hershield-ai-80fbc`)

## 5. System Architecture

1. **Unified Node.js / Express Server (`server.js`)**: Serves the React/Vite frontend on port `3000` (Vite middleware in development, static `frontend/dist` in production) and exposes backend API routes.
2. **Server-Side Gemini AI Proxy (`/api/ai/chat`)**: Maintains multi-turn conversation history and applies role-specific system instructions (`Personal Safety Planner`, `Digital Privacy Advisor`, `Wellness Visit Prep`, `Bystander & Reporting`) without exposing `GEMINI_API_KEY` to the browser.
3. **Firebase Authentication & Cloud Firestore**: Manages member sign-in/registration, `users/{uid}` profiles, safety check-in status, and `users/{uid}/contacts` subcollections directly in Cloud Firestore (with no separate website database page).

### Architecture Diagram

- **Editable diagram:** [HerShield AI System Architecture](HerShield_AI_System_Architecture_Updated.drawio)
- **PNG version:** [View System Architecture](HerShield_AI_System_Architecture_Updated.png)

## 6. Database Design, ER Schema, Logic & Data Flow

**Database Type:** **Google Cloud Firestore** — a serverless, cloud-hosted **NoSQL document database** storing JSON-like documents inside hierarchical collections and subcollections (`users/{userId}/contacts/{contactId}`).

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

### Firestore Collection Structure & Schema

```text
users (collection)
 └── {userId}                         # Document ID = Firebase Auth UID
      ├── name        (string)        # User display name
      ├── email       (string)        # Registered email
      ├── safetyStatus(string)        # "Safe" | "Needs Check-In (Demo)"
      ├── createdAt   (timestamp)     # Set once on registration
      ├── lastCheckIn (timestamp)     # Updated on dashboard check-in
      │
      └── contacts (subcollection)
           └── {contactId}            # Auto-generated Firestore ID
                ├── name         (string, required, 1–100 chars)
                ├── relationship (string, required, 1–100 chars)
                ├── phoneNote    (string, optional, <=50 chars)
                ├── email        (string, optional, <=150 chars)
                ├── isPrimary    (boolean)
                └── createdAt    (timestamp, immutable after create)
```

### Database Logic

- **Registration (`AuthContext.register`)**: Creates the Firebase Auth user, updates `displayName`, and creates `users/{uid}` via `setDoc` with `safetyStatus: "Safe"` and `createdAt: serverTimestamp()`.
- **Login & Session Restore (`AuthContext.login`, `onAuthStateChanged`)**: Reads `users/{uid}` via `getDoc` to restore the persisted `safetyStatus`.
- **Check-In Updates (`AuthContext.updateSafetyStatus`)**: Uses `setDoc(..., { merge: true })` to persist `safetyStatus` and `lastCheckIn: serverTimestamp()`.
- **Trusted Contacts CRUD (`contactsService.js`)**: Reads via `getDocs` on `users/{uid}/contacts`, deletes via `deleteDoc`, and uses atomic `writeBatch` operations for `add`, `update`, and `setPrimary` so at most one contact per user is marked `isPrimary: true`.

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

## 7. Security Implementation

Firestore Security Rules enforce owner-only access on user and contact documents:

- Members can read, create, update, and delete **only their own** `users/{uid}` profile and `users/{uid}/contacts` documents (`request.auth != null && request.auth.uid == userId`).
- Contact writes enforce mandatory fields (`name`, `relationship`), an exact key allow-list (`name`, `relationship`, `phoneNote`, `email`, `isPrimary`, `createdAt`), field types, string length limits, and immutable creation timestamps.
- `GEMINI_API_KEY` is read exclusively on the server (`process.env.GEMINI_API_KEY`) and is never bundled into frontend code.

## 8. SOS Safety Simulator (Home Page Only)

The SOS feature is implemented exclusively on the Home Page as a compact, interactive demonstration:

- Scenario selector (`Late Commute`, `Unsafe Space`, `Medical Aid`, `Silent Check-In`).
- Optional 5-second abortable safety countdown (`5s Countdown` or `Instant Demo`).
- Local preview of primary trusted contact (when signed in), optional browser-only coordinate snippet, and copyable check-in message draft.

**Important safety limitation:** The SOS simulator does **not** place real emergency calls, send SMS or emails, notify trusted contacts, or share live location externally. In an immediate emergency, contact local emergency services directly (e.g., **112** in Germany/EU, **999** in the UK, or **911** in the US/Canada).

## 9. Privacy and Data Protection

- Fictional test accounts and sample contact details are used for development, testing, and demonstration.
- Browser location on `/location` and in the SOS simulator is displayed locally only and is never stored in Firebase or transmitted to contacts.
- Educational and women's health guides are informational only and do not constitute medical or legal advice.

## 10. Project Documentation

1. [Updated Project Progress Report](HerShield_AI_Project_Progress_Report_Updated.docx)
2. [Editable System Architecture Diagram](HerShield_AI_System_Architecture_Updated.drawio)
3. [System Architecture PNG](HerShield_AI_System_Architecture_Updated.png)

## 11. Running the Project Locally

### Prerequisites

- Node.js (v20+ / v22 recommended) & npm
- A Firebase project (`hershield-ai-80fbc` or your own Firebase Web App config)
- A Google Gemini API key (`GEMINI_API_KEY`)

### Installation & Setup

1. Clone the repository and install dependencies from the project root:

```bash
git clone https://github.com/hussnainghumman-lgtm/HerShield-AI.git
cd HerShield-AI
npm install
```

2. Create a `.env` file from `.env.example` and add your keys (never commit `.env`):

```env
GEMINI_API_KEY=your_gemini_api_key
# Optional overrides for Firebase Web App config:
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

3. Start the development server (runs Express + Vite on port `3000`):

```bash
npm run dev
```

4. Build and run in production mode:

```bash
npm run build
npm start
```

Open the application at `http://localhost:3000`.

## 12. Current Project Status

**Implemented & Verified**
- React + Tailwind frontend with public and protected routes and fallback 404 route.
- Firebase Authentication (`register`, `login`, `logout`) and Firestore user profile + `safetyStatus` persistence.
- Firestore trusted contact CRUD and primary-contact batch updates.
- Server-side multi-turn Gemini AI Safety Assistant (`@google/genai`, `gemini-4-hydrogen`) with 4 roles and transcript export.
- Interactive Leaflet/OpenStreetMap nearby emergency services finder (`/location`).
- Expanded Safety Resources (9 guides + bookmarking), Education Hub (7 modules + saved progress), and Women's Health Hub (6 guides + copyable appointment questions).
- Compact Home Page SOS Safety Simulator with scenario presets and abortable 5-second countdown.

---

**Project:** HerShield AI – Women's Safety, Empowerment & Data Science Platform  
**Repository:** [hussnainghumman-lgtm/HerShield-AI](https://github.com/hussnainghumman-lgtm/HerShield-AI)