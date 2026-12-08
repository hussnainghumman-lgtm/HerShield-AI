# HerShield AI — Phase 2 Architecture & Database Diagrams

Phase 1 diagrams remain untouched in `phase 1 diagrams/`. This `phase 2 diagrams/` folder documents all Phase 2 architecture, polyglot persistence, and real-time extensions:

1. `HerShield_AI_Phase2_System_Architecture.drawio` — Editable Draw.io Phase 2 architecture diagram
2. `HerShield_AI_Phase2_System_Architecture.png` — High-resolution PNG export of the Phase 2 system architecture diagram
3. `HerShield_AI_Phase2_Architecture.svg` — Vector Phase 2 system architecture overview
4. `HerShield_AI_Phase2_Use_Case_Diagram.png` — Phase 2 UML Use Case Diagram (public SOS/Nearby Help vs. member PCOS Tracker & Contacts)
5. `HerShield_AI_Phase2_UML_Sequence_Diagram.png` — Phase 2 UML Sequence Diagram (Auth, PostgreSQL PCOS logs, SOS SSE, OSRM Walking Routes & Gemini AI)
6. `HerShield_AI_Phase2_Data_Flow_Diagram.png` — Phase 2 Polyglot Data Flow Diagram (Firestore, PostgreSQL, Express Proxies, Ephemeral RAM & PWA)
7. `HerShield_AI_Phase2_C4_Component_Diagram.png` — Phase 2 C4 Component Diagram (Level 3)
8. `HerShield_AI_Phase2_Polyglot_ERD.svg` — Polyglot persistence model (Cloud Firestore + Cloud SQL PostgreSQL + Ephemeral Live Share Memory)

## Polyglot Entity-Relationship Diagram (Mermaid)

```mermaid
erDiagram
    FIREBASE_AUTH ||--|| USER_PROFILE : "uid (Cloud Firestore)"
    USER_PROFILE ||--o{ TRUSTED_CONTACT : "1:N subcollection"
    FIREBASE_AUTH ||--|| PG_USER : "uid sync (PostgreSQL)"
    PG_USER ||--o{ PCOS_LOG : "1:N (ON DELETE CASCADE)"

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
        timestamp created_at
    }

    LIVE_LOCATION_ROOM {
        string sessionId PK "Ephemeral RAM only"
        string hostToken "Write auth secret"
        number lat
        number lng
        boolean active
        number expiresAt "Auto TTL purge"
    }
```

## Phase 2 Runtime Data Flows

```mermaid
sequenceDiagram
    participant U as Member / Visitor Browser
    participant API as Express Server
    participant Auth as Firebase Admin
    participant PG as Cloud SQL PostgreSQL
    participant OSRM as OSRM / OSM
    participant Watch as Contact (/track/:id)

    U->>API: GET /api/pcos-logs (Bearer ID Token)
    API->>Auth: verifyFirebaseIdToken(token)
    Auth-->>API: decoded uid + email
    API->>PG: SELECT pcos_logs WHERE user_id = users.id
    PG-->>API: ordered rows (nulls preserved)
    API-->>U: logs + KPIs + 4 chart analytics

    U->>API: GET /api/route?fromLat=...&toLat=...
    API->>OSRM: Foot route GeoJSON request
    OSRM-->>API: distanceKm, durationMin, geometry
    API-->>U: walking polyline on Leaflet map (Home & /location)

    U->>API: POST /api/live-share (SOS or Nearby Help)
    API-->>U: sessionId + hostToken + /track/:id
    Watch->>API: EventSource /api/live-share/:id/stream
    U->>API: POST /api/live-share/:id/update (X-Host-Token)
    API-->>Watch: SSE event: update (lat, lng)
```
