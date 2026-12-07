import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_DB_PATH = path.resolve(__dirname, "../data/hershield_analytics.db");

const VALID_REGION_IDS = new Set(["eu-de", "uk", "us-ca", "pk", "intl"]);
const VALID_HOUR_BANDS = new Set(["day", "evening", "late_night"]);

export function createAnalyticsDb(dbPath = DEFAULT_DB_PATH) {
  if (dbPath !== ":memory:") {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  db.exec("PRAGMA foreign_keys = ON;");

  // Normalized 3NF Relational Schema for OLAP / Reference Analytics
  db.exec(`
    CREATE TABLE IF NOT EXISTS regions (
      region_id TEXT PRIMARY KEY,
      label TEXT NOT NULL,
      language_default TEXT NOT NULL,
      emergency_number TEXT NOT NULL,
      police_number TEXT NOT NULL,
      helpline_note TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS safety_categories (
      category_id TEXT PRIMARY KEY,
      label TEXT NOT NULL,
      description TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS district_safety_metrics (
      metric_id INTEGER PRIMARY KEY AUTOINCREMENT,
      region_id TEXT NOT NULL,
      district_name TEXT NOT NULL,
      hour_band TEXT NOT NULL CHECK (hour_band IN ('day', 'evening', 'late_night')),
      lighting_score REAL NOT NULL CHECK (lighting_score >= 0 AND lighting_score <= 100),
      support_density_score REAL NOT NULL CHECK (support_density_score >= 0 AND support_density_score <= 100),
      safety_index REAL NOT NULL CHECK (safety_index >= 0 AND safety_index <= 100),
      sample_count INTEGER NOT NULL CHECK (sample_count >= 0),
      FOREIGN KEY (region_id) REFERENCES regions(region_id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS resource_coverage_logs (
      log_id INTEGER PRIMARY KEY AUTOINCREMENT,
      region_id TEXT NOT NULL,
      category_id TEXT NOT NULL,
      coarse_grid TEXT NOT NULL,
      places_found INTEGER NOT NULL CHECK (places_found >= 0),
      source TEXT NOT NULL,
      recorded_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (region_id) REFERENCES regions(region_id) ON DELETE CASCADE,
      FOREIGN KEY (category_id) REFERENCES safety_categories(category_id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_metrics_region_hour
      ON district_safety_metrics(region_id, hour_band);

    CREATE INDEX IF NOT EXISTS idx_coverage_region_cat
      ON resource_coverage_logs(region_id, category_id);
  `);

  const existingRegions = db.prepare("SELECT COUNT(*) AS cnt FROM regions").get();
  if (existingRegions.cnt === 0) {
    const insertRegion = db.prepare(`
      INSERT INTO regions (region_id, label, language_default, emergency_number, police_number, helpline_note)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const seedRegions = [
      ["eu-de", "Germany & EU", "de", "112", "110", "Free 24/7 EU-wide emergency line"],
      ["uk", "United Kingdom", "en", "999 / 112", "999", "Police, ambulance, fire & emergency response"],
      ["us-ca", "US & Canada", "en", "911", "911", "Immediate police, medical & fire dispatch"],
      ["pk", "Pakistan", "en", "1122 / 15", "15", "National police, Rescue 1122 & 1099 Helpline"],
      ["intl", "International", "en", "112", "Local", "Global confidential support directory"],
    ];
    for (const row of seedRegions) {
      insertRegion.run(...row);
    }
  }

  const existingCats = db.prepare("SELECT COUNT(*) AS cnt FROM safety_categories").get();
  if (existingCats.cnt === 0) {
    const insertCat = db.prepare(`
      INSERT INTO safety_categories (category_id, label, description)
      VALUES (?, ?, ?)
    `);
    const seedCats = [
      ["police", "Police Stations", "24/7 law enforcement & public emergency desks"],
      ["hospital", "Hospitals & Urgent Care", "Emergency medical & trauma treatment facilities"],
      ["pharmacy", "Pharmacies", "Accessible medical & staffed evening points"],
      ["women_support", "Women's Support Centres", "Confidential shelters & advocacy services"],
    ];
    for (const row of seedCats) {
      insertCat.run(...row);
    }
  }

  const existingMetrics = db
    .prepare("SELECT COUNT(*) AS cnt FROM district_safety_metrics")
    .get();
  if (existingMetrics.cnt === 0) {
    const insertMetric = db.prepare(`
      INSERT INTO district_safety_metrics
        (region_id, district_name, hour_band, lighting_score, support_density_score, safety_index, sample_count)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const seedMetrics = [
      ["eu-de", "Central Transit Corridor", "day", 92, 89, 90.5, 420],
      ["eu-de", "Central Transit Corridor", "evening", 84, 86, 85.0, 310],
      ["eu-de", "Central Transit Corridor", "late_night", 72, 74, 73.0, 185],
      ["eu-de", "University & Campus Quarter", "late_night", 78, 81, 79.5, 210],
      ["uk", "Metro Station Precinct", "day", 90, 88, 89.0, 380],
      ["uk", "Metro Station Precinct", "evening", 81, 82, 81.5, 260],
      ["uk", "Metro Station Precinct", "late_night", 70, 72, 71.0, 165],
      ["us-ca", "Downtown & Civic Hub", "day", 89, 87, 88.0, 410],
      ["us-ca", "Downtown & Civic Hub", "evening", 79, 80, 79.5, 275],
      ["us-ca", "Downtown & Civic Hub", "late_night", 68, 70, 69.0, 175],
      ["pk", "Main University & Civic Avenue", "day", 85, 80, 82.5, 340],
      ["pk", "Main University & Civic Avenue", "evening", 74, 71, 72.5, 225],
      ["pk", "Main University & Civic Avenue", "late_night", 62, 60, 61.0, 140],
      ["intl", "Urban Public Core", "day", 88, 84, 86.0, 500],
      ["intl", "Urban Public Core", "evening", 78, 76, 77.0, 350],
      ["intl", "Urban Public Core", "late_night", 67, 66, 66.5, 210],
    ];
    for (const row of seedMetrics) {
      insertMetric.run(...row);
    }
  }

  const existingLogs = db
    .prepare("SELECT COUNT(*) AS cnt FROM resource_coverage_logs")
    .get();
  if (existingLogs.cnt === 0) {
    const insertLog = db.prepare(`
      INSERT INTO resource_coverage_logs (region_id, category_id, coarse_grid, places_found, source)
      VALUES (?, ?, ?, ?, ?)
    `);
    const seedLogs = [
      ["eu-de", "police", "52.52,13.41", 6, "baseline"],
      ["eu-de", "hospital", "52.52,13.41", 5, "baseline"],
      ["eu-de", "pharmacy", "52.52,13.41", 9, "baseline"],
      ["eu-de", "women_support", "52.52,13.41", 3, "baseline"],
      ["uk", "police", "51.51,-0.13", 5, "baseline"],
      ["uk", "hospital", "51.51,-0.13", 6, "baseline"],
      ["us-ca", "police", "40.71,-74.01", 7, "baseline"],
      ["pk", "hospital", "31.52,74.36", 5, "baseline"],
      ["intl", "pharmacy", "48.86,2.35", 8, "baseline"],
    ];
    for (const row of seedLogs) {
      insertLog.run(...row);
    }
  }

  const metricsStmt = db.prepare(`
    SELECT
      m.metric_id,
      r.region_id,
      r.label AS region_label,
      r.emergency_number,
      m.district_name,
      m.hour_band,
      m.lighting_score,
      m.support_density_score,
      m.safety_index,
      m.sample_count
    FROM district_safety_metrics m
    INNER JOIN regions r ON r.region_id = m.region_id
    WHERE m.region_id = ?
      AND (? = 'all' OR m.hour_band = ?)
    ORDER BY m.safety_index DESC
  `);

  const explainMetricsStmt = db.prepare(`
    EXPLAIN QUERY PLAN
    SELECT m.metric_id, r.label, m.safety_index
    FROM district_safety_metrics m
    INNER JOIN regions r ON r.region_id = m.region_id
    WHERE m.region_id = ? AND m.hour_band = ?
  `);

  const coverageSummaryStmt = db.prepare(`
    SELECT
      c.category_id,
      c.label AS category_label,
      COUNT(l.log_id) AS query_count,
      ROUND(AVG(l.places_found), 1) AS avg_places_found
    FROM safety_categories c
    LEFT JOIN resource_coverage_logs l
      ON l.category_id = c.category_id AND l.region_id = ?
    GROUP BY c.category_id, c.label
    ORDER BY query_count DESC, c.category_id ASC
  `);

  const insertCoverageStmt = db.prepare(`
    INSERT INTO resource_coverage_logs (region_id, category_id, coarse_grid, places_found, source)
    VALUES (?, ?, ?, ?, ?)
  `);

  return {
    getInsights({ regionId = "eu-de", hourBand = "all" } = {}) {
      const safeRegion = VALID_REGION_IDS.has(regionId) ? regionId : "eu-de";
      const safeBand =
        hourBand === "all" || VALID_HOUR_BANDS.has(hourBand) ? hourBand : "all";

      const metrics = metricsStmt.all(safeRegion, safeBand, safeBand);
      const coverage = coverageSummaryStmt.all(safeRegion);
      const queryPlan = explainMetricsStmt.all(
        safeRegion,
        safeBand === "all" ? "late_night" : safeBand
      );

      return {
        engine: "SQLite 3NF (OLAP / Reference Store)",
        regionId: safeRegion,
        hourBand: safeBand,
        metrics,
        coverage,
        queryPlan: queryPlan.map((row) => row.detail),
      };
    },

    recordAnonymousCoverage({ regionId = "intl", places = [], lat, lng, source = "osm" }) {
      const safeRegion = VALID_REGION_IDS.has(regionId) ? regionId : "intl";
      const coarseLat = Number.isFinite(Number(lat)) ? Number(lat).toFixed(2) : "0.00";
      const coarseLng = Number.isFinite(Number(lng)) ? Number(lng).toFixed(2) : "0.00";
      const coarseGrid = `${coarseLat},${coarseLng}`;

      const counts = new Map();
      for (const place of Array.isArray(places) ? places : []) {
        const cat = place?.type;
        if (["police", "hospital", "pharmacy", "women_support"].includes(cat)) {
          counts.set(cat, (counts.get(cat) || 0) + 1);
        }
      }

      for (const [categoryId, placesFound] of counts.entries()) {
        insertCoverageStmt.run(
          safeRegion,
          categoryId,
          coarseGrid,
          placesFound,
          String(source || "osm").slice(0, 24)
        );
      }
    },

    close() {
      db.close();
    },
  };
}
