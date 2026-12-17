# HerShield AI — Phase 2 Architecture & Database Diagrams

Phase 1 baseline diagrams remain preserved in `phase 1 diagrams/`. This `phase 2 diagrams/` folder documents the complete Phase 2 polyglot persistence, real-time geolocation (with reverse geocoding & IP city fallback), Women's Symptom Tracker (6 KPIs), offline resilience, registered-only SOS (One-Tap Call, Fake Call, Check-In Timer, `SosLiveKeeper` & Global Quick SOS), Persistent Floating `"Ask AI"` (`ChatWidget` + interactive checklists, `<<FOLLOWUPS>>`, urgency SOS escalation & starred chats), and interactive `/education/:moduleId` lessons & quizzes architecture (updated **17 December 2026**):

1. `HerShield_AI_Phase2_System_Architecture.drawio` — Editable Draw.io Phase 2 system architecture diagram *(updated 17 Dec)*
2. `HerShield_AI_Phase2_Architecture.svg` — High-resolution vector system architecture diagram *(updated 17 Dec)*
3. `HerShield_AI_Phase2_Polyglot_ERD.svg` — Vector polyglot Entity-Relationship model *(updated 17 Dec)*
4. `HerShield_AI_Phase2_Diagrams.md` — GitHub-native Mermaid suite (ERD, C4 Component, Use Case, Data Flow & Runtime Sequences) *(updated 17 Dec)*
5. `HerShield_AI_Phase2_System_Architecture.png`, `HerShield_AI_Phase2_Polyglot_ERD.png`, `HerShield_AI_Phase2_Use_Case_Diagram.png`, `HerShield_AI_Phase2_UML_Sequence_Diagram.png`, `HerShield_AI_Phase2_Data_Flow_Diagram.png`, `HerShield_AI_Phase2_C4_Component_Diagram.png` — High-resolution `2160px` Phase 2 PNG exports *(regenerated 17 Dec)*

---

## 1. Polyglot Entity-Relationship Diagram (Mermaid)

```mermaid
erDiagram
    FIREBASE_AUTH ||--|| USER_PROFILE : "uid (Cloud Firestore)"
    USER_PROFILE ||--o{ TRUSTED_CONTACT : "1:N subcollection"
    USER_PROFILE ||--o{ SAVED_CHECKLIST : "1:N subcollection (hybrid)"
    USER_PROFILE ||--o{ STARRED_CHAT : "1:N subcollection (hybrid)"
    FIREBASE_AUTH ||--|| PG_USER : "uid sync (PostgreSQL)"
    PG_USER ||--o{ PCOS_LOG : "1:N (ON DELETE CASCADE)"

    USER_PROFILE {
        string uid PK "Firebase Auth UID"
        string name
        string email
        string safetyStatus "Optional / legacy field (removed from Dashboard UI)"
        timestamp createdAt
        timestamp lastCheckIn
    }

    TRUSTED_CONTACT {
        string contactId PK
        string userId FK "users/{uid}/contacts"
        string name
        string relationship
        string phoneNote
        string email
        boolean isPrimary "Atomic writeBatch"
        timestamp createdAt
    }

    SAVED_CHECKLIST {
        string checklistId PK "users/{uid}/checklists"
        string title
        json items "text, done, section"
        number createdAt
        number updatedAt "Firestore + localStorage mirror"
    }

    STARRED_CHAT {
        string chatId PK "users/{uid}/starredChats"
        string title
        json messages "role, text, followUps, checks"
        number createdAt
        number updatedAt "Firestore + localStorage mirror"
    }

    PG_USER {
        serial id PK
        text uid UK
        text email
        timestamp created_at
    }

    PCOS_LOG {
        serial id PK
        integer user_id FK
        date log_date
        integer cycle_day "CHECK 1..180, nullable"
        integer pain_level "CHECK 0..10, nullable"
        integer fatigue_level "CHECK 0..10, nullable"
        integer acne_severity "CHECK 0..5, nullable"
        real sleep_hours "CHECK 0..24, nullable"
        text mood "nullable"
        text menstrual_flow "CHECK None|Spotting|Light|Medium|Heavy, nullable"
        text focus_mode "CHECK Cycle|PCOS|Perimenopause|Postpartum, nullable (indexed)"
        timestamp created_at
    }

    LIVE_LOCATION_ROOM {
        string sessionId PK "Ephemeral RAM only"
        string hostToken "Timing-safe write auth"
        number lat
        number lng
        string label
        boolean active
        number expiresAt "30m TTL, extendable <=2h via /extend"
    }

    BROWSER_OFFLINE_CACHE {
        string key PK "localStorage + sessionStorage"
        json cachedContacts "Offline SOS & Contacts fallback"
        json savedPlaces "Offline Saved Safe Places"
        json checklists "Guest local + UID mirror (pendingUploads)"
        json starredChats "Guest local + UID mirror (pendingUploads)"
        json checkInTimer "hershield_checkin (CheckInWatcher)"
        json sosLiveTab "sessionStorage hershield_sos_live"
        json eduProgress "hershield_edu_completed & edu_steps"
        string theme "light | dark"
        string language "9 languages + RTL (incl. pa ਪੰਜਾਬੀ)"
        string focusMode "Cycle | PCOS | Perimenopause | Postpartum"
    }
```

---

## 2. System & C4 Component Architecture (Mermaid)

```mermaid
flowchart LR
    subgraph Client["1. Client SPA & Offline PWA (React 18 + Tailwind Dark/Light · #6D28D9)"]
        UI_SOS["SOS (Member-Gated) + Global Quick SOS<br/>SosLiveKeeper, CheckInWatcher, Call, Fake Call & Voice"]
        UI_MAP["Nearby Help, Women-Only Stays &amp;<br/>Saved Safe Places (Leaflet + IP/Search Fallback)"]
        UI_PCOS["Women's Symptom Tracker<br/>4 Separated Modes, Mode Filter, 6 KPIs, CSV &amp; PDF"]
        UI_AI["Persistent Gemini ChatWidget &amp; /assistant<br/>Checklists, &lt;&lt;FOLLOWUPS&gt;&gt;, Starred, Quick Exit Wipe"]
        UI_EDU["Interactive Quizzes (/education/:id) &amp; FirstVisitTour<br/>4 Topic Filters, Steps &amp; Progress Ring"]
        CACHE["Hybrid Client Cache &amp; Chunked Workbox PWA<br/>manualChunks + userListStore + CheckIn/SOS Stores"]
    end

    subgraph Server["2. Express 5 Unified Server (Node.js 22 · Port 3000)"]
        AUTH["Firebase Admin Auth<br/>requireAuth + Rate Limiter"]
        API_PCOS["Symptom REST API + Drizzle<br/>GET (?focusMode=)/POST/PATCH/PUT/DELETE"]
        API_LIVE["Ephemeral Live Share Engine<br/>POST /live-share, /update, /extend, /stop + SSE"]
        API_GEO["Geo &amp; Routing Proxy<br/>/nearby-places /geocode /reverse-geocode /approx-location /route"]
        API_AI["Gemini AI Proxy (SSE + Failover)<br/>7-Region Prompt Whitelist + &lt;&lt;FOLLOWUPS&gt;&gt;"]
    end

    subgraph Stores["3. Polyglot Persistence &amp; External Services"]
        FB["Firebase Auth &amp; Cloud Firestore<br/>users/{uid}/contacts, checklists, starredChats"]
        PG["Cloud SQL PostgreSQL (3NF)<br/>users 1:N pcos_logs (+ mode/date index)"]
        OSM["OSM Overpass, Nominatim<br/>&amp; OSRM Foot Router"]
        GEMINI["Google Gemini API (@google/genai)<br/>3.5-flash-lite -&gt; 4-hydrogen (LOW)"]
    end

    UI_SOS --> CACHE
    UI_MAP --> CACHE
    UI_EDU --> CACHE
    UI_AI --> CACHE
    UI_SOS <--> FB
    UI_AI <--> FB
    UI_SOS --> API_LIVE
    UI_MAP --> API_GEO
    UI_PCOS --> AUTH --> API_PCOS --> PG
    UI_AI --> API_AI --> GEMINI
    API_GEO --> OSM
```

---

## 3. UML Use Case & Privilege Boundary Diagram (Mermaid)

```mermaid
flowchart LR
    Visitor(["Visitor / Guest (Unauthenticated)"])
    Member(["Signed-In Member (Firebase Auth)"])
    Contact(["Trusted Contact (Share Link)"])

    UC_DANGER["Dial 112 / 911 / 999 / 110 & View Locked SOS Prompt"]
    UC2["Find Nearby Help, Women-Only Stays & Walking Routes"]
    UC3["Bookmark Saved Safe Places (Offline)"]
    UC4["View 30-Min Live Share Map (/track/:id)"]
    UC5["Ask AI (/assistant & Floating ChatWidget):<br/>Tick Checklists, Star Chats, Urgency SOS & Quick Exit Wipe"]
    UC6["Complete Interactive Lessons &amp; Quizzes (/education/:id),<br/>10 Guides, 8 Health Modules, 7 Regions &amp; 9-Lang UX (incl. pa)"]
    UC_AUTH["Register / Sign In / Reset Password (Firebase Auth)"]
    UC_SOS["SOS, Global Quick SOS, Check-In Timer, SosLiveKeeper, Call &amp; Fake Call"]
    UC7["Manage Trusted Contacts, ChecklistSidebar &amp; Sync Starred Chats"]
    UC8["Log, Edit, Mode-Filter &amp; Export Symptoms (4 Modes, 6 KPIs, CSV/PDF)"]

    Visitor --> UC_DANGER
    Visitor --> UC2
    Visitor --> UC3
    Visitor --> UC4
    Visitor --> UC5
    Visitor --> UC6
    Visitor --> UC_AUTH

    Member --> Visitor
    Member --> UC_SOS
    Member --> UC7
    Member --> UC8
    Contact --> UC4
```

---

## 4. Phase 2 Runtime Sequence Flows (Mermaid)

```mermaid
sequenceDiagram
    participant U as Member / Visitor Browser
    participant LS as localStorage Cache
    participant FB as Cloud Firestore
    participant API as Express Server
    participant Auth as Firebase Admin
    participant PG as Cloud SQL PostgreSQL
    participant OSM as Overpass / Nominatim / OSRM
    participant AI as Gemini API (@google/genai)
    participant Watch as Contact (/track/:id)

    Note over U,PG: 1. Women's Symptom Tracker (4 Separated Modes, Create, Edit, Filter, CSV & Print PDF)
    U->>API: GET (?focusMode=) / POST / PATCH /api/pcos-logs (Bearer ID Token)
    API->>Auth: verifyFirebaseIdToken(token)
    Auth-->>API: decoded uid + email
    API->>PG: SELECT / INSERT / UPDATE pcos_logs WHERE user_id = users.id (+ mode index)
    PG-->>API: ordered rows (nulls, menstrual_flow & 4-mode focus_mode preserved)
    API-->>U: logs + 6 KPIs + 4 chart analytics (CSV export & print report ready)

    Note over U,OSM: 2. Nearby Emergency Services, Women-Only Stays &amp; GPS/IP Resilience
    U->>API: GET /api/nearby-places?lat=...&amp;lng=... (plus /reverse-geocode or /approx-location)
    API->>OSM: Overpass + Nominatim (+ ipwho.is / geojs.io city fallback if GPS blocked)
    OSM-->>API: sorted verified places (excludes generic mixed hotels)
    API-->>U: categorized places + short street/city label + auto search bar if GPS unavailable
    U->>LS: Save / remove bookmarked Safe Places (accessible offline)

    Note over U,OSM: 3. Live Walking Route Calculation
    U->>API: GET /api/route?fromLat=...&amp;toLat=...
    API->>OSM: OSRM Foot route GeoJSON request (5m TTL cache)
    OSM-->>API: distanceKm, durationMin, geometry
    API-->>U: walking polyline on Leaflet map (Home &amp; /location)

    Note over U,Watch: 4. Registered-Only SOS, Check-In Timer, Fake Call &amp; Persistent Live Share
    Note right of U: Guests see 112/911/999 + Log In / Register soft gate
    U->>API: Member triggers SOS / CheckInWatcher -> POST /api/live-share
    API-->>U: sessionId + hostToken + /track/:id (SosLiveKeeper persists across pages)
    Watch->>API: EventSource /api/live-share/:id/stream
    U->>API: POST /api/live-share/:id/update or /extend (X-Host-Token, up to 2h)
    API-->>Watch: SSE event: update (lat, lng)

    Note over U,AI: 5. Persistent "Ask AI" ChatWidget, Checklists, Starred Chats &amp; Quick Exit
    U->>U: detectUrgentMessage() -> inline Call &amp; Open SOS card if urgent
    U->>API: POST /api/ai/chat/stream (message, history, language, whitelisted region)
    API->>AI: buildAssistantSystemInstruction (checklist + &lt;&lt;FOLLOWUPS&gt;&gt; + failover)
    AI-->>API: streamed tokens + &lt;&lt;FOLLOWUPS&gt;&gt; JSON
    API-->>U: SSE delta chunks -> ChatMarkdown (- [ ] tick-off checklists) + chips
    U->>LS: Persist Saved Checklist / Starred Chat locally (immediate UI sync)
    U->>FB: Signed-in sync to users/{uid}/checklists &amp; starredChats (pendingUploads retry)
    Note right of U: Quick Exit (/focus-notes) immediately wipes & closes ChatContext
```
