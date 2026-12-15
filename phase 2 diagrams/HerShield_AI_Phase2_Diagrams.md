# HerShield AI — Phase 2 Architecture & Database Diagrams

Phase 1 baseline diagrams remain preserved in `phase 1 diagrams/`. This `phase 2 diagrams/` folder documents the full Phase 2 polyglot persistence, real-time geolocation, Women's Symptom Tracker, offline resilience, registered-only SOS 2.0 (One-Tap Call, Fake Call & Global Quick SOS), and concise AI safety assistant architecture (updated **15 December 2026**):

1. `HerShield_AI_Phase2_System_Architecture.drawio` — Editable Draw.io Phase 2 system architecture diagram *(updated 15 Dec)*
2. `HerShield_AI_Phase2_Architecture.svg` — High-resolution vector system architecture diagram *(updated 15 Dec)*
3. `HerShield_AI_Phase2_Polyglot_ERD.svg` — Vector polyglot Entity-Relationship model *(updated 15 Dec)*
4. `HerShield_AI_Phase2_Diagrams.md` — GitHub-native Mermaid suite (ERD, C4 Component, Use Case, Data Flow & Runtime Sequences) *(updated 15 Dec)*
5. `HerShield_AI_Phase2_System_Architecture.png`, `HerShield_AI_Phase2_Use_Case_Diagram.png`, `HerShield_AI_Phase2_UML_Sequence_Diagram.png`, `HerShield_AI_Phase2_Data_Flow_Diagram.png`, `HerShield_AI_Phase2_C4_Component_Diagram.png` — High-resolution Phase 2 PNG exports *(regenerated 15 Dec)*

---

## 1. Polyglot Entity-Relationship Diagram (Mermaid)

```mermaid
erDiagram
    FIREBASE_AUTH ||--|| USER_PROFILE : "uid (Cloud Firestore)"
    USER_PROFILE ||--o{ TRUSTED_CONTACT : "1:N subcollection"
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
        string userId FK "Parent path"
        string name
        string relationship
        string phoneNote
        string email
        boolean isPrimary "Atomic writeBatch"
        timestamp createdAt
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
        text focus_mode "CHECK Cycle & PCOS|Perimenopause|Postpartum, nullable"
        timestamp created_at
    }

    LIVE_LOCATION_ROOM {
        string sessionId PK "Ephemeral RAM only"
        string hostToken "Timing-safe write auth"
        number lat
        number lng
        string label
        boolean active
        number expiresAt "5-60m Auto TTL purge"
    }

    BROWSER_OFFLINE_CACHE {
        string key PK "localStorage only"
        json cachedContacts "Offline SOS & Contacts fallback (signed-in)"
        json savedPlaces "Offline Saved Safe Places"
        string theme "light | dark"
        string language "8 languages (RTL)"
        string focusMode "Symptom tracker mode pref"
    }
```

---

## 2. System & C4 Component Architecture (Mermaid)

```mermaid
flowchart LR
    subgraph Client["1. Client SPA & Offline PWA (React 18 + Tailwind Dark/Light · #6D28D9)"]
        UI_SOS["SOS 2.0 (Member-Gated) + Global Quick SOS<br/>One-Tap tel: Call, Fake Call, Voice & 112/110"]
        UI_MAP["Nearby Help, Women-Only Stays &<br/>Saved Safe Places (Leaflet)"]
        UI_PCOS["Women's Symptom Tracker<br/>3 Modes, Flow, 6 KPIs, Edit, CSV & Print PDF"]
        UI_AI["Concise Gemini AI Assistant<br/>SSE Stream + Voice + 8-Lang RTL"]
        CACHE["Browser localStorage &<br/>Workbox Offline PWA"]
    end

    subgraph Server["2. Express 5 Unified Server (Node.js 22 · Port 3000)"]
        AUTH["Firebase Admin Auth<br/>requireAuth + Rate Limiter"]
        API_PCOS["Symptom REST API + Drizzle<br/>GET/POST/PATCH/PUT/DELETE"]
        API_LIVE["Ephemeral Live Share Engine<br/>POST + SSE /stream (RAM)"]
        API_GEO["Geo & Routing Proxy<br/>/nearby-places /geocode /route"]
        API_AI["Gemini AI Proxy<br/>/api/ai/chat/stream (Failover)"]
    end

    subgraph Stores["3. Polyglot Persistence & External Services"]
        FB["Firebase Auth & Cloud Firestore<br/>users/{uid}/contacts"]
        PG["Cloud SQL PostgreSQL (3NF)<br/>users 1:N pcos_logs"]
        OSM["OSM Overpass, Nominatim<br/>& OSRM Foot Router"]
        GEMINI["Google Gemini API (@google/genai)<br/>3.5-flash-lite -> 4-hydrogen (LOW)"]
    end

    UI_SOS --> CACHE
    UI_MAP --> CACHE
    UI_SOS <--> FB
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
    UC5["Chat with Unified AI Safety Assistant (SSE + Voice)"]
    UC6["Quick Exit 2x Esc (/focus-notes), Guides, 5 Regions & 8-Lang UX"]
    UC_AUTH["Register / Sign In / Reset Password (Firebase Auth)"]
    UC_SOS["SOS 2.0, Global Quick SOS, One-Tap Contact Call & Fake Call"]
    UC7["Manage Trusted Contacts (CRUD + Offline Cache + Call)"]
    UC8["Log, Edit, Filter & Export Symptom Data (6 KPIs, CSV/PDF)"]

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
    participant API as Express Server
    participant Auth as Firebase Admin
    participant PG as Cloud SQL PostgreSQL
    participant OSM as Overpass / Nominatim / OSRM
    participant Watch as Contact (/track/:id)

    Note over U,PG: 1. Women's Symptom Tracker (Create, Edit, Export CSV & Print Report)
    U->>API: GET / POST / PATCH /api/pcos-logs (Bearer ID Token)
    API->>Auth: verifyFirebaseIdToken(token)
    Auth-->>API: decoded uid + email
    API->>PG: SELECT / INSERT / UPDATE pcos_logs WHERE user_id = users.id
    PG-->>API: ordered rows (nulls, menstrual_flow & focus_mode preserved)
    API-->>U: logs + 6 KPIs + 4 chart analytics (CSV export & print report ready)

    Note over U,OSM: 2. Nearby Emergency Services, Women-Only Stays & Offline Safe Places
    U->>API: GET /api/nearby-places?lat=...&lng=...
    API->>OSM: Overpass + Nominatim lookup (Services + women_accommodation)
    OSM-->>API: sorted verified places (excludes generic mixed hotels)
    API-->>U: categorized places + Google Maps women-only stays fallback link
    U->>LS: Save / remove bookmarked Safe Places (accessible offline)

    Note over U,OSM: 3. Live Walking Route Calculation
    U->>API: GET /api/route?fromLat=...&toLat=...
    API->>OSM: OSRM Foot route GeoJSON request (5m TTL cache)
    OSM-->>API: distanceKm, durationMin, geometry
    API-->>U: walking polyline on Leaflet map (Home & /location)

    Note over U,Watch: 4. Registered-Only SOS 2.0, One-Tap Call, Fake Call & Ephemeral Live Share
    Note right of U: Guests see 112/911/999 + Log In / Register soft gate
    U->>API: Member triggers SOS / Global Quick SOS -> POST /api/live-share
    API-->>U: sessionId + hostToken + /track/:id (reads cachedContacts if offline)
    Watch->>API: EventSource /api/live-share/:id/stream
    U->>API: POST /api/live-share/:id/update (X-Host-Token)
    API-->>Watch: SSE event: update (lat, lng)
```
