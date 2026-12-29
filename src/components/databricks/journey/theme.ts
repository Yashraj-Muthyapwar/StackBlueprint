import type { GateWords, PlainTheme } from "@/components/journey/types";

/** Regions match the curriculum phases in order; modules are keyed by slug. */
export const DATABRICKS_JOURNEY: PlainTheme = {
  id: "databricks",
  regions: [{ place: "The Raw Lake" }, { place: "The Refinery" }, { place: "The Gold Summit" }],
  destination: {
    name: "Lakehouse Core",
    blurb: "Pass every final quiz to bring your data here as a golden crystal and power it on.",
  },
  modules: {
    fundamentals: {
      objectives: [
        "Explain what the lakehouse is and how it grew from warehouses and lakes",
        "Tell the control plane from the compute plane",
        "Find your way around the workspace and choose compute",
      ],
    },
    "apache-spark-pyspark": {
      objectives: [
        "Explain how Spark splits work between a driver and executors",
        "Transform data with PySpark DataFrames and Spark SQL",
        "Reason about partitions, shuffles and execution plans",
      ],
    },
    "delta-lake": {
      objectives: [
        "Explain how the transaction log makes writes reliable",
        "Change data with MERGE and inspect table history",
        "Read and restore older versions of a table",
      ],
    },
    "ingestion-streaming": {
      objectives: [
        "Choose between batch, incremental and streaming ingestion",
        "Pick up only new files with Auto Loader and COPY INTO",
        "Use checkpoints, watermarks and change data feeds",
      ],
    },
    "medallion-etl": {
      objectives: [
        "Build Bronze, Silver and Gold tables",
        "Validate, deduplicate and quarantine records",
        "Write idempotent ETL with slowly changing dimensions",
      ],
    },
    "lakeflow-orchestration": {
      objectives: [
        "Define pipelines with Lakeflow Spark Declarative Pipelines",
        "Connect and schedule tasks with Lakeflow Jobs",
        "Monitor runs, retry tasks and recover from errors",
      ],
    },
    "unity-catalog": {
      objectives: [
        "Organize data as catalog, schema and table",
        "Grant the right privileges to users and service principals",
        "Trace lineage and audit access",
      ],
    },
    "performance-optimization": {
      objectives: [
        "Read less data with data skipping and liquid clustering",
        "Find data skew and choose better join strategies",
        "Tune workloads with Photon, caching and the right compute",
      ],
    },
  },
};

export const DATABRICKS_GATE: GateWords = {
  gate: "Data Quality Gate",
  finalGate: "Data Quality Gate to the Lakehouse Core",
};

/** The machine at each level, and the one sentence that goes with its short animation. */
export const MACHINES: Record<string, { name: string; how: string }> = {
  fundamentals: {
    name: "Control Deck",
    how: "Compute reads raw files of different formats and cleans them, Delta Lake saves the result as Parquet files with a transaction log, and the table stays in cloud storage when compute stops.",
  },
  "apache-spark-pyspark": {
    name: "Spark Reactor",
    how: "The driver turns your code into stages, executors run one task for each partition in parallel, and a shuffle brings rows with the same key together before they are counted.",
  },
  "delta-lake": {
    name: "Time Vault",
    how: "Each change to a Delta table adds a new version to its transaction log, so you can still read an older one.",
  },
  "ingestion-streaming": {
    name: "Intake Docks",
    how: "Files land in batches while a stream flows without a break, and a checkpoint makes sure only new files are loaded.",
  },
  "medallion-etl": {
    name: "Three Forges",
    how: "Bronze keeps raw records, Silver cleans them and removes duplicates, and Gold combines them into results the business can use.",
  },
  "lakeflow-orchestration": {
    name: "Conductor's Tower",
    how: "A trigger starts the job, tasks without dependencies run in parallel, a failed task is retried, and the next task starts only when every task before it has succeeded.",
  },
  "unity-catalog": {
    name: "Citadel of Trust",
    how: "To read a table you need USE CATALOG, USE SCHEMA and SELECT, then row filters and column masks decide what you see, and every request is recorded.",
  },
  "performance-optimization": {
    name: "Hyperlane",
    how: "Many small files are merged into fewer large ones, files a query does not need are skipped, and the query runs faster.",
  },
};

export const machineFor = (slug: string) => MACHINES[slug]!;

/** Narration is synchronized with the actual timed poses in world/machines.ts. */
const DEMO_PHASES: Record<string, readonly (readonly [number, string])[]> = {
  fundamentals: [
    [0, "Raw files land in cloud storage"],
    [0.12, "Start compute"],
    [0.22, "Read three formats as rows"],
    [0.38, "Pre-process: remove bad rows"],
    [0.55, "Save a Delta table"],
    [0.74, "Query the table with SQL"],
    [0.88, "Compute stops, the table stays"],
  ],
  "apache-spark-pyspark": [
    [0, "An action starts the job"],
    [0.1, "Read data as 6 partitions"],
    [0.19, "Stage 1: one task per partition"],
    [0.42, "Shuffle: same keys move together"],
    [0.6, "Stage 2: count each key"],
    [0.79, "Counts return to the driver"],
  ],
  "delta-lake": [
    [0, "Write table versions"],
    [0.55, "Inspect history"],
    [0.66, "Read an older version"],
  ],
  "ingestion-streaming": [
    [0, "Land batch files"],
    [0.52, "Check new files"],
    [0.66, "Ingest new data"],
  ],
  "medallion-etl": [
    [0, "Bronze: raw data"],
    [0.34, "Silver: clean and deduplicate"],
    [0.68, "Gold: aggregate"],
  ],
  "lakeflow-orchestration": [
    [0, "A new file triggers the job"],
    [0.1, "Two tasks run in parallel"],
    [0.22, "A task fails and waits to retry"],
    [0.38, "The second try succeeds"],
    [0.5, "Next tasks run in order"],
    [0.91, "Run succeeded"],
  ],
  "unity-catalog": [
    [0, "Catalog, schema, then tables"],
    [0.14, "Check the analyst's privileges"],
    [0.42, "Filter rows and mask emails"],
    [0.57, "Check the guest's privileges"],
    [0.76, "No SELECT: access denied"],
    [0.84, "Both requests are in the audit log"],
  ],
  "performance-optimization": [
    [0, "Read small files"],
    [0.12, "Compact files"],
    [0.38, "Skip irrelevant files"],
    [0.66, "Read matching data"],
  ],
};

export function demoPhase(slug: string, progress: number) {
  const phases = DEMO_PHASES[slug] ?? [];
  for (let i = phases.length - 1; i >= 0; i--) {
    if (progress >= phases[i]![0]) return phases[i]![1];
  }
  return "";
}
