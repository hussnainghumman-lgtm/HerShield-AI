import html
import os
import subprocess

CHROME_BIN = (
    "/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/"
    "chrome-headless-shell"
)
OUT_DIR = os.path.abspath("diagrams/phase2")
TMP_DIR = "/tmp/hershield_phase2_diagrams"

os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(TMP_DIR, exist_ok=True)


def esc(val):
    return html.escape(str(val), quote=True)


def render_svg_to_png(svg_markup, name, width=2400, height=1440):
    html_path = os.path.join(TMP_DIR, f"{name}.html")
    png_path = os.path.join(OUT_DIR, f"{name}.png")
    html_doc = f"""<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * {{ box-sizing: border-box; margin: 0; padding: 0; }}
  html, body {{
    width: {width}px;
    height: {height}px;
    background: #ffffff;
    overflow: hidden;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  }}
  svg {{
    width: {width}px;
    height: {height}px;
    display: block;
  }}
</style>
</head>
<body>
{svg_markup}
</body>
</html>
"""
    with open(html_path, "w", encoding="utf-8") as f:
        f.write(html_doc)

    cmd = [
        CHROME_BIN,
        "--headless",
        "--no-sandbox",
        "--disable-gpu",
        "--hide-scrollbars",
        f"--window-size={width},{height}",
        f"--screenshot={png_path}",
        f"file://{html_path}",
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    print(f"Generated {png_path}")


def svg_header(title, subtitle, width=2400, height=1440):
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}">
  <defs>
    <marker id="arr-dark" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#334155" />
    </marker>
    <marker id="arr-blue" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#1d4ed8" />
    </marker>
    <marker id="arr-teal" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#0f766e" />
    </marker>
    <marker id="arr-amber" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#b45309" />
    </marker>
    <marker id="arr-rose" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#be123c" />
    </marker>
    <marker id="arr-purple" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#6d28d9" />
    </marker>
    <filter id="card-shadow" x="-5%" y="-5%" width="110%" height="115%">
      <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#0f172a" flood-opacity="0.06"/>
    </filter>
  </defs>
  <rect width="{width}" height="{height}" fill="#ffffff"/>
  <text x="{width // 2}" y="54" text-anchor="middle" font-size="36" font-weight="800" fill="#0f172a">{esc(title)}</text>
  <text x="{width // 2}" y="88" text-anchor="middle" font-size="18" font-weight="500" fill="#475569">{esc(subtitle)}</text>
"""


def card(x, y, w, h, title, lines, fill="#f8fafc", stroke="#334155", title_color="#0f172a", highlight_line=None, align="middle"):
    tx = x + w // 2 if align == "middle" else x + 24
    anchor = "middle" if align == "middle" else "start"
    out = [
        f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="16" fill="{fill}" stroke="{stroke}" stroke-width="2.5" filter="url(#card-shadow)" />',
        f'<text x="{tx}" y="{y + 38}" text-anchor="{anchor}" font-size="21" font-weight="800" fill="{title_color}">{esc(title)}</text>',
    ]
    curr_y = y + 70
    for idx, line in enumerate(lines):
        is_hl = highlight_line is not None and idx == highlight_line
        weight = "700" if is_hl else "500"
        color = title_color if is_hl else "#334155"
        out.append(
            f'<text x="{tx}" y="{curr_y}" text-anchor="{anchor}" font-size="15.5" font-weight="{weight}" fill="{color}">{esc(line)}</text>'
        )
        curr_y += 25
    return "\n".join(out)


def badge_label(x, y, text, color="#334155", bg="#ffffff"):
    w = max(72, len(text) * 9 + 20)
    return (
        f'<rect x="{x - w // 2}" y="{y - 16}" width="{w}" height="28" rx="6" fill="{bg}" stroke="#cbd5e1" stroke-width="1"/>'
        f'<text x="{x}" y="{y + 3}" text-anchor="middle" font-size="13.5" font-weight="700" fill="{color}">{esc(text)}</text>'
    )


def footer_note(text, width=2400, height=1440):
    return f'<text x="{width // 2}" y="{height - 28}" text-anchor="middle" font-size="14.5" font-style="italic" fill="#64748b">{esc(text)}</text></svg>'


def build_polyglot_er_diagram():
    parts = [
        svg_header(
            "HerShield AI Phase 2 - Polyglot Persistence & 3NF Relational ER Diagram",
            "Cloud Firestore NoSQL OLTP Store (100 Demo Users / 200 Contacts) + Normalized 3NF SQLite OLAP Store & PySpark ETL",
        )
    ]

    # Left Super-Zone: Cloud Firestore NoSQL (OLTP)
    parts.append('<rect x="60" y="125" width="760" height="920" rx="20" fill="#fff1f2" stroke="#be123c" stroke-width="2.5" stroke-dasharray="10 6"/>')
    parts.append('<text x="440" y="165" text-anchor="middle" font-size="22" font-weight="800" fill="#9f1239">1. Cloud Firestore NoSQL Document Store (OLTP - Unchanged)</text>')
    parts.append('<text x="440" y="192" text-anchor="middle" font-size="14.5" fill="#881337">Project: hershield-ai-80fbc • Strict Owner Isolation: request.auth.uid == userId</text>')

    parts.append(card(
        110, 225, 660, 270,
        "Collection: users / {userId}",
        [
            "PK  uid: string (Firebase Auth UID - 100 demo docs)",
            "name: string (3..100 chars)",
            "email: string (*@example.test)",
            "safetyStatus: enum ('Safe' | 'Needs Check-In (Demo)')",
            "createdAt: timestamp (immutable via Security Rules)",
            "updatedAt: timestamp",
            "Security: request.auth.uid == userId on read & write",
        ],
        fill="#ffffff", stroke="#be123c", title_color="#9f1239", highlight_line=0, align="left"
    ))

    parts.append(card(
        110, 565, 660, 290,
        "Subcollection: users / {userId} / contacts / {id}",
        [
            "PK  id: string (auto-generated doc ID - 200 demo docs)",
            "FK  parent path userId -> users/{userId}",
            "name: string (1..100 chars)",
            "relationship: string (1..100 chars)",
            "phoneNote: string (0..50 chars)",
            "email: string (0..150 chars)",
            "isPrimary: boolean (atomic writeBatch single-primary toggle)",
            "createdAt: timestamp (immutable on update)",
        ],
        fill="#ffffff", stroke="#be123c", title_color="#9f1239", highlight_line=0, align="left"
    ))

    # 1:N line between users and contacts
    parts.append('<line x1="440" y1="495" x2="440" y2="565" stroke="#be123c" stroke-width="3" marker-end="url(#arr-rose)"/>')
    parts.append(badge_label(440, 528, "1 : N Owned Subcollection (No GPS stored)", color="#9f1239", bg="#fff1f2"))

    # Ephemeral RAM box at bottom of left column
    parts.append(card(
        110, 885, 660, 130,
        "Ephemeral In-Memory Live Rooms (lib/liveLocationStore.js)",
        [
            "Volatile Map<sessionId, Room> (0 disk persistence, 15m TTL)",
            "HMAC/TimingSafe Tokens: ownerToken (push GPS) & shareToken (SSE stream)",
            "Purged automatically on Stop or TTL expiry (privacy-by-design)",
        ],
        fill="#ffffff", stroke="#0f766e", title_color="#0f766e", highlight_line=0, align="left"
    ))

    # Right Super-Zone: SQLite 3NF Relational Database (OLAP / Reference)
    parts.append('<rect x="860" y="125" width="1480" height="920" rx="20" fill="#f0fdf4" stroke="#0f766e" stroke-width="2.5"/>')
    parts.append('<text x="1600" y="165" text-anchor="middle" font-size="22" font-weight="800" fill="#0f766e">2. Embedded SQLite 3NF Relational OLAP / Reference Store (lib/analyticsDb.js)</text>')
    parts.append('<text x="1600" y="192" text-anchor="middle" font-size="14.5" fill="#115e59">PRAGMA foreign_keys = ON • Prepared Parameterized Statements • Indexed JOIN / GROUP BY + PySpark Local ETL</text>')

    # Table 1: regions
    parts.append(card(
        910, 230, 580, 260,
        "Table: regions (Dimension - 3NF)",
        [
            "PK  region_id : TEXT  ('eu-de', 'uk', 'us-ca', 'pk', 'intl')",
            "label : TEXT NOT NULL",
            "language_default : TEXT NOT NULL ('de' | 'en')",
            "emergency_number : TEXT NOT NULL ('112', '999 / 112', '911'...)",
            "police_number : TEXT NOT NULL",
            "helpline_note : TEXT NOT NULL",
        ],
        fill="#ffffff", stroke="#1d4ed8", title_color="#1d4ed8", highlight_line=0, align="left"
    ))

    # Table 2: safety_categories
    parts.append(card(
        1710, 230, 580, 200,
        "Table: safety_categories (Dimension - 3NF)",
        [
            "PK  category_id : TEXT ('police', 'hospital', 'pharmacy', 'women_support')",
            "label : TEXT NOT NULL",
            "description : TEXT NOT NULL",
            "Eliminates repeated category labels via FK normalization",
        ],
        fill="#ffffff", stroke="#6d28d9", title_color="#6d28d9", highlight_line=0, align="left"
    ))

    # Table 3: district_safety_metrics
    parts.append(card(
        910, 580, 620, 320,
        "Table: district_safety_metrics (Fact / Analytical)",
        [
            "PK  metric_id : INTEGER PRIMARY KEY AUTOINCREMENT",
            "FK  region_id : TEXT REFERENCES regions(region_id) ON DELETE CASCADE",
            "district_name : TEXT NOT NULL",
            "hour_band : TEXT CHECK (IN ('day', 'evening', 'late_night'))",
            "lighting_score : REAL CHECK (0..100)",
            "support_density_score : REAL CHECK (0..100)",
            "safety_index : REAL CHECK (0..100)",
            "sample_count : INTEGER CHECK (>= 0)",
            "INDEX idx_metrics_region_hour (region_id, hour_band)",
        ],
        fill="#ffffff", stroke="#0f766e", title_color="#0f766e", highlight_line=8, align="left"
    ))

    # Table 4: resource_coverage_logs
    parts.append(card(
        1660, 580, 630, 320,
        "Table: resource_coverage_logs (Fact / Telemetry)",
        [
            "PK  log_id : INTEGER PRIMARY KEY AUTOINCREMENT",
            "FK  region_id : TEXT REFERENCES regions(region_id) ON DELETE CASCADE",
            "FK  category_id : TEXT REFERENCES safety_categories(category_id)",
            "coarse_grid : TEXT NOT NULL (2-decimal grid only, 0 PII)",
            "places_found : INTEGER CHECK (>= 0)",
            "source : TEXT NOT NULL ('baseline' | 'overpass' | 'nominatim')",
            "recorded_at : TEXT DEFAULT (datetime('now'))",
            "INDEX idx_coverage_region_cat (region_id, category_id)",
        ],
        fill="#ffffff", stroke="#b45309", title_color="#b45309", highlight_line=7, align="left"
    ))

    # PySpark badge strip inside SQLite box
    parts.append(card(
        910, 925, 1380, 95,
        "PySpark Local ETL Pipeline (scripts/pyspark_safety_etl.py)",
        [
            "SparkSession local[*] -> DataFrame groupBy('region_id', 'district_name', 'hour_band').agg(avg('lighting_score'), avg('support_density_score')) -> writes batch aggregates into district_safety_metrics",
        ],
        fill="#fffbeb", stroke="#b45309", title_color="#92400e", align="left"
    ))

    # FK relationships inside SQLite
    # regions -> district_safety_metrics
    parts.append('<line x1="1200" y1="490" x2="1200" y2="580" stroke="#1d4ed8" stroke-width="3" marker-end="url(#arr-blue)"/>')
    parts.append(badge_label(1130, 535, "1 : N FK region_id", color="#1d4ed8", bg="#f0fdf4"))

    # regions -> resource_coverage_logs
    parts.append('<path d="M 1490 360 L 1585 360 L 1585 710 L 1660 710" fill="none" stroke="#1d4ed8" stroke-width="3" marker-end="url(#arr-blue)"/>')
    parts.append(badge_label(1585, 515, "1 : N FK region_id", color="#1d4ed8", bg="#f0fdf4"))

    # safety_categories -> resource_coverage_logs
    parts.append('<line x1="1990" y1="430" x2="1990" y2="580" stroke="#6d28d9" stroke-width="3" marker-end="url(#arr-purple)"/>')
    parts.append(badge_label(1990, 505, "1 : N FK category_id", color="#6d28d9", bg="#f0fdf4"))

    # Bottom DB Architecture / Course Concepts Card
    parts.append(card(
        60, 1080, 2280, 290,
        "Fundamentals of Database Technologies: Architectural Decisions & Trade-offs",
        [
            "• Polyglot Persistence: Cloud Firestore NoSQL handles authenticated OLTP user profiles and nested trusted contacts (AP/low-latency schema flexibility); SQLite 3NF handles relational OLAP safety metrics & coverage telemetry (ACID transactions, strict CHECK & FK constraints).",
            "• Third Normal Form (3NF) & Referential Integrity: Separating regions and safety_categories lookup dimensions eliminates transitive and partial dependencies while ON DELETE CASCADE enforces relational integrity across fact tables.",
            "• Query Optimization & EXPLAIN QUERY PLAN: Composite B-Tree indexes (idx_metrics_region_hour, idx_coverage_region_cat) replace full table scans with indexed lookups (SEARCH m USING INDEX idx_metrics_region_hour) across JOIN + GROUP BY queries.",
            "• Parameterized Queries & Privacy-by-Design: All prepared statements bind '?' placeholders against SQL injection; zero user emails or exact GPS points enter SQLite—only anonymized 2-decimal coarse grid counts are logged.",
            "• Distributed Processing Ready: PySpark local[*] ETL (scripts/pyspark_safety_etl.py) cleanly models batch partition aggregation from raw city lighting/POI JSON logs into the relational SQLite store.",
        ],
        fill="#f8fafc", stroke="#334155", title_color="#0f172a", align="left"
    ))

    parts.append(footer_note("HerShield AI Phase 2 • Polyglot ER Diagram covering Firestore NoSQL OLTP + SQLite 3NF Relational Schema + PySpark ETL"))
    render_svg_to_png("\n".join(parts), "HerShield_AI_Phase2_Polyglot_ER_Diagram")


def build_system_architecture():
    parts = [
        svg_header(
            "HerShield AI Phase 2 - System Architecture",
            "React 18 + Offline PWA, Express 5 Backend (OSRM Walking Routes, Live SSE Rooms, Gemini SSE), Firestore OLTP & SQLite 3NF OLAP",
        )
    ]

    # Row 1 (4 main horizontal blocks)
    parts.append(card(
        70, 145, 500, 295,
        "1. Client Frontend (React + PWA)",
        [
            "Home, SOS & 15m Live Share Toggle (/)",
            "Trusted Live Map Viewer (/track/:sessionId)",
            "Nearby Help + OSRM Walking Routes (/location)",
            "Dashboard + DB Insights Panel (/dashboard)",
            "AI Safety Chat (/assistant) & Contacts (/contacts)",
            "Double-Esc or Click Quick Exit (/focus-notes)",
            "Firebase Forgot Password + Workbox Offline PWA",
        ],
        fill="#eff6ff", stroke="#1d4ed8", title_color="#1d4ed8", highlight_line=6
    ))

    parts.append(card(
        640, 145, 520, 295,
        "2. Express 5 Unified Server (Port 3000)",
        [
            "POST /api/ai/chat & /stream (Gemini SSE)",
            "GET /api/nearby-places (OSM Cache + Coarse Log)",
            "GET /api/route (OSRM Walking Route + Fallback)",
            "GET /api/analytics/insights (SQLite 3NF JOIN/EXPLAIN)",
            "POST|GET /api/live-location/* (Ephemeral SSE Rooms)",
            "Per-IP Sliding Rate Limiters (lib/rateLimiter.js)",
            "Serves Vite Middleware (dev) & frontend/dist/ (prod)",
        ],
        fill="#f0fdf4", stroke="#0f766e", title_color="#0f766e", highlight_line=6
    ))

    parts.append(card(
        1230, 145, 510, 295,
        "3. External APIs & Proxied Services",
        [
            "Firebase Auth (100 Demo Users + Password Reset)",
            "Google Gemini: gemini-4-hydrogen (Server Key)",
            "OpenStreetMap Overpass + Nominatim Fallback",
            "OSRM Foot Router (router.project-osrm.org)",
            "Browser Geolocation watchPosition() (Opt-in Live)",
            "Zero Server API Keys Exposed in Client Bundle",
            "All External Fetches Time-Bounded & Guarded",
        ],
        fill="#fffbeb", stroke="#b45309", title_color="#b45309", highlight_line=6
    ))

    parts.append(card(
        1810, 145, 520, 295,
        "4. Polyglot Storage Layer",
        [
            "Cloud Firestore (OLTP - Unchanged Rules):",
            "  users/{uid} & users/{uid}/contacts/{id}",
            "Embedded SQLite 3NF (OLAP - lib/analyticsDb.js):",
            "  regions, safety_categories, district_metrics, logs",
            "In-Memory SSE Store (lib/liveLocationStore.js):",
            "  Ephemeral 15m TTL tracking rooms (0 persistence)",
            "PySpark Local ETL (scripts/pyspark_safety_etl.py)",
        ],
        fill="#fdf2f8", stroke="#be123c", title_color="#9f1239", highlight_line=5
    ))

    # Row 1 arrows
    parts.append('<line x1="570" y1="292" x2="640" y2="292" stroke="#1d4ed8" stroke-width="3" marker-end="url(#arr-blue)"/>')
    parts.append(badge_label(605, 292, "HTTPS", color="#1d4ed8"))
    parts.append('<line x1="1160" y1="292" x2="1230" y2="292" stroke="#0f766e" stroke-width="3" marker-end="url(#arr-teal)"/>')
    parts.append(badge_label(1195, 292, "Proxy", color="#0f766e"))
    parts.append('<line x1="1740" y1="292" x2="1810" y2="292" stroke="#b45309" stroke-width="3" marker-end="url(#arr-amber)"/>')
    parts.append(badge_label(1775, 292, "Sync", color="#b45309"))

    # Middle connector line from Storage Rules & Server to Row 2
    parts.append('<path d="M 2070 440 L 2070 495 L 360 495 L 360 545" fill="none" stroke="#334155" stroke-width="2.5" marker-end="url(#arr-dark)"/>')
    parts.append('<path d="M 900 440 L 900 495 L 1200 495 L 1200 545" fill="none" stroke="#0f766e" stroke-width="2.5" marker-end="url(#arr-teal)"/>')
    parts.append(badge_label(1060, 495, "Security Rules, Parameterized SQL & Token Auth", color="#334155"))

    # Row 2 (3 cards)
    parts.append(card(
        70, 545, 710, 315,
        "Security, Access Control & Token Guardrails",
        [
            "Firestore Security Rules (Unchanged): request.auth.uid == userId",
            "Live Stream Auth: 128-bit cryptographic ownerToken & shareToken",
            "Constant-Time Comparison: crypto.timingSafeEqual on all live pushes",
            "SQL Injection Defense: 100% prepared statements + allow-listed enums",
            "Rate Limiting: 20/min AI, 30/min Places/Routes, 120/min Live GPS push",
            "Client Guard: Automated scan ensures 0 API keys & 0 unsafe HTML sinks",
        ],
        fill="#fffbeb", stroke="#b45309", title_color="#92400e", highlight_line=5
    ))

    parts.append(card(
        845, 545, 710, 315,
        "Phase 2 Functional Upgrades & UX Resilience",
        [
            "OSRM Walking Routes: Leaflet Polyline, distance/ETA & turn instructions",
            "Live Location Rooms: WatchPosition GPS push -> SSE real-time contact map",
            "Database Insights Dashboard: Live 3NF lookup counts & EXPLAIN QUERY PLAN",
            "Double-Esc Quick Exit: Instant stealth redirect to /focus-notes anywhere",
            "Forgot Password Flow: Firebase sendPasswordResetEmail inline on /login",
            "Offline PWA + 5 Regional Helplines (EU/DE, UK, US/CA, PK, Intl) + EN/DE/FR",
        ],
        fill="#f0fdf4", stroke="#0f766e", title_color="#0f766e", highlight_line=5
    ))

    parts.append(card(
        1620, 545, 710, 315,
        "QA Testing, Linting & CI/CD Pipeline",
        [
            "Node Native Test Runner (npm test): Unit tests covering AI, Geo, DB, Live",
            "SQLite Tests: In-memory 3NF FK check, EXPLAIN index plan & bounds",
            "OSRM Route Tests: Mock geojson response, step parsing & direct fallback",
            "Live Store Tests: Token rejection, SSE snapshot & TTL expiry enforcement",
            "ESLint v10 (npm run lint) across backend & React SPA modules",
            "GitHub Actions CI (Node 22, npm install) + Vite Production Build",
        ],
        fill="#f5f3ff", stroke="#6d28d9", title_color="#6d28d9", highlight_line=5
    ))

    parts.append('<line x1="780" y1="702" x2="845" y2="702" stroke="#b45309" stroke-width="2.5" marker-end="url(#arr-amber)"/>')
    parts.append('<line x1="1555" y1="702" x2="1620" y2="702" stroke="#6d28d9" stroke-width="2.5" marker-end="url(#arr-purple)"/>')
    parts.append('<line x1="1200" y1="860" x2="1200" y2="935" stroke="#be123c" stroke-width="2.5" marker-end="url(#arr-rose)"/>')

    # Bottom Ethical & Privacy Boundary Banner
    parts.append(card(
        170, 935, 2060, 260,
        "Privacy-by-Design, Polyglot Isolation & Safety Boundaries",
        [
            "• Explicit Opt-In Sharing Only: Both SOS Simulation and 15-minute Live Location Rooms require direct user trigger and never auto-dispatch calls or external messages.",
            "• Zero Precise GPS Cloud Persistence: Ephemeral SSE rooms remain solely in volatile server RAM until stopped or expired; SQLite records only anonymized 2-decimal coarse grid counts.",
            "• Strict Separation of Concerns: Firestore remains untouched for OLTP user & contact data while embedded SQLite handles analytical reference queries without touching user PII.",
            "• Demo Safety Guardrails: 100 demo users & 200 trusted contacts are strictly fictional fixtures; real emergencies always direct clearly to 112 / 999 / 911 / Rescue 1122.",
        ],
        fill="#fff1f2", stroke="#be123c", title_color="#9f1239", align="left"
    ))

    parts.append(footer_note("HerShield AI Phase 2 • System Architecture (Polyglot DB, OSRM Walking Routes, Ephemeral SSE Live Tracking & PySpark ETL)"))
    render_svg_to_png("\n".join(parts), "HerShield_AI_Phase2_System_Architecture")


def build_dfd_diagram():
    parts = [
        svg_header(
            "HerShield AI Phase 2 - Level-1 Data Flow Diagram (DFD)",
            "End-to-End Flows for Live Location SSE Rooms, OSRM Walking Routes, Anonymous SQLite Telemetry, Gemini Streaming & Firestore CRUD",
        )
    ]

    # External Entities (Left)
    parts.append(card(70, 175, 380, 180, "User (Browser / PWA)", [
        "Email/Password Auth & Reset",
        "Browser Geolocation + WatchPosition",
        "AI Safety Prompts & Safe Arrival Timer",
        "Double-Esc Quick Exit Trigger",
    ], fill="#eff6ff", stroke="#1d4ed8", title_color="#1d4ed8"))

    parts.append(card(70, 560, 380, 165, "Trusted Contact Viewer", [
        "Opens Shared URL /track/:sessionId",
        "Subscribes via SSE EventSource",
        "Views Live Map Pin & Expiry Time",
    ], fill="#f0fdf4", stroke="#0f766e", title_color="#0f766e"))

    parts.append(card(70, 910, 380, 165, "PySpark Batch Job (Optional)", [
        "scripts/pyspark_safety_etl.py",
        "Reads Raw Lighting / POI Feeds",
        "Outputs Aggregated Index Scores",
    ], fill="#fffbeb", stroke="#b45309", title_color="#b45309"))

    # Processes (Center)
    parts.append(card(590, 160, 540, 170, "P1: Auth, Contacts & Safety Pages", [
        "Firebase Auth Login / Password Reset",
        "Firestore CRUD (Own Contacts & Status)",
        "Offline Workbox Shell + Decoy Notes",
    ], fill="#f8fafc", stroke="#334155", title_color="#0f172a"))

    parts.append(card(590, 375, 540, 180, "P2: Nearby Services & Walking Router", [
        "GET /api/nearby-places (3-min TTL Cache)",
        "GET /api/route (OSRM Foot Geometry + Steps)",
        "Extracts Coarse 2-Decimal Grid Telemetry",
    ], fill="#f8fafc", stroke="#334155", title_color="#0f172a"))

    parts.append(card(590, 600, 540, 180, "P3: Ephemeral Live Location Broker", [
        "POST /api/live-location/start (owner + share tokens)",
        "POST /update -> Validates ownerToken -> Broadcast",
        "GET /stream -> Auth shareToken -> Push SSE Events",
    ], fill="#f8fafc", stroke="#334155", title_color="#0f172a"))

    parts.append(card(590, 825, 540, 155, "P4: AI Safety Assistant Streamer", [
        "POST /api/ai/chat/stream (Role + Sanitized History)",
        "Calls Gemini Server SDK (gemini-4-hydrogen)",
        "Streams Incremental SSE Deltas to UI",
    ], fill="#f8fafc", stroke="#334155", title_color="#0f172a"))

    parts.append(card(590, 1025, 540, 165, "P5: Relational Safety Analytics Engine", [
        "GET /api/analytics/insights (regionId, hourBand)",
        "Parameterized JOIN + GROUP BY + EXPLAIN PLAN",
        "Serves Safety Metrics to Dashboard & Map UI",
    ], fill="#f8fafc", stroke="#334155", title_color="#0f172a"))

    # Data Stores & External Systems (Right)
    parts.append(card(1360, 160, 960, 180, "D1: Cloud Firestore (OLTP NoSQL Database)", [
        "users/{uid} & users/{uid}/contacts/{id} • Strict Owner Security Rules",
        "Stores profile metadata, safetyStatus, trusted contact notes (Zero GPS stored)",
    ], fill="#fff1f2", stroke="#be123c", title_color="#9f1239"))

    parts.append(card(1360, 380, 960, 180, "External APIs: OpenStreetMap Overpass, Nominatim & OSRM Router", [
        "Proxied via Express (/api/nearby-places, /api/route) with rate limiting & timeouts",
        "Returns ranked nearby police/hospitals/shelters & GeoJSON walking polyline + ETA",
    ], fill="#fffbeb", stroke="#b45309", title_color="#b45309"))

    parts.append(card(1360, 600, 960, 175, "D2: Volatile In-Memory Live Room Store (RAM)", [
        "Map<sessionId, { ownerToken, shareToken, expiresAt, location, subscribers }>",
        "Zero disk writes; crypto.timingSafeEqual token checks; auto-purged on stop / TTL",
    ], fill="#f0fdf4", stroke="#0f766e", title_color="#0f766e"))

    parts.append(card(1360, 825, 960, 150, "External Service: Google Gemini AI API (Server-Side Only)", [
        "GEMINI_API_KEY isolated in server process.env • 4 Safety Coach Personas",
    ], fill="#fffbeb", stroke="#b45309", title_color="#b45309"))

    parts.append(card(1360, 1020, 960, 195, "D3: SQLite 3NF Relational OLAP Store (data/hershield_analytics.db)", [
        "Tables: regions, safety_categories, district_safety_metrics, resource_coverage_logs",
        "Enforces PK/FK + CHECK constraints; Composite B-Tree Indexes for fast JOIN & GROUP BY",
    ], fill="#eff6ff", stroke="#1d4ed8", title_color="#1d4ed8"))

    # Arrows Left -> Center
    parts.append('<line x1="450" y1="245" x2="590" y2="245" stroke="#1d4ed8" stroke-width="2.5" marker-end="url(#arr-blue)"/>')
    parts.append('<path d="M 450 280 L 515 280 L 515 465 L 590 465" fill="none" stroke="#1d4ed8" stroke-width="2.5" marker-end="url(#arr-blue)"/>')
    parts.append('<path d="M 450 305 L 495 305 L 495 650 L 590 650" fill="none" stroke="#1d4ed8" stroke-width="2.5" marker-end="url(#arr-blue)"/>')
    parts.append('<path d="M 450 330 L 475 330 L 475 900 L 590 900" fill="none" stroke="#1d4ed8" stroke-width="2.5" marker-end="url(#arr-blue)"/>')
    parts.append('<line x1="590" y1="710" x2="450" y2="660" stroke="#0f766e" stroke-width="2.5" marker-end="url(#arr-teal)"/>')
    parts.append(badge_label(515, 700, "SSE Pin", color="#0f766e"))
    parts.append('<path d="M 450 990 L 530 990 L 530 1110 L 590 1110" fill="none" stroke="#b45309" stroke-width="2.5" marker-end="url(#arr-amber)"/>')

    # Arrows Center -> Right
    parts.append('<line x1="1130" y1="245" x2="1360" y2="245" stroke="#be123c" stroke-width="2.5" marker-end="url(#arr-rose)"/>')
    parts.append(badge_label(1245, 245, "Owner Auth CRUD", color="#9f1239"))

    parts.append('<line x1="1130" y1="465" x2="1360" y2="465" stroke="#b45309" stroke-width="2.5" marker-end="url(#arr-amber)"/>')
    parts.append(badge_label(1245, 465, "Proxied Geo/Route", color="#b45309"))

    # P2 -> P5 coarse grid write
    parts.append('<path d="M 1130 515 L 1220 515 L 1220 1075 L 1360 1075" fill="none" stroke="#1d4ed8" stroke-width="2.5" marker-end="url(#arr-blue)"/>')
    parts.append(badge_label(1220, 795, "Coarse Grid Count", color="#1d4ed8"))

    parts.append('<line x1="1130" y1="688" x2="1360" y2="688" stroke="#0f766e" stroke-width="2.5" marker-end="url(#arr-teal)"/>')
    parts.append(badge_label(1245, 688, "RAM Room State", color="#0f766e"))

    parts.append('<line x1="1130" y1="900" x2="1360" y2="900" stroke="#b45309" stroke-width="2.5" marker-end="url(#arr-amber)"/>')
    parts.append(badge_label(1245, 900, "Gemini Stream", color="#b45309"))

    parts.append('<line x1="1130" y1="1135" x2="1360" y2="1135" stroke="#1d4ed8" stroke-width="2.5" marker-end="url(#arr-blue)"/>')
    parts.append(badge_label(1245, 1135, "3NF SQLite Query", color="#1d4ed8"))

    parts.append(footer_note("HerShield AI Phase 2 • Level-1 Data Flow Diagram with Polyglot Data Stores & Live SSE GPS Rooms"))
    render_svg_to_png("\n".join(parts), "HerShield_AI_Phase2_Data_Flow_Diagram")


def build_c4_diagram():
    parts = [
        svg_header(
            "HerShield AI Phase 2 - C4 Component Diagram",
            "React SPA Modules, Express 5 Route Handlers, Pure Backend Libraries (Analytics DB, Route, Live Store) & External Systems",
        )
    ]

    # Container 1: React SPA
    parts.append('<rect x="60" y="130" width="2280" height="390" rx="18" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.5"/>')
    parts.append('<text x="90" y="168" font-size="20" font-weight="800" fill="#1d4ed8">Container 1: React 18 SPA & Offline PWA (frontend/src/)</text>')

    parts.append(card(90, 195, 420, 290, "AppShell, Contexts & Auth", [
        "App.jsx: Double-Esc -> /focus-notes",
        "AuthContext & RegionContext (5 Regions)",
        "LoginPage: Sign-In + Forgot Password",
        "ProtectedRoute & ErrorBoundary",
        "OfflineIndicator & Workbox SW",
    ], fill="#ffffff", stroke="#1d4ed8", title_color="#1d4ed8"))

    parts.append(card(540, 195, 430, 290, "SOS & Live Sharing Modules", [
        "SOSButton.jsx: Check-In + Safe Arrival",
        "watchPosition() -> Live Share (15m) Toggle",
        "TrackLocationPage.jsx (/track/:sessionId)",
        "EventSource SSE + Leaflet Auto-Recenter",
        "Trusted Contacts CRUD (WriteBatch)",
    ], fill="#ffffff", stroke="#1d4ed8", title_color="#1d4ed8"))

    parts.append(card(1000, 195, 440, 290, "Nearby Help & Walking Routes", [
        "LocationSharingPage.jsx (/location)",
        "Category Filters + Distance Badges",
        "Leaflet Polyline Walking Route Overlay",
        "ETA, Distance & Step Instructions",
        "Regional Late-Night Area Safety Context",
    ], fill="#ffffff", stroke="#1d4ed8", title_color="#1d4ed8"))

    parts.append(card(1470, 195, 420, 290, "Dashboard & Empowerment", [
        "DashboardPage.jsx: Safety Insights Card",
        "Renders 3NF Counts + EXPLAIN QUERY PLAN",
        "AiAssistantPage.jsx: SSE Streaming Chat",
        "SafetyResources (9), Education (8), Health (6)",
        "FocusNotesPage.jsx (Decoy Exit View)",
    ], fill="#ffffff", stroke="#1d4ed8", title_color="#1d4ed8"))

    parts.append(card(1920, 195, 390, 290, "PWA & Client Security", [
        "vite-plugin-pwa Offline Caching",
        "Zero GEMINI_API_KEY in Client Bundle",
        "Strict rel='noopener noreferrer' Links",
        "EN / DE / FR Instant Localization",
        "Zero Server-Side GPS Retention",
    ], fill="#ffffff", stroke="#1d4ed8", title_color="#1d4ed8"))

    # Container 2: Express Server & Modular Backend Libraries
    parts.append('<rect x="60" y="575" width="2280" height="430" rx="18" fill="#f0fdf4" stroke="#0f766e" stroke-width="2.5"/>')
    parts.append('<text x="90" y="613" font-size="20" font-weight="800" fill="#0f766e">Container 2: Node.js 22 + Express 5 Backend & Libraries (server.js, lib/, scripts/)</text>')

    parts.append(card(90, 640, 420, 330, "Express Router & Rate Limiter", [
        "server.js: Unified SPA + API Host",
        "lib/rateLimiter.js (20/m AI, 30/m Geo, 120/m Live)",
        "POST /api/ai/chat & /api/ai/chat/stream",
        "GET /api/nearby-places & /api/route",
        "GET /api/analytics/insights",
        "POST|GET /api/live-location/*",
    ], fill="#ffffff", stroke="#0f766e", title_color="#0f766e"))

    parts.append(card(540, 640, 420, 330, "lib/analyticsDb.js (SQLite 3NF)", [
        "Built-in Node 22 node:sqlite Engine",
        "PRAGMA foreign_keys = ON",
        "4 Normalized Tables + 2 Composite Indexes",
        "Parameterized JOIN & GROUP BY Queries",
        "EXPLAIN QUERY PLAN Verification",
        "Logs Anonymized Coarse Grid Lookups",
    ], fill="#ffffff", stroke="#0f766e", title_color="#0f766e"))

    parts.append(card(990, 640, 420, 330, "lib/routeUtils.js & nearbyPlacesUtils", [
        "fetchWalkingRoute() -> OSRM Foot API",
        "GeoJSON LineString -> Leaflet [lat, lng]",
        "5s Timeout + Direct Geodesic Fallback",
        "Overpass + Nominatim Fallback Proxy",
        "3-Minute Geo Cache + Haversine Sort",
    ], fill="#ffffff", stroke="#0f766e", title_color="#0f766e"))

    parts.append(card(1440, 640, 420, 330, "lib/liveLocationStore.js (SSE)", [
        "In-Memory Room Map (Max 200 Rooms)",
        "128-bit ownerToken & shareToken",
        "crypto.timingSafeEqual Verification",
        "SSE Broadcast: init, update, stopped",
        "25s Heartbeat Ping + Auto TTL Purge",
    ], fill="#ffffff", stroke="#0f766e", title_color="#0f766e"))

    parts.append(card(1890, 640, 420, 330, "AI Guard & PySpark ETL", [
        "lib/aiChatUtils.js (4 Roles + Sanitizer)",
        "Exponential Backoff Retries (429 / 503)",
        "scripts/pyspark_safety_etl.py (Spark local[*])",
        "Aggregates District Safety Scores -> SQLite",
        "tests/app.test.js + GitHub Actions CI",
    ], fill="#ffffff", stroke="#0f766e", title_color="#0f766e"))

    # Container 3: External Databases & APIs
    parts.append('<rect x="60" y="1060" width="2280" height="270" rx="18" fill="#fffbeb" stroke="#b45309" stroke-width="2.5"/>')
    parts.append('<text x="90" y="1098" font-size="20" font-weight="800" fill="#b45309">External Systems, Databases & Storage Targets</text>')

    parts.append(card(90, 1120, 520, 180, "Cloud Firestore + Firebase Auth", [
        "Project hershield-ai-80fbc (OLTP Store)",
        "100 Fictional Demo Users & 200 Contacts",
        "Owner-only Security Rules + Password Reset",
    ], fill="#fff1f2", stroke="#be123c", title_color="#9f1239"))

    parts.append(card(645, 1120, 520, 180, "SQLite Database File (Local OLAP)", [
        "data/hershield_analytics.db (Git-ignored)",
        "3NF Relational Reference & Coverage Telemetry",
        "Fast Indexed Analytical Reads on /dashboard",
    ], fill="#ffffff", stroke="#1d4ed8", title_color="#1d4ed8"))

    parts.append(card(1200, 1120, 520, 180, "OpenStreetMap & OSRM APIs", [
        "Overpass QL + Nominatim + OSRM Foot Router",
        "Public Mapping Infrastructure (Proxied)",
        "Leaflet OpenStreetMap Map Tiles",
    ], fill="#ffffff", stroke="#b45309", title_color="#b45309"))

    parts.append(card(1755, 1120, 555, 180, "Google Gemini API (@google/genai)", [
        "Model: gemini-4-hydrogen (Server Key Only)",
        "Real-Time SSE Streaming Safety Coaching",
        "Strict Non-Diagnostic Health Boundaries",
    ], fill="#ffffff", stroke="#6d28d9", title_color="#6d28d9"))

    # Vertical arrows connecting layers
    parts.append('<line x1="750" y1="520" x2="750" y2="575" stroke="#1d4ed8" stroke-width="3" marker-end="url(#arr-blue)"/>')
    parts.append('<line x1="1220" y1="520" x2="1220" y2="575" stroke="#1d4ed8" stroke-width="3" marker-end="url(#arr-blue)"/>')
    parts.append('<line x1="1680" y1="520" x2="1680" y2="575" stroke="#1d4ed8" stroke-width="3" marker-end="url(#arr-blue)"/>')

    parts.append('<line x1="300" y1="1005" x2="300" y2="1060" stroke="#be123c" stroke-width="3" marker-end="url(#arr-rose)"/>')
    parts.append('<line x1="900" y1="1005" x2="900" y2="1060" stroke="#1d4ed8" stroke-width="3" marker-end="url(#arr-blue)"/>')
    parts.append('<line x1="1460" y1="1005" x2="1460" y2="1060" stroke="#b45309" stroke-width="3" marker-end="url(#arr-amber)"/>')
    parts.append('<line x1="2040" y1="1005" x2="2040" y2="1060" stroke="#6d28d9" stroke-width="3" marker-end="url(#arr-purple)"/>')

    parts.append(footer_note("HerShield AI Phase 2 • C4 Component Diagram (Frontend Modules, Backend Libraries & Polyglot Storage)"))
    render_svg_to_png("\n".join(parts), "HerShield_AI_Phase2_C4_Component_Diagram")


def build_sequence_diagram():
    parts = [
        svg_header(
            "HerShield AI Phase 2 - UML Sequence Diagram",
            "Live Location SSE Streaming, OSRM Walking Route Overlay & SQLite 3NF Insights Workflows",
        )
    ]

    actors = [
        ("User Browser\n(SOS / Map)", 220, "#eff6ff", "#1d4ed8"),
        ("Express Server\n(API + RateLimit)", 660, "#f0fdf4", "#0f766e"),
        ("Live Room RAM\n(liveLocationStore)", 1100, "#fdf2f8", "#be123c"),
        ("SQLite 3NF & OSRM\n(analyticsDb / Geo)", 1540, "#fffbeb", "#b45309"),
        ("Trusted Contact\n(/track/:sessionId)", 2020, "#f5f3ff", "#6d28d9"),
    ]

    top_y = 140
    bot_y = 1320
    for label, cx, fill, stroke in actors:
        lines = label.split("\n")
        parts.append(f'<rect x="{cx - 140}" y="{top_y}" width="280" height="72" rx="12" fill="{fill}" stroke="{stroke}" stroke-width="2.5"/>')
        parts.append(f'<text x="{cx}" y="{top_y + 30}" text-anchor="middle" font-size="16" font-weight="800" fill="{stroke}">{esc(lines[0])}</text>')
        parts.append(f'<text x="{cx}" y="{top_y + 54}" text-anchor="middle" font-size="13.5" font-weight="600" fill="#475569">{esc(lines[1])}</text>')
        parts.append(f'<line x1="{cx}" y1="{top_y + 72}" x2="{cx}" y2="{bot_y}" stroke="#94a3b8" stroke-width="2" stroke-dasharray="8 6"/>')

    # Group 1 Banner
    parts.append('<rect x="80" y="245" width="2180" height="335" rx="12" fill="#f8fafc" fill-opacity="0.55" stroke="#0f766e" stroke-width="1.5" stroke-dasharray="6 4"/>')
    parts.append('<text x="100" y="272" font-size="15" font-weight="800" fill="#0f766e">Flow A: Ephemeral 15-Minute Live Location Stream (Opt-In)</text>')

    def seq_msg(x1, x2, y, label, color="#334155", marker="arr-dark", dashed=False):
        dash = 'stroke-dasharray="6 4"' if dashed else ""
        parts.append(f'<line x1="{x1}" y1="{y}" x2="{x2}" y2="{y}" stroke="{color}" stroke-width="2.5" {dash} marker-end="url(#{marker})"/>')
        parts.append(badge_label((x1 + x2) // 2, y - 10, label, color=color, bg="#ffffff"))

    seq_msg(220, 660, 315, "1. POST /api/live-location/start (ttlMinutes=15)", "#1d4ed8", "arr-blue")
    seq_msg(660, 1100, 365, "2. Create room + random ownerToken & shareToken", "#be123c", "arr-rose")
    seq_msg(1100, 220, 415, "3. Return sharePath (/track/:id?token=...) + ownerToken", "#0f766e", "arr-teal", dashed=True)
    seq_msg(2020, 660, 465, "4. Contact opens link -> EventSource /stream?token=...", "#6d28d9", "arr-purple")
    seq_msg(660, 2020, 515, "5. Verified timingSafeEqual -> push SSE location:init", "#6d28d9", "arr-purple", dashed=True)
    seq_msg(220, 1100, 560, "6. watchPosition() -> POST /update -> broadcast SSE location:update -> Contact Map", "#0f766e", "arr-teal")

    # Group 2 Banner
    parts.append('<rect x="80" y="615" width="1660" height="325" rx="12" fill="#fffbeb" fill-opacity="0.45" stroke="#b45309" stroke-width="1.5" stroke-dasharray="6 4"/>')
    parts.append('<text x="100" y="642" font-size="15" font-weight="800" fill="#b45309">Flow B: Walking Route Calculation & Anonymous Coverage Telemetry</text>')

    seq_msg(220, 660, 695, "7. Click 'Show Walking Route' -> GET /api/route?fromLat&fromLng&toLat&toLng", "#1d4ed8", "arr-blue")
    seq_msg(660, 1540, 755, "8. Query OSRM Foot API (5s timeout, fallback direct geodesic if busy)", "#b45309", "arr-amber")
    seq_msg(1540, 220, 815, "9. Return GeoJSON coordinates, ETA minutes & step directions -> Leaflet Polyline", "#0f766e", "arr-teal", dashed=True)
    seq_msg(660, 1540, 885, "10. On /api/nearby-places -> recordAnonymousCoverage(2-dec grid, 0 PII)", "#b45309", "arr-amber")

    # Group 3 Banner
    parts.append('<rect x="80" y="975" width="1660" height="310" rx="12" fill="#eff6ff" fill-opacity="0.55" stroke="#1d4ed8" stroke-width="1.5" stroke-dasharray="6 4"/>')
    parts.append('<text x="100" y="1002" font-size="15" font-weight="800" fill="#1d4ed8">Flow C: Dashboard Polyglot 3NF Safety Insights & Clean Teardown</text>')

    seq_msg(220, 660, 1055, "11. Open /dashboard or /location -> GET /api/analytics/insights?regionId&hourBand", "#1d4ed8", "arr-blue")
    seq_msg(660, 1540, 1115, "12. Parameterized JOIN + GROUP BY + EXPLAIN QUERY PLAN (Indexed Lookup)", "#b45309", "arr-amber")
    seq_msg(1540, 220, 1175, "13. Render Safety Index, Lookup Stats & Query Execution Plan", "#0f766e", "arr-teal", dashed=True)
    seq_msg(220, 2020, 1245, "14. Click 'Stop Live Share' or 'Arrived Safely' -> POST /stop -> broadcast location:stopped", "#be123c", "arr-rose")

    parts.append(footer_note("HerShield AI Phase 2 • UML Sequence Diagram (Live SSE Location Sharing, Walking Routes & Indexed 3NF Queries)"))
    render_svg_to_png("\n".join(parts), "HerShield_AI_Phase2_UML_Sequence_Diagram")


def write_phase2_drawio():
    drawio_path = os.path.join(OUT_DIR, "HerShield_AI_Phase2_System_Architecture.drawio")
    xml = """<mxfile host="app.diagrams.net" modified="2026-12-07T10:50:00.000Z" agent="HerShield-AI" version="24.7.17">
  <diagram id="hershield-phase2-arch" name="Phase 2 System Architecture">
    <mxGraphModel dx="1420" dy="820" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1600" pageHeight="960" math="0" shadow="0">
      <root>
        <mxCell id="0"/>
        <mxCell id="1" parent="0"/>
        <mxCell id="title" value="HerShield AI Phase 2 — System Architecture (Polyglot DB, OSRM Routes &amp; Live SSE Tracking)" style="text;html=1;align=center;verticalAlign=middle;whiteSpace=wrap;fontSize=20;fontStyle=1;fontColor=#0f172a;" vertex="1" parent="1">
          <mxGeometry x="220" y="20" width="1160" height="40" as="geometry"/>
        </mxCell>
        <mxCell id="ui" value="&lt;b&gt;1. React 18 SPA &amp; Offline PWA&lt;/b&gt;&lt;br/&gt;Home + SOS Simulator + 15m Live Share&lt;br/&gt;TrackLocationPage (/track/:sessionId)&lt;br/&gt;LocationSharingPage + Walking Routes&lt;br/&gt;Dashboard Insights + Double-Esc Exit" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#eff6ff;strokeColor=#1d4ed8;strokeWidth=2;fontColor=#0f172a;fontSize=13;" vertex="1" parent="1">
          <mxGeometry x="60" y="100" width="330" height="170" as="geometry"/>
        </mxCell>
        <mxCell id="api" value="&lt;b&gt;2. Express 5 Backend (Port 3000)&lt;/b&gt;&lt;br/&gt;POST /api/ai/chat/stream (Gemini SSE)&lt;br/&gt;GET /api/nearby-places &amp;amp; /api/route&lt;br/&gt;GET /api/analytics/insights&lt;br/&gt;POST|GET /api/live-location/* (SSE Rooms)" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#f0fdf4;strokeColor=#0f766e;strokeWidth=2;fontColor=#0f172a;fontSize=13;" vertex="1" parent="1">
          <mxGeometry x="450" y="100" width="350" height="170" as="geometry"/>
        </mxCell>
        <mxCell id="ext" value="&lt;b&gt;3. External Auth, AI &amp; Map APIs&lt;/b&gt;&lt;br/&gt;Firebase Auth (+ Password Reset)&lt;br/&gt;Google Gemini (gemini-4-hydrogen)&lt;br/&gt;OSM Overpass / Nominatim Fallback&lt;br/&gt;OSRM Foot Routing Engine" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#fffbeb;strokeColor=#b45309;strokeWidth=2;fontColor=#0f172a;fontSize=13;" vertex="1" parent="1">
          <mxGeometry x="860" y="100" width="320" height="170" as="geometry"/>
        </mxCell>
        <mxCell id="poly" value="&lt;b&gt;4. Polyglot Persistence Layer&lt;/b&gt;&lt;br/&gt;Cloud Firestore OLTP (Unchanged Rules)&lt;br/&gt;SQLite 3NF OLAP Store (lib/analyticsDb.js)&lt;br/&gt;Ephemeral RAM Rooms (15m TTL SSE)&lt;br/&gt;PySpark Local ETL (pyspark_safety_etl.py)" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#fff1f2;strokeColor=#be123c;strokeWidth=2;fontColor=#0f172a;fontSize=13;" vertex="1" parent="1">
          <mxGeometry x="1240" y="100" width="310" height="170" as="geometry"/>
        </mxCell>
        <mxCell id="sec" value="&lt;b&gt;Security, Privacy &amp; Course Alignment&lt;/b&gt;&lt;br/&gt;Firestore Owner Rules (request.auth.uid == userId) • 128-bit timingSafeEqual Live Tokens • 100% Parameterized 3NF Queries + EXPLAIN QUERY PLAN • Zero Server GPS Persistence" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#f8fafc;strokeColor=#334155;strokeWidth=2;fontColor=#0f172a;fontSize=13;" vertex="1" parent="1">
          <mxGeometry x="140" y="340" width="1320" height="110" as="geometry"/>
        </mxCell>
        <mxCell id="e1" edge="1" parent="1" source="ui" target="api" style="edgeStyle=orthogonalEdgeStyle;strokeColor=#1d4ed8;strokeWidth=2;">
          <mxGeometry relative="1" as="geometry"/>
        </mxCell>
        <mxCell id="e2" edge="1" parent="1" source="api" target="ext" style="edgeStyle=orthogonalEdgeStyle;strokeColor=#0f766e;strokeWidth=2;">
          <mxGeometry relative="1" as="geometry"/>
        </mxCell>
        <mxCell id="e3" edge="1" parent="1" source="ext" target="poly" style="edgeStyle=orthogonalEdgeStyle;strokeColor=#b45309;strokeWidth=2;">
          <mxGeometry relative="1" as="geometry"/>
        </mxCell>
      </root>
    </mxGraphModel>
  </diagram>
</mxfile>
"""
    with open(drawio_path, "w", encoding="utf-8") as f:
        f.write(xml)
    print(f"Generated {drawio_path}")


if __name__ == "__main__":
    build_polyglot_er_diagram()
    build_system_architecture()
    build_dfd_diagram()
    build_c4_diagram()
    build_sequence_diagram()
    write_phase2_drawio()
