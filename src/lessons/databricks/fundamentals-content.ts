import introToDatabricksImg from "@/images/databricks/foundations/Intro-to-databricks.jpg";
import evolutionImg from "@/images/databricks/foundations/Evolution_of_Data_Architectures.jpg";
import type { DatabricksModule } from "./types";

export const fundamentals: DatabricksModule = {
  slug: "fundamentals",
  title: "Databricks Fundamentals",
  blurb: "Understand the platform, its components and their purpose.",
  lessons: [
    {
      slug: "databricks-what-is-databricks",
      title: "Introduction to Databricks",
      subtitle:
        "What the platform is, how it runs your code, and your first PySpark and Spark SQL pipeline.",
      sections: [
        {
          kind: "prose",
          heading: "",
          body: [
            "`Databricks` is a unified, cloud-based data and AI platform built around `Apache Spark` and `lakehouse` architecture. It integrates data ingestion, distributed processing, analytics, machine learning and governance into a collaborative environment, enabling organizations to manage the entire data lifecycle with reduced architectural complexity.",
          ],
        },
        {
          kind: "image",
          src: introToDatabricksImg,
          alt: "Infographic comparing separate data lake, warehouse and machine learning systems with the Databricks Data and AI Platform: an open data lake with Delta Lake and Unity Catalog, used by Apache Spark, the workspace, Lakeflow Jobs and Genie, and a retail example that totals sales by product",
          caption: "From separate data systems to one governed Data + AI Platform",
        },
        {
          kind: "prose",
          heading: "1. WHY: The problem Databricks solves",
          body: [
            "Traditionally, organizations used separate systems for different data workloads. A `data lake` stored raw data, a `data warehouse` supported analytical queries, and separate platforms handled machine learning.",
            "This architecture introduced data duplication, inconsistent governance and complex integration pipelines. Engineers had to maintain multiple systems and frequently transfer data between them.",
            "Databricks addresses this problem by providing a unified platform where engineering, analytics and machine learning teams can work with shared, governed data.",
          ],
        },
        {
          kind: "prose",
          heading: "2. INTUITION: The mental model",
          body: [
            "Imagine a professional kitchen where ingredients are stored, processed, inspected and prepared for customers within one coordinated environment.",
            "Instead of transferring ingredients between independent kitchens, all teams work within the same system.",
          ],
        },
        {
          kind: "databricks-visual",
          id: "shared-pantry",
          caption: "From a warehouse and a lake to one lakehouse",
        },
        {
          kind: "callout",
          tone: "info",
          title: "Databricks is the platform, not just the processing engine",
          body: "Databricks is the kitchen, `Apache Spark` performs the processing, `Delta Lake` maintains reliable data, and `Unity Catalog` controls access.",
        },
        {
          kind: "prose",
          heading: "3. HOW: The internal mechanics",
          body: [
            "Databricks integrates four fundamental components.",
            "### Apache Spark: The Processing Engine",
            "`Spark` divides large data processing jobs into stages and tasks. Executors process these tasks in parallel across distributed computing resources. This enables engineers to process large datasets without relying on a single machine.",
            "### Delta Lake: The Reliability Layer",
            "`Delta Lake` adds transactional reliability to data files stored in cloud object storage. It uses `Parquet` files and a `transaction log` to provide `ACID transactions`, schema enforcement, table versioning and reliable updates.",
            "### Unity Catalog: The Governance Layer",
            "`Unity Catalog` centrally manages data permissions, discovery, metadata and lineage. It helps organizations control who can access data and track how that data moves through pipelines.",
            "### Databricks Workspace: The Collaborative Environment",
            "The workspace provides notebooks, compute configuration, SQL editors and development tools. Engineers use these tools to develop and execute workloads, while services such as `Lakeflow Jobs` automate pipeline execution.",
          ],
        },
        {
          kind: "databricks-visual",
          id: "run-internals",
          caption: "What each component does during one run",
        },
        {
          kind: "prose",
          heading: "4. EXAMPLE: A unified ETL workflow",
          body: [
            "Consider a retail company that collects sales transactions and needs to calculate daily revenue.",
          ],
        },
        {
          kind: "databricks-visual",
          id: "etl-compare",
          caption: "Traditional approach vs Databricks approach",
        },
        {
          kind: "prose",
          body: [
            "**Hands-on implementation**",
            "Create a Python notebook in **Databricks Free Edition**.",
            "**Step 1: Extract.** Create sample sales data.",
          ],
        },
        {
          kind: "code",
          language: "python",
          caption: "Python cell",
          code: 'data = [\n    (101, "Laptop", 1200),\n    (102, "Phone", 800),\n    (103, "Laptop", 1500),\n    (104, "Phone", 900)\n]\n\ndf = spark.createDataFrame(\n    data, ["order_id", "product", "amount"]\n)',
        },
        { kind: "prose", body: ["**Step 2: Transform.** Calculate revenue by product."] },
        {
          kind: "code",
          language: "python",
          caption: "Python cell",
          code: 'from pyspark.sql.functions import sum\n\nresult = df.groupBy("product").agg(\n    sum("amount").alias("total_revenue")\n)',
        },
        { kind: "prose", body: ["**Step 3: Load.** Store the result in a Delta table."] },
        {
          kind: "code",
          language: "python",
          caption: "Python cell",
          code: 'result.write.format("delta") \\\n    .mode("overwrite") \\\n    .saveAsTable("sales_summary")',
        },
        {
          kind: "callout",
          tone: "warn",
          title: "Overwrite replaces data",
          body: "The `overwrite` mode replaces existing table data, so use a new learning table. If this cell fails because you cannot create tables in the current schema, switch to one where you can with `USE catalog.schema`. The practice notebook finds one for you.",
        },
        {
          kind: "prose",
          body: ["**Step 4: Analyze.** Query the Delta table in a separate notebook cell."],
        },
        {
          kind: "code",
          language: "sql",
          caption: "SQL cell",
          code: "%sql\nSELECT * FROM sales_summary;",
        },
        {
          kind: "table",
          caption: "Expected output: Sales revenue by product",
          headers: ["product", "total_revenue"],
          rows: [
            ["Laptop", "$2,700"],
            ["Phone", "$1,700"],
          ],
        },
        {
          kind: "databricks-visual",
          id: "etl-flow",
          caption: "The same pipeline, one line at a time",
        },
        {
          kind: "prose",
          body: [
            "This example demonstrates how Databricks integrates extraction, transformation, transactional storage and SQL analytics within one environment.",
          ],
        },
        { kind: "prose", heading: "5. TRADE-OFFS: Engineering decisions", body: [] },
        {
          kind: "table",
          caption: "Benefits and trade-offs",
          headers: ["Feature", "Benefit", "Trade-off"],
          rows: [
            [
              "Unified platform",
              "Reduces integration complexity",
              "Platform-specific dependencies",
            ],
            [
              "Distributed computing",
              "Processes large datasets in parallel",
              "Unnecessary overhead for small datasets",
            ],
            [
              "Delta Lake",
              "Provides transactional reliability",
              "Requires table and storage maintenance",
            ],
            [
              "Managed compute",
              "Reduces infrastructure management",
              "Compute costs require optimization",
            ],
            [
              "Centralized governance",
              "Improves security and consistency",
              "Requires careful permission management",
            ],
          ],
        },
        {
          kind: "prose",
          body: [
            "For small, local data processing tasks, `Pandas` or `DuckDB` may be more efficient. Databricks is particularly valuable when organizations require scalable processing, reliable pipelines, collaboration and centralized governance.",
          ],
        },
        {
          kind: "prose",
          heading: "6. PRACTICE: Independent implementation",
          body: [
            "**Scenario:** A retail company wants to calculate its total sales revenue by category and store the results in a Delta table.",
            "**Dataset**",
          ],
        },
        {
          kind: "code",
          language: "python",
          caption: "Practice dataset",
          code: 'data = [\n    (101, "Laptop", "Electronics", 1200),\n    (102, "Phone", "Electronics", 800),\n    (103, "Shirt", "Clothing", 50),\n    (104, "Jeans", "Clothing", 80),\n    (105, "Tablet", "Electronics", 400),\n    (106, "Shoes", "Footwear", 100)\n]\n\ncolumns = ["order_id", "product", "category", "amount"]',
        },
        {
          kind: "list",
          heading: "Tasks",
          items: [
            "Create a `Spark` DataFrame.",
            "Calculate the total revenue for each category using `PySpark`.",
            "Save the results in a Delta table named `category_revenue`.",
            "Query the Delta table using `Spark SQL`.",
          ],
        },
        {
          kind: "databricks-notebook",
          heading: "Solve it in Databricks",
          task: "The notebook has the dataset, one cell for each task and a check after each cell. A check prints PASS when the task is correct.",
          notebookPath: "/notebooks/databricks/01-01-introduction-to-databricks.py",
        },
        {
          kind: "takeaways",
          items: [
            "`Databricks` is the platform, not just the processing engine.",
            "It replaces separate lake, warehouse and ML systems with shared, governed data.",
            "`Spark` processes, `Delta Lake` adds reliability, `Unity Catalog` governs, and the workspace is where you work.",
            "For small local tasks, `Pandas` or `DuckDB` may be more efficient.",
          ],
        },
        {
          kind: "quiz",
          questions: [
            {
              id: "databricks-what-is-databricks-platform",
              question: "How are Databricks and Apache Spark related?",
              options: [
                "Databricks is a platform, and Spark is one of its processing engines.",
                "Spark is a platform, and Databricks is its storage format.",
                "They are two names for the same engine.",
                "Databricks stores files, and Spark controls access to them.",
              ],
              correctIndex: 0,
              explanation:
                "Databricks integrates processing, storage, governance and tools. Spark does the distributed processing.",
            },
            {
              id: "databricks-what-is-databricks-delta",
              question: "What does Delta Lake use to provide ACID transactions?",
              options: [
                "A second copy of the data in a warehouse",
                "The notebook",
                "Parquet files with a transaction log",
                "The number of executors",
              ],
              correctIndex: 2,
              explanation:
                "The transaction log records each committed change to the Parquet files.",
            },
            {
              id: "databricks-what-is-databricks-governance",
              question: "Which component manages permissions and lineage?",
              options: ["Apache Spark", "Unity Catalog", "Delta Lake", "Lakeflow Jobs"],
              correctIndex: 1,
              explanation: "Unity Catalog is the governance layer.",
            },
            {
              id: "databricks-what-is-databricks-output",
              question:
                "The example has four orders for two products. What does sales_summary contain?",
              options: [
                "Four rows, one per order",
                "Two rows: Laptop 2700 and Phone 1700",
                "One row with the total revenue",
                "Two rows: Laptop 1500 and Phone 900",
              ],
              correctIndex: 1,
              explanation:
                "groupBy returns one row per product, and sum adds the amounts in each group.",
            },
            {
              id: "databricks-what-is-databricks-choice",
              question:
                "An analyst studies a small local CSV file once. What may be more efficient?",
              options: [
                "A large cluster",
                "Pandas or DuckDB",
                "A Lakeflow pipeline",
                "A new data warehouse",
              ],
              correctIndex: 1,
              explanation:
                "Distributed compute adds overhead that a small local task does not need.",
            },
            {
              id: "databricks-what-is-databricks-problem",
              question: "Which problem does a unified platform mainly address?",
              options: [
                "Data duplicated and moved between separate systems",
                "Slow web browsers",
                "A lack of programming languages",
                "Small files on a laptop",
              ],
              correctIndex: 0,
              explanation:
                "Shared, governed data removes much of the copying and integration work.",
            },
          ],
        },
      ],
    },
    {
      slug: "databricks-evolution-of-data-architectures",
      title: "Evolution of data architectures",
      subtitle: "From relational databases to warehouses, lakes and the lakehouse.",
      sections: [
        {
          kind: "prose",
          heading: "",
          body: [
            "The evolution of data architectures describes the transition from traditional databases to `data warehouses`, `data lakes` and modern `lakehouses`. Each architecture emerged to address limitations in data scalability, processing performance, storage flexibility and analytical capabilities.",
          ],
        },
        {
          kind: "image",
          src: evolutionImg,
          alt: "Infographic showing five data architectures in order: relational database, data warehouse, data lake, two-tier architecture and data lakehouse, each with its strength and limitation, followed by a retail orders example on a lakehouse",
          caption: "From business transactions to unified analytics",
        },
        {
          kind: "prose",
          heading: "1. WHY: Why data architectures evolved",
          body: [
            "As organizations grew, their data requirements changed. Traditional `relational databases` were effective for managing business transactions but were not designed for large-scale analytical workloads.",
            "`Data warehouses` addressed analytical requirements but introduced limitations in storage flexibility. `Data lakes` addressed these storage limitations but lacked some of the reliability and management capabilities of data warehouses.",
            "The `lakehouse` emerged to combine the strengths of both architectures.",
          ],
        },
        {
          kind: "prose",
          heading: "2. INTUITION: Managing a retail inventory",
          body: ["Imagine a retail company managing its inventory."],
        },
        {
          kind: "list",
          heading: "Four kinds of storage",
          items: [
            "**Relational database:** a store inventory system that records individual purchases and updates stock levels immediately.",
            "**Data warehouse:** a structured distribution center where products are organized for efficient retrieval and reporting.",
            "**Data lake:** a large storage facility that accepts different types of goods without requiring a predefined arrangement.",
            "**Data lakehouse:** an intelligent storage facility that combines flexible storage with organized access, inventory tracking and quality control.",
          ],
        },
        {
          kind: "databricks-visual",
          id: "inventory",
          caption: "A retail inventory next to the matching data architecture",
        },
        {
          kind: "prose",
          heading: "3. HOW: Five architectures",
          body: [
            "### Relational database",
            "`Relational databases` store structured data in tables with predefined schemas. They are primarily used for `OLTP` (Online Transaction Processing), such as processing payments, creating orders and updating inventory.",
            "**Limitation:** Large analytical queries can compete with transactional workloads for computing resources.",
            "**Examples:** `PostgreSQL`, `MySQL` and `Oracle`.",
            "### Data warehouse",
            "`Data warehouses` consolidate data from multiple operational systems into an analytical environment. They are optimized for `OLAP` (Online Analytical Processing), such as aggregations, historical analysis and business reporting.",
            "Traditional warehouses typically use `schema-on-write`, where data must conform to a defined schema when written into a table.",
            "**Limitation:** Traditional warehouses offer less flexibility for storing and processing diverse raw data formats.",
            "**Examples:** `Teradata`, `Snowflake` and `Amazon Redshift`.",
            "### Data lake",
            "`Data lakes` use scalable storage to maintain structured, semi-structured and unstructured data. They commonly support `schema-on-read`, where the required structure is interpreted when the data is accessed.",
            "**Limitation:** A basic file-based `data lake` does not inherently provide table-level `ACID transactions`, versioning or centralized governance.",
            "**Examples:** `Amazon S3` and `Azure Data Lake Storage` used as data lake storage.",
            "### Two-tier architecture",
            "Organizations began combining `data lakes` and `data warehouses` to support both flexible storage and reliable analytics. However, maintaining two environments introduced additional data movement, duplication, transformation pipelines and operational complexity.",
            "### Data lakehouse",
            "The `lakehouse` combines flexible cloud storage with warehouse-like data management and analytical capabilities.",
            "Databricks implements this architecture using technologies such as `Delta Lake`, `Apache Spark`, `Photon` and `Unity Catalog`.",
          ],
        },
        {
          kind: "callout",
          tone: "info",
          title: "Conceptual evolution",
          body: "Modern organizations may use multiple architectures together.",
        },
        {
          kind: "prose",
          heading: "4. EXAMPLE: Retail orders on a lakehouse",
          body: [
            "Consider a retail company that receives customer order events. We will demonstrate how a `lakehouse` can maintain raw data and reliable analytical tables within the same environment.",
            "**Step 1: Create the raw data.**",
          ],
        },
        {
          kind: "code",
          language: "python",
          caption: "Python cell",
          code: 'data = [\n    (101, "Laptop", 1200),\n    (102, "Phone", 800),\n    (103, "Laptop", 1500),\n    (104, "Phone", 900)\n]\n\ndf = spark.createDataFrame(\n    data, ["order_id", "product", "amount"]\n)\n\ndf.show()',
        },
        { kind: "prose", body: ["**Step 2: Store it as a Delta table.**"] },
        {
          kind: "code",
          language: "python",
          caption: "Python cell",
          code: 'df.write.format("delta") \\\n    .mode("overwrite") \\\n    .saveAsTable("raw_sales")',
        },
        {
          kind: "callout",
          tone: "warn",
          title: "Overwrite replaces data",
          body: "Use a new learning table in a writable schema because `overwrite` replaces existing table data. The practice notebook finds a writable schema for you.",
        },
        {
          kind: "prose",
          body: [
            "`Delta Lake` adds transactional table management to the underlying data files.",
            "**Step 3: Analyze with SQL.**",
          ],
        },
        {
          kind: "code",
          language: "sql",
          caption: "SQL cell",
          code: "%sql\nSELECT\n    product,\n    COUNT(*) AS total_orders,\n    SUM(amount) AS total_revenue\nFROM raw_sales\nGROUP BY product;",
        },
        {
          kind: "table",
          caption: "Expected output (2 rows)",
          headers: ["product", "total_orders", "total_revenue"],
          rows: [
            ["Laptop", "2", "2700"],
            ["Phone", "2", "1700"],
          ],
        },
        { kind: "prose", body: ["**Step 4: Inspect the history.**"] },
        {
          kind: "code",
          language: "sql",
          caption: "SQL cell",
          code: "%sql\nDESCRIBE HISTORY raw_sales;",
        },
        {
          kind: "prose",
          body: ["The command displays the Delta table's recorded operations and versions."],
        },
        {
          kind: "databricks-visual",
          id: "raw-sales",
          caption: "The same example, one line at a time",
        },
        {
          kind: "prose",
          body: [
            "This demonstrates how the `lakehouse` combines scalable storage, transactional reliability and analytical processing.",
          ],
        },
        { kind: "prose", heading: "5. TRADE-OFFS: Choosing an architecture", body: [] },
        {
          kind: "table",
          caption: "Strengths and limitations",
          headers: ["Architecture", "Primary strength", "Limitation"],
          rows: [
            ["Relational database", "Fast business transactions", "Large analytical workloads"],
            ["Data warehouse", "Efficient analytical queries", "Traditional storage flexibility"],
            [
              "Data lake",
              "Flexible, scalable storage",
              "Table reliability without additional layers",
            ],
            [
              "Two-tier architecture",
              "Supports diverse workloads",
              "Data duplication and maintenance",
            ],
            [
              "Data lakehouse",
              "Unified analytical and engineering workloads",
              "Requires careful optimization and governance",
            ],
          ],
        },
        {
          kind: "prose",
          body: [
            "A `lakehouse` does not replace every `relational database`. For example, an e-commerce application can use `PostgreSQL` to process customer orders and Databricks to analyze historical sales.",
          ],
        },
        {
          kind: "prose",
          heading: "6. PRACTICE: Your turn",
          body: [
            "**Scenario:** A healthcare organization collects patient billing records and needs to analyze treatment costs by department.",
            "**Dataset**",
          ],
        },
        {
          kind: "code",
          language: "python",
          caption: "Practice dataset",
          code: 'data = [\n    (101, "Cardiology", 1500),\n    (102, "Neurology", 2200),\n    (103, "Cardiology", 1800),\n    (104, "Orthopedics", 900),\n    (105, "Neurology", 1600)\n]\n\ncolumns = ["record_id", "department", "cost"]',
        },
        {
          kind: "list",
          heading: "Tasks",
          items: [
            "Create a `Spark` DataFrame.",
            "Store the records in a Delta table named `healthcare_billing`.",
            "Calculate the total cost and number of records per department using `Spark SQL`.",
            "Inspect the Delta table history.",
          ],
        },
        {
          kind: "databricks-notebook",
          heading: "Solve it in Databricks",
          task: "The notebook has the worked example, the dataset, one cell for each task and a check after each cell. A check prints PASS when the task is correct. Estimated time: 5 to 10 minutes.",
          notebookPath: "/notebooks/databricks/01-02-evolution-of-data-architectures.py",
        },
        {
          kind: "takeaways",
          items: [
            "Each architecture emerged to address a limitation of the one before it.",
            "`Relational databases` serve `OLTP`. Warehouses serve `OLAP` with `schema-on-write`.",
            "`Data lakes` store any format and commonly use `schema-on-read`, but basic files lack table-level `ACID transactions`.",
            "A two-tier design works, but it copies data and adds pipelines.",
            "A `lakehouse` adds reliable tables and governance to flexible cloud storage. It does not replace every `relational database`.",
          ],
        },
        {
          kind: "quiz",
          questions: [
            {
              id: "databricks-evolution-of-data-architectures-output",
              question:
                "raw_sales has four orders for two products. What does the GROUP BY product query return?",
              options: [
                "Four rows, one per order",
                "Two rows: Laptop with 2 orders and 2700, Phone with 2 orders and 1700",
                "One row with 4 orders and 4400",
                "Two rows that show only the latest order",
              ],
              correctIndex: 1,
              explanation: "GROUP BY returns one row per product, with its count and sum.",
            },
            {
              id: "databricks-evolution-of-data-architectures-approach",
              question:
                "A shop application must record each payment and update stock immediately. What fits best?",
              options: [
                "A data lake",
                "A data warehouse",
                "A relational database",
                "A file archive",
              ],
              correctIndex: 2,
              explanation: "Short business transactions are OLTP work.",
            },
            {
              id: "databricks-evolution-of-data-architectures-query",
              question: "Which statement shows the recorded versions of a Delta table?",
              options: [
                "SHOW VERSIONS raw_sales;",
                "DESCRIBE HISTORY raw_sales;",
                "SELECT HISTORY FROM raw_sales;",
                "DESCRIBE raw_sales;",
              ],
              correctIndex: 1,
              explanation: "DESCRIBE HISTORY lists operations and versions.",
            },
            {
              id: "databricks-evolution-of-data-architectures-pitfall",
              question: 'What is the main risk of mode("overwrite") with saveAsTable?',
              options: [
                "It replaces the data in an existing table",
                "It adds duplicate rows",
                "It turns the table into CSV",
                "It removes Unity Catalog",
              ],
              correctIndex: 0,
              explanation: "Use a new learning table, because existing data is replaced.",
            },
            {
              id: "databricks-evolution-of-data-architectures-twotier",
              question: "What problem did the two-tier architecture introduce?",
              options: [
                "It could not store raw files",
                "It could not run reports",
                "Data was duplicated and moved between two environments",
                "It allowed only one user",
              ],
              correctIndex: 2,
              explanation: "Two environments need extra pipelines and copies.",
            },
          ],
        },
      ],
    },
    {
      slug: "databricks-databricks-architecture-control-plane-and-compute-plane",
      title: "Databricks architecture: control plane and compute plane",
      subtitle: "",
      sections: [],
    },
    {
      slug: "databricks-compute-resources-compute-types-and-databricks-runtime",
      title: "Compute resources, compute types and Databricks Runtime",
      subtitle: "",
      sections: [],
    },
    {
      slug: "databricks-workspace-notebooks-sql-warehouses-and-git-folders",
      title: "Workspace, notebooks, SQL warehouses and Git folders",
      subtitle: "",
      sections: [],
    },
    {
      slug: "databricks-fundamentals-final-quiz",
      title: "Databricks Fundamentals: Final Quiz",
      subtitle: "",
      sections: [],
    },
    {
      slug: "databricks-fundamentals-cheatsheet",
      title: "Databricks Fundamentals: Cheatsheet",
      subtitle: "",
      sections: [],
    },
  ],
};
