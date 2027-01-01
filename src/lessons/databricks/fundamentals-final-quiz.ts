import type { QuizQuestion } from "../types";

/** Each question maps to the lesson that teaches its answer, for gate review links. */
type Row = [question: string, options: string[], correct: number, explanation: string];

const byLesson: Record<string, Row[]> = {
  "databricks-what-is-databricks": [
    [
      "A pipeline must process millions of rows, save reliable tables and enforce data access. Which mapping is correct?",
      [
        "Spark: processing; Delta Lake: governance; Unity Catalog: table transactions",
        "Spark: table transactions; Delta Lake: processing; Unity Catalog: governance",
        "Spark: processing; Delta Lake: table transactions; Unity Catalog: governance",
        "Spark: governance; Delta Lake: table transactions; Unity Catalog: processing",
      ],
      2,
      "Spark executes data processing. Delta Lake manages reliable table changes. Unity Catalog governs access and lineage.",
    ],
    [
      "A pipeline writes Parquet files directly to object storage. What is missing compared with a Delta table?",
      [
        "A transaction log that tracks committed table changes",
        "A separate copy of each Parquet file on compute",
        "A schema stored only in the notebook",
        "A Git commit for every record",
      ],
      0,
      "Delta Lake adds a transaction log to data files, which enables transactions and table versions. Git tracks code, not data.",
    ],
    [
      "Why can Spark process a large dataset across several machines?",
      [
        "The driver reads all rows and sends the final result to workers",
        "Each executor processes a complete independent copy of the table",
        "Unity Catalog distributes the rows to each notebook",
        "Spark divides the work into tasks that executors process in parallel",
      ],
      3,
      "Spark distributes work across executors. The driver coordinates execution rather than processing every row itself.",
    ],
  ],
  "databricks-evolution-of-data-architectures": [
    [
      "A retailer keeps raw JSON files in a lake and interprets their structure when querying them. What is this approach?",
      ["Schema on write", "Schema on read", "OLTP", "Table versioning"],
      1,
      "Schema on read interprets structure at read time. Schema on write checks data against a defined schema when writing.",
    ],
    [
      "An online store needs fast payment updates and sales reports over several years. Which design is appropriate?",
      [
        "Move both payments and historical reports to raw files",
        "Run both workloads on the order database during peak traffic",
        "Keep an OLTP database for payments and use a lakehouse for analytics",
        "Use a SQL warehouse as the application's payment database",
      ],
      2,
      "An OLTP database handles operational transactions. A lakehouse supports large analytical workloads without competing for those resources.",
    ],
  ],
  "databricks-data-lake-vs-warehouse-vs-lakehouse": [
    [
      "Orders contain Laptop 1200, Phone 800 and Laptop 1500. What does `SELECT product, SUM(amount) FROM orders GROUP BY product` return?",
      [
        "Two rows: Laptop 2700, Phone 800",
        "Two rows: Laptop 2, Phone 1",
        "One row: 3500",
        "Three rows: Laptop 1200, Phone 800, Laptop 1500",
      ],
      0,
      "GROUP BY creates one group per product. SUM adds the amounts in each group; COUNT would return the number of orders.",
    ],
    [
      "A team copies processed lake data into a separate warehouse. What does a lakehouse help reduce?",
      [
        "The need to store the original data anywhere",
        "The need to define access policies",
        "The need to execute analytical queries on compute",
        "Extra data copies and pipelines between the lake and warehouse",
      ],
      3,
      "A lakehouse adds table management and analytics over lake storage. It can reduce extra copies and movement between systems.",
    ],
    [
      "Which layer lets a lakehouse retain cloud files while supporting reliable table updates?",
      ["SQL warehouse", "Delta Lake", "Git folder", "Cloud object storage alone"],
      1,
      "Delta Lake adds table transactions and versioning over files. Object storage alone does not provide these table guarantees.",
    ],
  ],
  "databricks-databricks-architecture-control-plane-and-compute-plane": [
    [
      "A scheduled notebook starts and executes a PySpark aggregation. Which responsibilities belong to the two planes?",
      [
        "Control plane executes the aggregation; compute plane schedules it",
        "Control plane stores table files; compute plane manages Git history",
        "Control plane coordinates the run; compute plane executes the aggregation",
        "Both planes store one copy of the Delta table",
      ],
      2,
      "The control plane coordinates workloads. The compute plane runs processing tasks. Persistent table files live in cloud storage.",
    ],
    [
      "An engineer saves a Delta table, then terminates the compute resource. What happens to the committed table?",
      [
        "The data remains available from persistent storage",
        "The data remains only if the notebook stays open",
        "The data is removed when the compute stops",
        "The table survives only in Git history",
      ],
      0,
      "Compute and storage have separate lifecycles. Terminating compute does not delete data committed to cloud storage.",
    ],
    [
      "Which statement correctly compares classic and serverless compute?",
      [
        "Both run only in the customer's cloud environment",
        "Classic runs in Databricks managed infrastructure; serverless runs in the customer's environment",
        "Classic runs in the control plane; serverless runs in object storage",
        "Classic runs in the customer's cloud environment; serverless runs in a Databricks managed environment",
      ],
      3,
      "Classic gives the customer more infrastructure control. Databricks manages the serverless compute environment.",
    ],
  ],
  "databricks-workspace-notebooks-sql-warehouses-and-git-folders": [
    [
      "A Git commit is reverted after a faulty pipeline overwrites a Delta table. What has the revert restored?",
      [
        "The code and the previous table contents",
        "The code only; table changes have their own Delta history",
        "The previous table contents only",
        "The notebook's Spark session and temporary views",
      ],
      1,
      "Git restores source code. It does not undo writes that a previous version of that code made to the table.",
    ],
    [
      'A Python cell calls `df.createOrReplaceTempView("sales")`. How can a SQL cell query this data?',
      [
        "Use any SQL warehouse, because the view is persistent",
        "Commit the notebook to Git and query the branch",
        "Run `%sql` and query `sales` in the same Spark session",
        "Create a new workspace and query `sales` there",
      ],
      2,
      "A temporary view is scoped to its Spark session. A SQL cell in that session can query the view without saving a table.",
    ],
    [
      "A teammate opens a notebook but cannot run its Python cells. What should they check first?",
      [
        "Whether compatible compute is available and connected",
        "Whether the notebook is in a Git folder",
        "Whether a SQL warehouse has stored the notebook",
        "Whether they have created a separate workspace",
      ],
      0,
      "The notebook holds instructions. Compatible compute executes them. Git integration is not required to run a notebook.",
    ],
  ],
  "databricks-compute-resources-compute-types-and-databricks-runtime": [
    [
      "You use classic compute. A production pipeline runs each night and should stop its compute when the run ends. What fits best?",
      [
        "All purpose compute kept running",
        "SQL warehouse for Python tasks",
        "Classic jobs compute",
        "A notebook with no compute",
      ],
      2,
      "Classic jobs compute is designed for automated runs and its resources terminate when no longer needed by the run.",
    ],
    [
      "A classic cluster has autoscaling and auto termination. Which behavior is correct?",
      [
        "Autoscaling changes driver size; auto termination deletes the tables",
        "Autoscaling changes worker count; auto termination stops idle all purpose compute",
        "Autoscaling changes the runtime version; auto termination removes Git folders",
        "Autoscaling changes storage size; auto termination stops Unity Catalog",
      ],
      1,
      "Autoscaling adjusts workers within configured limits. Auto termination stops idle all purpose compute, not persistent tables.",
    ],
    [
      "A release includes a newer Databricks Runtime. What can you conclude about its Spark version?",
      [
        "Spark must have the same version number as the runtime",
        "The runtime contains only Spark and no other libraries",
        "SQL warehouses must use the identical runtime version",
        "Check the runtime's supported Spark version; the two version numbers differ",
      ],
      3,
      "Databricks Runtime includes Spark, libraries and optimizations. Its version is independent of the Spark version.",
    ],
  ],
  "databricks-unity-catalog-and-sql-warehouses": [
    [
      "An analyst has CAN USE on a warehouse, USE CATALOG on retail and SELECT on retail.sales.orders. Which privilege is missing?",
      [
        "USE SCHEMA on sales",
        "SELECT on the warehouse",
        "CAN USE on the table",
        "USE CATALOG on orders",
      ],
      0,
      "The analyst needs USE SCHEMA on the parent schema as well as the other grants. Compute permission alone cannot grant table access.",
    ],
    [
      "Which statement queries orders in the sales schema of the retail catalog?",
      [
        "`SELECT * FROM sales.retail.orders`",
        "`SELECT * FROM retail.orders.sales`",
        "`SELECT * FROM retail.sales.orders`",
        "`SELECT * FROM orders.sales.retail`",
      ],
      2,
      "Unity Catalog uses catalog.schema.table. A full name removes ambiguity about the current namespace.",
    ],
    [
      "A group has usage privileges on a finance catalog and its schemas. Why avoid granting SELECT on the entire catalog when only one table is needed?",
      [
        "The grant creates copies of every table",
        "SELECT can be inherited by other tables in the catalog",
        "The grant terminates shared warehouses",
        "The group loses permission to query the required table",
      ],
      1,
      "Privileges such as SELECT inherit down the hierarchy. Grant access at the required scope to avoid exposing other tables.",
    ],
  ],
};

export const fundamentalsFinalQuiz: QuizQuestion[] = Object.entries(byLesson).flatMap(
  ([slug, rows]) =>
    rows.map(([question, options, correctIndex, explanation], i) => ({
      id: `${slug}--final-${i + 1}`,
      question,
      options,
      correctIndex,
      explanation,
    })),
);
