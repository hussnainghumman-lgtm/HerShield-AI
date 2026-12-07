"""
Lightweight PySpark (local[*]) ETL Reference Pipeline for HerShield AI (Phase 2)
------------------------------------------------------------------------------
Demonstrates how public open-city lighting & emergency POI datasets can be
processed with PySpark SQL/DataFrames in single-machine local mode and loaded
into HerShield AI's normalized 3NF SQLite analytical store (data/hershield_analytics.db).

Usage (optional, requires `pip install pyspark`):
    python3 scripts/pyspark_safety_etl.py
"""

import os
import sqlite3

DB_PATH = os.path.join(os.path.dirname(__file__), "..", "data", "hershield_analytics.db")


def run_pyspark_etl():
    from pyspark.sql import SparkSession
    from pyspark.sql.functions import avg, col, round as spark_round, count

    spark = (
        SparkSession.builder.master("local[*]")
        .appName("HerShieldAI-Safety-OLAP-ETL")
        .getOrCreate()
    )

    # Example public open-data records (street lighting + emergency POI density)
    sample_rows = [
        ("eu-de", "Central Transit Corridor", "day", 92.0, 89.0),
        ("eu-de", "Central Transit Corridor", "evening", 84.0, 86.0),
        ("eu-de", "Central Transit Corridor", "late_night", 72.0, 74.0),
        ("eu-de", "University & Campus Quarter", "late_night", 78.0, 81.0),
        ("uk", "Metro Station Precinct", "day", 90.0, 88.0),
        ("uk", "Metro Station Precinct", "late_night", 70.0, 72.0),
        ("us-ca", "Downtown & Civic Hub", "day", 89.0, 87.0),
        ("pk", "Main University & Civic Avenue", "day", 85.0, 80.0),
    ]

    df = spark.createDataFrame(
        sample_rows,
        ["region_id", "district_name", "hour_band", "lighting_score", "support_density_score"],
    )

    aggregated = df.groupBy("region_id", "district_name", "hour_band").agg(
        spark_round(avg(col("lighting_score")), 1).alias("lighting_score"),
        spark_round(avg(col("support_density_score")), 1).alias("support_density_score"),
        spark_round((avg(col("lighting_score")) + avg(col("support_density_score"))) / 2.0, 1).alias("safety_index"),
        count("*").alias("sample_count"),
    )

    rows = aggregated.collect()
    spark.stop()

    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.execute("PRAGMA foreign_keys = ON;")
    for r in rows:
        conn.execute(
            """
            INSERT INTO district_safety_metrics
              (region_id, district_name, hour_band, lighting_score, support_density_score, safety_index, sample_count)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                r["region_id"],
                r["district_name"],
                r["hour_band"],
                float(r["lighting_score"]),
                float(r["support_density_score"]),
                float(r["safety_index"]),
                int(r["sample_count"]),
            ),
        )
    conn.commit()
    conn.close()
    print(f"Loaded {len(rows)} PySpark aggregated records into {DB_PATH}")


if __name__ == "__main__":
    run_pyspark_etl()
