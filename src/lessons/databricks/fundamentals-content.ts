import introToDatabricksImg from "@/images/databricks/foundations/Intro-to-databricks.jpg";
import evolutionImg from "@/images/databricks/foundations/Evolution_of_Data_Architectures.jpg";
import comparisonImg from "@/images/databricks/foundations/Data_Lake_vs_Data_Warehouse_vs_Data_Lakehouse.jpg";
import architectureImg from "@/images/databricks/foundations/Databricks_Platform_Architecture.jpg";
import workspaceImg from "@/images/databricks/foundations/Workspace_Notebooks_and_Git_Folders.jpg";
import computeImg from "@/images/databricks/foundations/Compute_Types_and_Databricks_Runtime.jpg";
import catalogImg from "@/images/databricks/foundations/Unity_Catalog_and_SQL_Warehouses.jpg";
import { fundamentalsFinalQuiz } from "./fundamentals-final-quiz";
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
          caption: "The same notebook, one cell at a time",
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
      slug: "databricks-data-lake-vs-warehouse-vs-lakehouse",
      title: "Data lake vs data warehouse vs lakehouse",
      subtitle: "How the three architectures store data, and when to choose each.",
      sections: [
        {
          kind: "prose",
          heading: "",
          body: [
            "A `data lake` stores large volumes of data in diverse formats. A `data warehouse` organizes data for efficient analytical queries and business reporting. A `data lakehouse` combines the flexible storage of a data lake with the transactional reliability, governance and analytical capabilities of a data warehouse.",
          ],
        },
        {
          kind: "image",
          src: comparisonImg,
          alt: "Infographic comparing a data lake, a data warehouse and a data lakehouse: how data enters each, how it is stored and who uses it, followed by four steps that turn raw JSON orders into revenue per product",
          caption: "Flexible storage meets reliable analytics",
        },
        {
          kind: "prose",
          heading: "1. WHY: Two needs, two systems",
          body: [
            "Organizations require two fundamental capabilities: flexible and scalable data storage, and reliable analytical processing.",
            "Traditional `data warehouses` provided reliable analytics but had less flexibility for diverse raw data. `Data lakes` provided flexible storage but lacked built-in transactional table management.",
            "The `lakehouse` emerged to reduce the need to maintain two separate systems while supporting data engineering, analytics and machine learning workloads.",
          ],
        },
        { kind: "prose", heading: "2. INTUITION: Three storage facilities", body: [] },
        {
          kind: "list",
          heading: "The three models",
          items: [
            "**Data lake:** a storage facility that accepts different types of goods without requiring a fixed arrangement.",
            "**Data warehouse:** an organized storage facility where goods follow a standardized structure for efficient retrieval.",
            "**Data lakehouse:** a flexible storage facility with an intelligent management system that tracks inventory, enforces rules and enables efficient retrieval.",
          ],
        },
        {
          kind: "databricks-visual",
          id: "storage-three",
          caption: "Simplified comparison of the three architecture models",
        },
        {
          kind: "prose",
          heading: "3. HOW: Inside each architecture",
          body: [
            "### Data lake",
            "Data is stored as files in object storage, such as `Amazon S3` or `Azure Data Lake Storage` (ADLS). Processing engines interpret the structure of the data when they read it.",
            "This provides flexibility, but a basic file-based lake does not independently provide table-level `ACID transactions` or version management.",
          ],
        },
        {
          kind: "databricks-visual",
          id: "lake-flow",
          caption: "Data lake: every format is stored first, and copies feed reporting",
        },
        {
          kind: "prose",
          body: [
            "### Data warehouse",
            "Data is generally transformed into defined table structures before or during loading. The warehouse uses query optimization, metadata and managed storage to execute analytical queries efficiently.",
            "Modern warehouses can also support semi-structured data and external storage.",
          ],
        },
        {
          kind: "databricks-visual",
          id: "warehouse-flow",
          caption: "Data warehouse: data is shaped by ETL before reports use it",
        },
        {
          kind: "prose",
          body: [
            "### Data lakehouse",
            "A `lakehouse` adds a table management layer over object storage. In Databricks:",
          ],
        },
        {
          kind: "list",
          items: [
            "**Cloud storage:** physically stores data files.",
            "`Delta Lake`: provides transactional table management.",
            "`Apache Spark` and `Photon`: execute data processing and analytical queries.",
            "`Unity Catalog`: manages governance, permissions and lineage.",
          ],
        },
        {
          kind: "databricks-visual",
          id: "lakehouse-flow",
          caption: "Data lakehouse: tables and governance on the same storage",
        },
        {
          kind: "callout",
          tone: "info",
          title: "The important distinction",
          body: "`Delta Lake` provides database-like table reliability without requiring data to be stored in a separate proprietary warehouse.",
        },
        {
          kind: "table",
          caption: "Data lake, warehouse and lakehouse compared",
          headers: ["Feature", "Data Lake", "Data Warehouse", "Data Lakehouse"],
          rows: [
            ["Structured data", "Yes", "Yes", "Yes"],
            ["Semi-structured data", "Yes", "Supported by modern systems", "Yes"],
            ["Unstructured data", "Yes", "Limited or external", "Yes"],
            ["Schema approach", "Primarily on-read", "Primarily on-write", "Both"],
            ["ACID transactions", "Not inherent", "Yes", "Yes, for transactional tables"],
            ["BI analytics", "Requires query engine", "Excellent", "Supported"],
            ["Machine learning", "Supported with compute", "Varies", "Supported"],
            [
              "Examples",
              "S3, ADLS-based lakes",
              "Snowflake, Redshift",
              "Databricks with Delta Lake",
            ],
          ],
        },
        {
          kind: "prose",
          heading: "4. EXAMPLE: Raw orders to revenue",
          body: [
            "Consider a retail company receiving raw customer order records in `JSON` format.",
            "**Step 1: Create the raw records.**",
          ],
        },
        {
          kind: "code",
          language: "python",
          caption: "Python cell",
          code: 'data = [\n    \'{"order_id": 101, "product": "Laptop", "amount": 1200}\',\n    \'{"order_id": 102, "product": "Phone", "amount": 800}\',\n    \'{"order_id": 103, "product": "Laptop", "amount": 1500}\'\n]\n\nraw_df = spark.createDataFrame(\n    [(record,) for record in data],\n    ["raw_json"]\n)\n\nraw_df.show(truncate=False)',
        },
        {
          kind: "prose",
          body: [
            "This simulates raw semi-structured data received from a data lake.",
            "**Step 2: Parse the JSON.**",
          ],
        },
        {
          kind: "code",
          language: "python",
          caption: "Python cell",
          code: 'from pyspark.sql.functions import from_json, col\n\nschema = """\n    order_id INT,\n    product STRING,\n    amount INT\n"""\n\ndf = raw_df.select(\n    from_json(col("raw_json"), schema).alias("data")\n).select("data.*")\n\ndf.show()',
        },
        { kind: "prose", body: ["**Step 3: Store a Delta table.**"] },
        {
          kind: "code",
          language: "python",
          caption: "Python cell",
          code: 'df.write.format("delta") \\\n    .mode("overwrite") \\\n    .saveAsTable("lakehouse_orders")',
        },
        {
          kind: "callout",
          tone: "warn",
          title: "Overwrite replaces data",
          body: "`Delta Lake` now provides transactional table management for these records. Use a dedicated learning table because `overwrite` replaces existing table data.",
        },
        { kind: "prose", body: ["**Step 4: Analyze with SQL.**"] },
        {
          kind: "code",
          language: "sql",
          caption: "SQL cell",
          code: "%sql\nSELECT\n    product,\n    COUNT(*) AS total_orders,\n    SUM(amount) AS total_revenue\nFROM lakehouse_orders\nGROUP BY product;",
        },
        {
          kind: "table",
          caption: "Expected output (2 rows)",
          headers: ["product", "total_orders", "total_revenue"],
          rows: [
            ["Laptop", "2", "2700"],
            ["Phone", "1", "800"],
          ],
        },
        {
          kind: "prose",
          body: [
            "This demonstrates how the `lakehouse` supports flexible data ingestion and structured analytics within the same environment.",
          ],
        },
        { kind: "prose", heading: "5. TRADE-OFFS: Choosing an architecture", body: [] },
        {
          kind: "table",
          caption: "When to use each, and the risk",
          headers: ["Architecture", "When to use", "Engineering risk"],
          rows: [
            [
              "Data Lake",
              "Raw data archival, exploration and diverse file storage",
              "Poor organization can create a data swamp",
            ],
            [
              "Data Warehouse",
              "SQL analytics, dashboards and structured reporting",
              "Additional ingestion and transformation requirements",
            ],
            [
              "Data Lakehouse",
              "Combined ETL, streaming, analytics and AI workloads",
              "Greater optimization and governance complexity",
            ],
          ],
        },
        {
          kind: "prose",
          body: [
            "A `lakehouse` is not automatically the best architecture for every organization. The correct choice depends on workload requirements, cost, existing infrastructure and operational complexity.",
          ],
        },
        {
          kind: "prose",
          heading: "6. PRACTICE: Your turn",
          body: [
            "**Scenario:** A retail organization receives raw inventory records.",
            "**Dataset**",
          ],
        },
        {
          kind: "code",
          language: "python",
          caption: "Practice dataset",
          code: 'data = [\n    \'{"id": 1, "category": "Electronics", "price": 500}\',\n    \'{"id": 2, "category": "Clothing", "price": 100}\',\n    \'{"id": 3, "category": "Electronics", "price": 800}\',\n    \'{"id": 4, "category": "Clothing", "price": 150}\'\n]',
        },
        {
          kind: "list",
          heading: "Tasks",
          items: [
            "Create a DataFrame containing the raw `JSON` records.",
            "Define a schema and parse the JSON.",
            "Store the structured records in a Delta table named `lakehouse_inventory`.",
            "Calculate the total price by category using `Spark SQL`.",
          ],
        },
        {
          kind: "databricks-notebook",
          heading: "Solve it in Databricks",
          task: "The notebook has the worked example, the dataset, one cell for each task and a check after each cell. A check prints PASS when the task is correct.",
          notebookPath: "/notebooks/databricks/01-03-data-lake-vs-warehouse-vs-lakehouse.py",
        },
        {
          kind: "takeaways",
          items: [
            "A `data lake` stores any format as files, and engines apply structure when they read.",
            "A `data warehouse` shapes data into tables first, for efficient analytical queries.",
            "A `lakehouse` adds table management and governance over object storage.",
            "In Databricks, cloud storage holds the files, `Delta Lake` manages tables, `Spark` and `Photon` process, and `Unity Catalog` governs.",
            "Choose by workload, cost, existing infrastructure and operational complexity.",
          ],
        },
        {
          kind: "quiz",
          questions: [
            {
              id: "databricks-data-lake-vs-warehouse-vs-lakehouse-output",
              question:
                "lakehouse_orders has two Laptop orders (1200, 1500) and one Phone order (800). What does the GROUP BY product query return?",
              options: [
                "Three rows, one per order",
                "Two rows: Laptop with 2 orders and 2700, Phone with 1 order and 800",
                "One row with 3 orders and 3500",
                "Two rows: Laptop 1500 and Phone 800",
              ],
              correctIndex: 1,
              explanation: "GROUP BY returns one row per product, with its count and sum.",
            },
            {
              id: "databricks-data-lake-vs-warehouse-vs-lakehouse-approach",
              question:
                "A team must keep raw images and log files cheaply for later exploration, with no reporting yet. What fits?",
              options: [
                "A data warehouse",
                "A data lake",
                "A relational database",
                "A dashboard tool",
              ],
              correctIndex: 1,
              explanation: "A data lake accepts diverse files without a fixed table shape.",
            },
            {
              id: "databricks-data-lake-vs-warehouse-vs-lakehouse-query",
              question: "Which expression parses the raw_json column with a schema?",
              options: [
                'from_json(col("raw_json"), schema)',
                'to_json(col("raw_json"), schema)',
                'col("raw_json").cast(schema)',
                'read_json("raw_json", schema)',
              ],
              correctIndex: 0,
              explanation: "from_json turns a JSON string into a struct that follows the schema.",
            },
            {
              id: "databricks-data-lake-vs-warehouse-vs-lakehouse-pitfall",
              question: "What commonly turns a data lake into a data swamp?",
              options: [
                "Too many users",
                "Poor organization of the stored data",
                "Using object storage",
                "Using SQL",
              ],
              correctIndex: 1,
              explanation: "Without organization, people cannot find or trust the data.",
            },
          ],
        },
      ],
    },
    {
      slug: "databricks-databricks-architecture-control-plane-and-compute-plane",
      title: "Databricks architecture: control plane and compute plane",
      subtitle: "Control plane, compute plane, storage and governance.",
      sections: [
        {
          kind: "prose",
          heading: "",
          body: [
            "`Databricks` platform architecture separates compute, storage, governance and workload management into independent but integrated layers. This separation enables organizations to independently scale processing resources, centrally govern data assets and support multiple data workloads on shared cloud infrastructure.",
          ],
        },
        {
          kind: "image",
          src: architectureImg,
          alt: "Diagram of Databricks platform architecture: users reach a Databricks account and its workspaces, Unity Catalog governs them, the control plane coordinates serverless and classic compute, and committed data persists in cloud object storage, followed by four hands-on steps",
          caption: "Separate management, processing, storage and governance",
        },
        {
          kind: "prose",
          heading: "1. WHY: Compute and storage, apart",
          body: [
            "Traditional data systems often tightly coupled compute and storage. When data volume increased, organizations had to provision additional infrastructure, even when processing requirements remained unchanged.",
            "`Databricks` separates these responsibilities. Data remains in persistent cloud storage, while compute resources can scale according to workload requirements.",
            "This architecture reduces infrastructure dependency, improves resource utilization and allows multiple teams to process shared data using different compute resources.",
          ],
        },
        {
          kind: "prose",
          heading: "2. INTUITION: A manufacturing facility",
          body: [
            "Imagine a manufacturing facility with a central warehouse, multiple production units and a management office.",
          ],
        },
        {
          kind: "list",
          items: [
            "**Management office:** coordinates operations and allocates resources.",
            "**Production units:** perform manufacturing tasks.",
            "**Warehouse:** stores raw materials and finished products.",
            "**Security department:** controls access to materials and equipment.",
          ],
        },
        {
          kind: "prose",
          body: [
            "`Databricks` follows a similar architecture. The `control plane` coordinates operations, the `compute plane` performs processing, cloud storage maintains data, and `Unity Catalog` governs access.",
          ],
        },
        {
          kind: "databricks-visual",
          id: "factory",
          caption: "A factory next to the Databricks architecture",
        },
        {
          kind: "prose",
          heading: "3. HOW: Inside the platform",
          body: [
            "### Control plane",
            "The `control plane` contains Databricks-managed services responsible for providing the workspace interface, receiving requests, coordinating workloads and managing job execution.",
            "It determines where and when processing occurs.",
            "### Compute plane",
            "The `compute plane` provides the computing resources that execute `Python`, `PySpark` and `SQL` workloads.",
            "Databricks supports two deployment models:",
          ],
        },
        {
          kind: "list",
          items: [
            "**Classic compute:** resources run within the customer's cloud environment.",
            "**Serverless compute:** resources run within a Databricks-managed compute environment.",
          ],
        },
        {
          kind: "prose",
          body: [
            "We will examine both in a later lesson.",
            "### Storage",
            "Data is stored in scalable cloud object storage. `Delta Lake` manages transactional tables using data files and a transaction log.",
            "Because storage is separate from compute, terminating compute resources does not delete data already committed to persistent storage.",
            "### Governance and workspaces",
            "`Unity Catalog` governs access to data and AI assets. It manages permissions, metadata, discovery and lineage across connected workspaces.",
            "A Databricks `account` can contain multiple `workspaces`. Organizations can create separate workspaces for development, testing and production while using centralized governance.",
          ],
        },
        {
          kind: "databricks-visual",
          id: "request-path",
          caption: "Databricks platform architecture: a simplified logical view",
        },
        {
          kind: "prose",
          heading: "4. EXAMPLE: A table that outlives its compute",
          body: [
            "Consider an engineer who creates a sales table. The engineer terminates compute resources after processing completes. Another engineer later starts compute and accesses the same table.",
            "**Step 1: Create the table.**",
          ],
        },
        {
          kind: "code",
          language: "python",
          caption: "Python cell",
          code: 'data = [\n    (101, "Laptop", 1200),\n    (102, "Phone", 800),\n    (103, "Tablet", 400)\n]\n\ndf = spark.createDataFrame(\n    data, ["order_id", "product", "amount"]\n)\n\ndf.write.format("delta") \\\n    .mode("overwrite") \\\n    .saveAsTable("architecture_sales")',
        },
        {
          kind: "callout",
          tone: "warn",
          title: "Overwrite replaces data",
          body: "Use a dedicated learning table in a writable schema. `overwrite` mode replaces existing table data.",
        },
        { kind: "prose", body: ["**Step 2: Inspect the table.**"] },
        {
          kind: "code",
          language: "sql",
          caption: "SQL cell",
          code: "%sql\nDESCRIBE DETAIL architecture_sales;",
        },
        {
          kind: "table",
          caption: "Observe these fields",
          headers: ["Field", "Description"],
          rows: [
            ["format", "Table storage format"],
            ["location", "Underlying storage location"],
            ["numFiles", "Number of active data files"],
            ["sizeInBytes", "Size of active data files"],
          ],
        },
        {
          kind: "prose",
          body: [
            "**Step 3: Stop the compute.** Disconnect the notebook from compute, or stop the compute resource if your environment permits it.",
            "**Step 4: Reconnect and query.**",
          ],
        },
        {
          kind: "code",
          language: "sql",
          caption: "SQL cell",
          code: "%sql\nSELECT * FROM architecture_sales;",
        },
        {
          kind: "table",
          caption: "Expected output (3 rows)",
          headers: ["order_id", "product", "amount"],
          rows: [
            ["101", "Laptop", "1200"],
            ["102", "Phone", "800"],
            ["103", "Tablet", "400"],
          ],
        },
        {
          kind: "databricks-visual",
          id: "persist",
          caption: "The compute changes, and the table stays",
        },
        {
          kind: "prose",
          body: [
            "The data remains available because the Delta table resides in persistent storage, independently of the compute resource.",
          ],
        },
        { kind: "prose", heading: "5. TRADE-OFFS: Engineering decisions", body: [] },
        {
          kind: "table",
          caption: "Benefits and risks",
          headers: ["Feature", "Benefit", "Engineering risk"],
          rows: [
            [
              "Compute-storage separation",
              "Independent scaling and resource utilization",
              "Network and storage I/O overhead",
            ],
            [
              "Serverless compute",
              "Reduced infrastructure management",
              "Less configuration control",
            ],
            ["Classic compute", "Greater infrastructure control", "Additional maintenance"],
            ["Multiple workspaces", "Environment isolation", "Administrative complexity"],
            [
              "Centralized governance",
              "Consistent access management",
              "Incorrect permissions can block workloads",
            ],
          ],
        },
        {
          kind: "prose",
          body: [
            "The architecture provides flexibility, but engineers must still make decisions about compute sizing, networking, security and operational costs.",
          ],
        },
        {
          kind: "prose",
          heading: "6. PRACTICE: Your turn",
          body: ["Use your Databricks workspace for these tasks."],
        },
        {
          kind: "list",
          heading: "Tasks",
          items: [
            "Create a DataFrame containing five employee records.",
            "Save it as a Delta table named `architecture_employees`.",
            "Inspect its metadata using `DESCRIBE DETAIL`.",
            "Disconnect and reconnect compute.",
            "Verify that the table and its records remain available.",
          ],
        },
        {
          kind: "databricks-notebook",
          heading: "Solve it in Databricks",
          task: "The notebook has the worked example, one cell for each task and a check after it. A check prints PASS when the task is correct.",
          notebookPath: "/notebooks/databricks/01-04-databricks-platform-architecture.py",
        },
        {
          kind: "takeaways",
          items: [
            "Databricks separates workload management, compute, storage and governance.",
            "The `control plane` coordinates. The `compute plane` runs your code.",
            "`Classic compute` runs in your cloud environment. `Serverless compute` runs in an environment that Databricks manages.",
            "Committed data stays in cloud storage when compute stops.",
            "`Unity Catalog` governs access across connected workspaces.",
          ],
        },
        {
          kind: "quiz",
          questions: [
            {
              id: "databricks-databricks-architecture-control-plane-and-compute-plane-output",
              question:
                "You write 3 rows to architecture_sales, stop the compute, start it again and run SELECT *. What returns?",
              options: [
                "No rows",
                "The same 3 rows",
                "An error that the table does not exist",
                "Only the last row",
              ],
              correctIndex: 1,
              explanation: "The committed table is in storage, not in the compute.",
            },
            {
              id: "databricks-databricks-architecture-control-plane-and-compute-plane-approach",
              question:
                "A team wants to run notebooks without configuring or maintaining clusters. What fits?",
              options: [
                "Classic compute",
                "Serverless compute",
                "A second workspace",
                "A larger storage account",
              ],
              correctIndex: 1,
              explanation: "Databricks manages the infrastructure for serverless compute.",
            },
            {
              id: "databricks-databricks-architecture-control-plane-and-compute-plane-query",
              question:
                "Which statement shows the format, location and number of files of a table?",
              options: [
                "DESCRIBE HISTORY architecture_sales;",
                "SHOW TABLES;",
                "DESCRIBE DETAIL architecture_sales;",
                "SELECT DETAIL FROM architecture_sales;",
              ],
              correctIndex: 2,
              explanation: "DESCRIBE DETAIL returns the table metadata.",
            },
            {
              id: "databricks-databricks-architecture-control-plane-and-compute-plane-pitfall",
              question: "What can happen if centralized permissions are set incorrectly?",
              options: [
                "Data moves to the control plane",
                "Workloads are blocked",
                "The table changes to CSV",
                "Compute scales down",
              ],
              correctIndex: 1,
              explanation:
                "A workload without the needed permission cannot read or write the data.",
            },
          ],
        },
      ],
    },
    {
      slug: "databricks-workspace-notebooks-sql-warehouses-and-git-folders",
      title: "Workspace, notebooks and Git folders",
      subtitle: "Organize, develop, run and version your code.",
      sections: [
        {
          kind: "prose",
          heading: "",
          body: [
            "A `Databricks` workspace is a collaborative cloud environment where data engineers, analysts and data scientists develop, execute and manage data workloads. `Notebooks` provide an interactive interface for writing and executing code, while `Git folders` integrate version control to support collaborative development, code reviews and deployment workflows.",
          ],
        },
        {
          kind: "image",
          src: workspaceImg,
          alt: "Diagram of a Databricks account with development, staging and production workspaces, a notebook whose cells run on attached compute, and a Git folder that pulls from and pushes to GitHub, followed by five hands-on steps",
          caption: "Organize, develop, execute and version your code",
        },
        {
          kind: "prose",
          heading: "1. WHY: More than running code",
          body: [
            "Data engineering requires more than executing code. Engineers must organize source files, collaborate with team members, track code changes and manage different development environments.",
            "`Databricks` provides three integrated capabilities:",
          ],
        },
        {
          kind: "list",
          items: [
            "**Workspace:** organizes development resources.",
            "**Notebooks:** support interactive development and execution.",
            "**Git folders:** provide source control and collaborative development.",
          ],
        },
        {
          kind: "prose",
          body: [
            "Together, these capabilities support the transition from experimental code to production-ready pipelines.",
          ],
        },
        {
          kind: "prose",
          heading: "2. INTUITION: A software development office",
          body: ["Imagine a software development office."],
        },
        {
          kind: "list",
          items: [
            "**Workspace, the office:** contains the tools, documents and resources that engineering teams need.",
            "**Notebook, the workbench:** where engineers write, execute, test and refine their code.",
            "**Git folder, the version-controlled archive:** keeps the code history and synchronizes changes with a remote repository.",
          ],
        },
        {
          kind: "databricks-visual",
          id: "office",
          caption: "A development office next to the Databricks workspace",
        },
        {
          kind: "prose",
          heading: "3. HOW: Inside the workspace",
          body: [
            "### Workspace",
            "A `workspace` organizes development assets such as notebooks, source files, Git folders, jobs and dashboards.",
            "A Databricks `account` can contain multiple workspaces. Organizations commonly separate development, staging and production environments.",
          ],
        },
        {
          kind: "databricks-visual",
          id: "workspaces",
          caption: "Example organization of Databricks workspaces and development assets",
        },
        {
          kind: "prose",
          body: [
            "### Notebooks",
            "A `notebook` is an interactive document that contains executable code cells, documentation and execution results.",
            "Notebooks separate development from execution. The notebook contains the instructions, while the attached `compute` resource executes them.",
            "`Databricks` supports cell-level language selection through `magic commands`.",
          ],
        },
        {
          kind: "table",
          caption: "Magic commands",
          headers: ["Magic command", "Purpose"],
          rows: [
            ["%python", "Execute Python code"],
            ["%sql", "Execute SQL queries"],
            ["%md", "Add Markdown documentation"],
            ["%scala", "Execute Scala on supported compute"],
            ["%r", "Execute R on supported compute"],
            ["%pip", "Install Python packages"],
            ["%run", "Execute another notebook on supported compute"],
          ],
        },
        {
          kind: "prose",
          body: [
            "Language and command availability depend on the selected compute environment.",
            "### Git folders",
            "`Git folders`, formerly known as Databricks Repos, connect workspace development assets to Git repositories. They support operations such as cloning, branching, committing, pulling and pushing changes.",
          ],
        },
        {
          kind: "databricks-visual",
          id: "git-flow",
          caption: "From a cloned repository to a merged change",
        },
        {
          kind: "callout",
          tone: "warn",
          title: "Important distinction",
          body: "Git tracks source code and supported development assets. It does not automatically version the contents of your Delta tables. `Delta Lake` provides its own data versioning mechanism.",
        },
        {
          kind: "prose",
          heading: "4. EXAMPLE: A sales notebook",
          body: ["**Step 1: Create the notebook.** In your Databricks workspace:"],
        },
        {
          kind: "list",
          items: [
            "Select **New → Notebook**.",
            "Name it `sales_analysis`.",
            "Select `Python` as the default language.",
            "Connect the notebook to available compute.",
          ],
        },
        {
          kind: "prose",
          body: ["**Step 2: Document it.**"],
        },
        {
          kind: "code",
          language: "markdown",
          caption: "Markdown cell",
          code: "%md\n# Retail Sales Analysis\n\nCalculate revenue by product using PySpark and SQL.",
        },
        {
          kind: "prose",
          body: ["**Step 3: Create the data.**"],
        },
        {
          kind: "code",
          language: "python",
          caption: "Python cell",
          code: 'data = [\n    (101, "Laptop", 1200),\n    (102, "Phone", 800),\n    (103, "Laptop", 1500)\n]\n\ndf = spark.createDataFrame(\n    data, ["order_id", "product", "amount"]\n)\n\ndf.createOrReplaceTempView("sales")',
        },
        {
          kind: "prose",
          body: ["**Step 4: Query it with SQL.**"],
        },
        {
          kind: "code",
          language: "sql",
          caption: "SQL cell",
          code: "%sql\nSELECT\n    product,\n    SUM(amount) AS total_revenue\nFROM sales\nGROUP BY product;",
        },
        {
          kind: "table",
          caption: "Expected output (2 rows)",
          headers: ["product", "total_revenue"],
          rows: [
            ["Laptop", "2700"],
            ["Phone", "800"],
          ],
        },
        {
          kind: "prose",
          body: [
            "The Python and SQL cells can work with the same `temporary view` within the same notebook Spark session.",
          ],
        },
        {
          kind: "databricks-visual",
          id: "notebook-cells",
          caption: "Cells send code to compute, and the results come back",
        },
        {
          kind: "prose",
          body: [
            "**Step 5: Version it with Git.** If Git integration is available in your workspace:",
          ],
        },
        {
          kind: "list",
          items: [
            "Configure your Git provider credentials.",
            "Select **New → Git folder**.",
            "Enter your GitHub repository URL.",
            "Create a branch named `feature/sales-analysis`.",
            "Create or copy your notebook into the Git folder.",
            "Commit and push your changes.",
          ],
        },
        {
          kind: "prose",
          body: [
            "If your GitHub workflow already uses `main`, `staging` and feature branches, you can apply the same branching strategy to Databricks projects.",
          ],
        },
        {
          kind: "prose",
          heading: "5. TRADE-OFFS: Engineering decisions",
          body: [],
        },
        {
          kind: "table",
          caption: "Benefits and risks",
          headers: ["Component", "Benefit", "Engineering risk"],
          rows: [
            ["Workspace", "Centralized collaboration", "Requires permission management"],
            [
              "Notebooks",
              "Rapid experimentation and debugging",
              "Hidden state and out-of-order cell execution",
            ],
            [
              "Git folders",
              "Version control and collaboration",
              "Merge conflicts and branch management",
            ],
            [
              "Python source files",
              "Reusability and testability",
              "Less interactive than notebooks",
            ],
            [
              "Multiple workspaces",
              "Environment isolation",
              "Additional administrative complexity",
            ],
          ],
        },
        {
          kind: "callout",
          tone: "info",
          title: "Best practice",
          body: "Use notebooks for exploration and interactive development. Move reusable business logic into `Python` modules and maintain production code in `Git`.",
        },
        {
          kind: "prose",
          heading: "6. PRACTICE: Your turn",
          body: ["Create a notebook named `employee_analysis`."],
        },
        {
          kind: "list",
          heading: "Tasks",
          items: [
            "Add a Markdown cell describing its purpose.",
            "Create a DataFrame containing five employee records with employee ID, department and salary.",
            "Register it as a temporary view.",
            "Use a SQL cell to calculate the average salary per department.",
            "If Git integration is available, commit the notebook to a feature branch.",
          ],
        },
        {
          kind: "databricks-notebook",
          heading: "Solve it in Databricks",
          task: "The notebook has the worked example, one cell for each task and a check after each task that can be checked. A check prints PASS when the task is correct.",
          notebookPath: "/notebooks/databricks/01-05-workspace-notebooks-and-git-folders.py",
        },
        {
          kind: "takeaways",
          items: [
            "A `workspace` organizes notebooks, source files, Git folders, jobs and dashboards.",
            "A notebook holds the instructions. The attached `compute` executes them.",
            "`Magic commands` select the language of one cell.",
            "`Git folders` version your code, not the contents of your Delta tables.",
            "Explore in notebooks. Move reusable logic into Python modules and keep it in Git.",
          ],
        },
        {
          kind: "quiz",
          questions: [
            {
              id: "databricks-workspace-notebooks-sql-warehouses-and-git-folders-output",
              question:
                "The sales view has Laptop 1200, Phone 800 and Laptop 1500. You group by product and sum amount. How many rows return?",
              options: ["1", "2", "3", "4"],
              correctIndex: 1,
              explanation: "There are two products: Laptop (2700) and Phone (800).",
            },
            {
              id: "databricks-workspace-notebooks-sql-warehouses-and-git-folders-approach",
              question:
                "Several notebooks need the same cleaning logic, and the team wants to test it. What fits?",
              options: [
                "Copy the cell into each notebook",
                "Move it into a Python module kept in Git",
                "Put it in a Markdown cell",
                "Create one workspace for each notebook",
              ],
              correctIndex: 1,
              explanation: "Source files are easier to reuse and test.",
            },
            {
              id: "databricks-workspace-notebooks-sql-warehouses-and-git-folders-query",
              question:
                "In a notebook whose default language is Python, which cell runs a SQL query?",
              options: [
                "A cell that starts with %md",
                "A cell that starts with %sql",
                "A cell that starts with %pip",
                "A cell that starts with %run",
              ],
              correctIndex: 1,
              explanation: "`%sql` sets the language of that cell to SQL.",
            },
            {
              id: "databricks-workspace-notebooks-sql-warehouses-and-git-folders-compute",
              question:
                "A notebook is open but no compute is attached. What happens when you want to run a cell?",
              options: [
                "The browser runs the code",
                "The code cannot run until compute is attached",
                "GitHub runs the code",
                "The control plane stores the result as a table",
              ],
              correctIndex: 1,
              explanation: "The notebook contains the instructions. Compute executes them.",
            },
            {
              id: "databricks-workspace-notebooks-sql-warehouses-and-git-folders-pitfall",
              question:
                "A bad job overwrote rows in a Delta table. What do you use to see the earlier versions of the data?",
              options: [
                "The Git commit history",
                "Delta Lake table history",
                "The notebook name",
                "A new feature branch",
              ],
              correctIndex: 1,
              explanation: "Git versions code. `Delta Lake` versions table data.",
            },
          ],
        },
      ],
    },
    {
      slug: "databricks-compute-resources-compute-types-and-databricks-runtime",
      title: "Compute types and Databricks Runtime",
      subtitle: "Choose the right compute for the workload.",
      sections: [
        {
          kind: "prose",
          heading: "",
          body: [
            "`Databricks` compute refers to the computing resources used to execute data engineering, analytics and machine learning workloads. Databricks provides different compute types based on workload characteristics, scalability and infrastructure requirements.",
            "`Databricks Runtime` (DBR) is an optimized software environment that includes `Apache Spark`, `Delta Lake` support, programming language environments, libraries and performance enhancements required to execute these workloads.",
          ],
        },
        {
          kind: "image",
          src: computeImg,
          alt: "Diagram comparing classic all-purpose compute to a car, classic jobs compute to a truck, serverless compute to a taxi and a SQL warehouse to a train, with the driver and worker layout of classic compute, the layers of Databricks Runtime and one sum run in PySpark and SQL",
          caption: "Choose the right compute for the workload",
        },
        {
          kind: "prose",
          heading: "1. WHY: One size does not fit every workload",
          body: [
            "Different data workloads have different resource requirements. An engineer experimenting with a notebook, an automated ETL pipeline processing millions of records and a business analyst executing SQL queries do not necessarily require the same computing environment.",
            "Using identical compute resources for every workload can introduce unnecessary costs, resource contention and performance bottlenecks.",
            "`Databricks` provides specialized compute options to balance performance, scalability, cost and operational complexity.",
          ],
        },
        {
          kind: "prose",
          heading: "2. INTUITION: A transportation company",
          body: [
            "Imagine a transportation company that selects different vehicles based on its requirements.",
          ],
        },
        {
          kind: "list",
          items: [
            "**All-purpose compute, a personal car:** available for interactive, flexible and repeated use.",
            "**Jobs compute, a delivery truck:** allocated to perform a specific scheduled operation.",
            "**Serverless compute, a taxi service:** available on demand without managing the vehicle.",
            "**SQL warehouse, a specialized train:** optimized for a particular class of workloads.",
          ],
        },
        {
          kind: "prose",
          body: [
            "Compute represents the vehicle. `Databricks Runtime` represents the software environment that enables the vehicle to perform its work.",
          ],
        },
        {
          kind: "prose",
          heading: "3. HOW: Compute types and the runtime",
          body: ["### Compute types"],
        },
        {
          kind: "list",
          items: [
            "**Classic all-purpose compute:** designed primarily for interactive development, exploration and debugging. Engineers can configure and reuse compute resources across notebook sessions.",
            "**Classic jobs compute:** designed for automated workloads. Databricks provisions compute for a job run or its tasks and terminates that compute when it is no longer required by the run.",
            "**Serverless compute:** Databricks manages infrastructure provisioning, scaling and maintenance. It supports notebooks, jobs and pipelines, subject to workload compatibility.",
            "**SQL warehouse:** a specialized compute resource optimized for SQL queries, analytical workloads and business intelligence. It supports serverless, pro and classic deployment options.",
          ],
        },
        {
          kind: "prose",
          body: ["### Inside classic compute"],
        },
        {
          kind: "table",
          caption: "Compute settings",
          headers: ["Parameter", "Responsibility"],
          rows: [
            ["Driver node", "Coordinates Spark execution"],
            ["Worker nodes", "Host executors that process data"],
            ["Node type", "Determines CPU and memory capacity"],
            ["Autoscaling", "Adjusts the number of workers within configured limits"],
            ["Auto-termination", "Stops idle all-purpose compute"],
            ["Access mode", "Determines how users can securely use compute"],
            ["Runtime version", "Determines the execution environment and supported features"],
          ],
        },
        {
          kind: "databricks-visual",
          id: "cluster",
          caption: "A driver, its workers, autoscaling and auto-termination",
        },
        {
          kind: "prose",
          body: [
            "Driver, executor and distributed execution mechanics will be covered in Module 2.",
            "### Databricks Runtime",
          ],
        },
        {
          kind: "table",
          caption: "Runtime layers, from top to bottom",
          headers: ["Layer", "What it provides"],
          rows: [
            ["Databricks optimizations", "Performance and platform integrations"],
            ["Apache Spark + Delta Lake", "Distributed processing and transactional tables"],
            ["Languages and libraries", "Python, Scala, Java, R and packages"],
            ["System environment", "Operating system and dependencies"],
            ["Underlying compute infrastructure", "CPU, memory and network"],
          ],
        },
        {
          kind: "table",
          caption: "Runtime variants",
          headers: ["Runtime", "Purpose"],
          rows: [
            ["Standard Databricks Runtime", "General data processing and engineering"],
            ["LTS Runtime", "Long-term support and production stability"],
            ["Databricks Runtime ML", "Preconfigured machine learning environment"],
          ],
        },
        {
          kind: "prose",
          body: [
            "For example, `Databricks Runtime` 17.3 LTS includes `Apache Spark` 4.0.0. DBR and Apache Spark have independent version numbers.",
            "`Serverless compute` differs because Databricks manages the underlying runtime. For serverless notebooks and jobs, `environment versions` help control Python and library compatibility.",
          ],
        },
        {
          kind: "prose",
          heading: "4. EXAMPLE: The same result on different compute",
          body: [
            "**Step 1: Inspect your environment.** Create a Python notebook and connect it to available compute.",
          ],
        },
        {
          kind: "code",
          language: "python",
          caption: "Python cell",
          code: 'import sys\n\nprint("Python Version:", sys.version)\nprint("Spark Version:", spark.version)',
        },
        {
          kind: "prose",
          body: [
            "The output depends on your selected execution environment.",
            "**Step 2: Run a PySpark aggregation.**",
          ],
        },
        {
          kind: "code",
          language: "python",
          caption: "Python cell",
          code: 'from pyspark.sql.functions import sum\n\ndf = spark.range(1, 100001)\n\ndf.agg(\n    sum("id").alias("total")\n).show()',
        },
        {
          kind: "prose",
          body: [
            "**Step 3: Run the same work in SQL.** Use a SQL notebook cell, or the SQL Editor connected to a `SQL warehouse`.",
          ],
        },
        {
          kind: "code",
          language: "sql",
          caption: "SQL cell",
          code: "%sql\nSELECT SUM(id) AS total\nFROM range(1, 100001);",
        },
        {
          kind: "table",
          caption: "Expected output (1 row)",
          headers: ["total"],
          rows: [["5000050000"]],
        },
        {
          kind: "prose",
          body: [
            "Both approaches produce the same result, but they can execute using different compute resources.",
            "If you use `Databricks Free Edition`, perform the serverless exercises. Classic compute configurations require a suitable paid workspace or trial.",
          ],
        },
        {
          kind: "databricks-visual",
          id: "same-sum",
          caption: "One calculation, two kinds of compute",
        },
        {
          kind: "prose",
          heading: "5. TRADE-OFFS: Engineering decisions",
          body: [],
        },
        {
          kind: "table",
          caption: "Benefits and limits",
          headers: ["Compute type", "Suitable workload", "Limitation"],
          rows: [
            ["Classic all-purpose", "Interactive development", "Idle compute costs"],
            [
              "Classic jobs",
              "Automated jobs requiring custom configurations",
              "Provisioning overhead",
            ],
            [
              "Serverless",
              "Interactive development and supported automated workloads",
              "Restricted infrastructure customization",
            ],
            [
              "SQL warehouse",
              "SQL analytics and BI dashboards",
              "Not a general-purpose Python execution environment",
            ],
          ],
        },
        {
          kind: "table",
          caption: "Which one do you choose?",
          headers: ["Your situation", "Compute"],
          rows: [
            ["Developing and debugging a notebook", "Serverless notebook compute"],
            ["Running a scheduled ETL pipeline", "Serverless jobs compute"],
            ["Requiring custom infrastructure settings", "Classic compute"],
            ["Executing SQL analytics and BI queries", "SQL warehouse"],
          ],
        },
        {
          kind: "callout",
          tone: "info",
          title: "How to choose",
          body: "Select compute based on workload compatibility, performance requirements, infrastructure control and total execution cost.",
        },
        {
          kind: "prose",
          heading: "6. PRACTICE: Your turn",
          body: ["Consider a retail organization with four workloads:"],
        },
        {
          kind: "list",
          heading: "Workloads",
          items: [
            "A data engineer developing a PySpark pipeline.",
            "An automated ETL pipeline running every night.",
            "A Power BI dashboard displaying sales metrics.",
            "A workload requiring customized infrastructure and networking.",
          ],
        },
        {
          kind: "list",
          heading: "Tasks",
          items: [
            "Select an appropriate compute type for each workload.",
            "Explain the reason for each selection.",
            "Inspect the Python and Spark versions in your notebook.",
            "Execute a PySpark aggregation and its equivalent SQL query.",
          ],
        },
        {
          kind: "databricks-notebook",
          heading: "Solve it in Databricks",
          task: "The notebook has the worked example, one cell for each task and a check after each task. A check prints PASS when the task is correct.",
          notebookPath: "/notebooks/databricks/01-06-compute-types-and-databricks-runtime.py",
        },
        {
          kind: "takeaways",
          items: [
            "Compute runs your workload. `Databricks Runtime` is the software environment on that compute.",
            "Use all-purpose compute for interactive work and jobs compute for automated runs.",
            "With `serverless compute`, Databricks manages the infrastructure.",
            "A `SQL warehouse` is for SQL analytics and BI, not general Python code.",
            "DBR and Apache Spark have independent version numbers.",
          ],
        },
        {
          kind: "quiz",
          questions: [
            {
              id: "databricks-compute-resources-compute-types-and-databricks-runtime-output",
              question: "What does `SELECT SUM(id) AS total FROM range(1, 5)` return?",
              options: ["15", "10", "5 rows", "4 rows"],
              correctIndex: 1,
              explanation:
                "`range(1, 5)` gives 1, 2, 3 and 4. The end value is not included, and the sum is one row.",
            },
            {
              id: "databricks-compute-resources-compute-types-and-databricks-runtime-approach",
              question: "A Power BI dashboard runs SQL queries all day. Which compute fits best?",
              options: [
                "Classic jobs compute",
                "SQL warehouse",
                "Classic all-purpose compute",
                "Databricks Runtime ML",
              ],
              correctIndex: 1,
              explanation: "A SQL warehouse is optimized for SQL analytics and BI.",
            },
            {
              id: "databricks-compute-resources-compute-types-and-databricks-runtime-query",
              question: "Which line prints the Spark version of the current session?",
              options: [
                "print(sys.version)",
                "print(spark.version)",
                "print(spark.sql.version)",
                "print(dbr.version)",
              ],
              correctIndex: 1,
              explanation:
                "`spark.version` is the Spark version. `sys.version` is the Python version.",
            },
            {
              id: "databricks-compute-resources-compute-types-and-databricks-runtime-runtime",
              question: "What is Databricks Runtime?",
              options: [
                "A type of virtual machine",
                "The software environment that runs on the compute",
                "A cloud storage account",
                "A job scheduler",
              ],
              correctIndex: 1,
              explanation:
                "It includes Spark, Delta Lake support, libraries and performance improvements.",
            },
            {
              id: "databricks-compute-resources-compute-types-and-databricks-runtime-pitfall",
              question:
                "A team leaves classic all-purpose compute running without auto-termination. What is the main risk?",
              options: [
                "Tables are deleted",
                "They pay for idle compute",
                "The runtime version changes",
                "SQL stops working",
              ],
              correctIndex: 1,
              explanation: "Idle compute still costs money.",
            },
          ],
        },
      ],
    },
    {
      slug: "databricks-unity-catalog-and-sql-warehouses",
      title: "Unity Catalog and SQL warehouses",
      subtitle: "Govern data centrally and query it with independent compute.",
      sections: [
        {
          kind: "prose",
          body: [
            "`Unity Catalog` is a centralized governance layer in Databricks that manages access control, metadata, data discovery, auditing and lineage for data and AI assets across workspaces.",
            "A `SQL warehouse` is a specialized compute resource that executes SQL queries for data exploration, analytics, reporting and business intelligence. `Unity Catalog` governs access to the data, while SQL warehouses provide the computational resources to process it.",
          ],
        },
        {
          kind: "image",
          src: catalogImg,
          alt: "Unity Catalog governance across workspaces, the catalog hierarchy, SQL query execution and a hands-on retail sales example",
          caption: "Govern data centrally. Query it with independent compute.",
        },
        {
          kind: "prose",
          heading: "1. WHY: Shared data needs one set of rules",
          body: [
            "In large organizations, multiple teams access shared datasets. Without centralized governance, engineers must manage permissions independently across different environments. This creates security risks, inconsistent access policies and administrative overhead.",
            "Databricks addresses these problems through two complementary components:",
          ],
        },
        {
          kind: "list",
          heading: "Two components",
          items: [
            "`Unity Catalog`: Centralizes data governance and access management.",
            "`SQL warehouses`: Provide independently scalable compute for SQL workloads.",
          ],
        },
        {
          kind: "prose",
          body: [
            "This separation allows organizations to govern data consistently without restricting teams to a single compute environment.",
          ],
        },
        {
          kind: "prose",
          heading: "2. INTUITION: A university library",
          body: ["Imagine a university library."],
        },
        {
          kind: "list",
          heading: "The parts of the library",
          items: [
            "**Library catalog:** Organizes books and maintains their information.",
            "**Librarian:** Determines who can access restricted books.",
            "**Reading rooms:** Provide resources for students to use the books.",
            "**Bookshelves:** Store the actual books.",
          ],
        },
        {
          kind: "prose",
          body: [
            "`Unity Catalog` acts as the catalog and librarian. SQL warehouses act as the reading rooms, while `cloud object storage` maintains the actual data.",
            "Multiple reading rooms can access the same collection of books without maintaining separate copies.",
          ],
        },
        {
          kind: "databricks-visual",
          id: "library",
          caption: "The library on one side, Databricks on the other",
        },
        {
          kind: "prose",
          heading: "3. HOW: Names, permissions and compute",
          body: [
            "### The three-level namespace",
            "`Unity Catalog` organizes data assets through a hierarchical structure. A full table name has three parts, `catalog.schema.table`. For example, `retail.sales.orders`.",
          ],
        },
        {
          kind: "table",
          caption: "The hierarchy",
          headers: ["Component", "Responsibility", "Example"],
          rows: [
            ["Metastore", "Top-level container for governance metadata", "One for the region"],
            [
              "Catalog",
              "Organizes data by business domain, project or environment",
              "retail, finance",
            ],
            ["Schema", "Groups related tables, views, volumes and functions", "sales, inventory"],
            ["Table", "Represents structured data", "orders, products"],
            ["Volume", "Provides governed access to non-tabular files", "Images, PDF files"],
          ],
        },
        {
          kind: "prose",
          body: [
            "The three-level namespace uniquely identifies data objects within a `metastore`.",
            "### SQL warehouses",
            "A `SQL warehouse` provides compute resources optimized for SQL workloads. You can use it through the `SQL Editor`, dashboards and external BI tools.",
            "### What happens when you run a query",
          ],
        },
        {
          kind: "list",
          heading: "SQL query execution",
          items: [
            "**Submit:** You send a SQL query from the workspace.",
            "**Authorize:** The warehouse resolves the table name and checks your access through `Unity Catalog`.",
            "**Process:** The authorized compute reads and processes data from cloud storage.",
            "**Return:** The `SQL warehouse` returns the results to you.",
          ],
        },
        {
          kind: "databricks-visual",
          id: "uc-query",
          caption: "One query, from submit to result",
        },
        {
          kind: "prose",
          body: [
            "To read a `Unity Catalog` table, you generally need the following privileges. You also need permission to use the `SQL warehouse`.",
          ],
        },
        {
          kind: "table",
          caption: "Privileges needed to read one table",
          headers: ["Privilege", "Granted on", "Lets you"],
          rows: [
            ["CAN USE", "SQL warehouse", "Run queries on the compute"],
            ["USE CATALOG", "Catalog", "Reach objects inside the catalog"],
            ["USE SCHEMA", "Schema", "Reach objects inside the schema"],
            ["SELECT", "Table", "Read the rows"],
          ],
        },
        {
          kind: "callout",
          tone: "warn",
          title: "Compute access is not data access",
          body: "Permission to use a `SQL warehouse` does not automatically grant permission to read a table.",
        },
        {
          kind: "prose",
          heading: "4. EXAMPLE: Create and query a sales table",
          body: [
            "A retail engineer wants to create a sales table and allow analysts to query it.",
            "Open the `SQL Editor`, connect to an available `SQL warehouse` and select a writable catalog and schema.",
            "**Step 1: Identify the current namespace.**",
          ],
        },
        {
          kind: "code",
          language: "sql",
          caption: "SQL Editor",
          code: "SELECT current_catalog(), current_schema();",
        },
        {
          kind: "prose",
          body: [
            "**Step 2: Create a Delta table.** Use a new table name if this learning table already exists.",
          ],
        },
        {
          kind: "code",
          language: "sql",
          caption: "SQL Editor",
          code: "CREATE TABLE lesson17_sales\nUSING DELTA\nAS\nSELECT * FROM VALUES\n    (101, 'Laptop', 1200),\n    (102, 'Phone', 800),\n    (103, 'Laptop', 1500)\nAS sales(order_id, product, amount);",
        },
        { kind: "prose", body: ["**Step 3: Execute an analytical query.**"] },
        {
          kind: "code",
          language: "sql",
          caption: "SQL Editor",
          code: "SELECT\n    product,\n    SUM(amount) AS total_sales\nFROM lesson17_sales\nGROUP BY product\nORDER BY product;",
        },
        {
          kind: "databricks-visual",
          id: "sales-total",
          caption: "Three order rows become two totals",
        },
        {
          kind: "table",
          caption: "Expected output (2 rows)",
          headers: ["product", "total_sales"],
          rows: [
            ["Laptop", "2700"],
            ["Phone", "800"],
          ],
        },
        {
          kind: "prose",
          body: [
            "**Step 4: Inspect the table in Catalog Explorer.** Open your catalog and schema, then select `lesson17_sales`. Explore its columns, metadata and permissions.",
            "`Unity Catalog` manages the governance of the table, the `SQL warehouse` executes the query, and `cloud object storage` maintains the persisted `Delta` table.",
          ],
        },
        { kind: "prose", heading: "5. TRADE-OFFS: Benefits and risks", body: [] },
        {
          kind: "table",
          caption: "What you gain and what can go wrong",
          headers: ["Feature", "Benefit", "Engineering risk"],
          rows: [
            [
              "Centralized governance",
              "Consistent access policies",
              "Incorrect permissions can block workloads",
            ],
            [
              "Three-level namespace",
              "Structured data organization",
              "Requires careful catalog and schema design",
            ],
            [
              "SQL warehouses",
              "Scalable SQL execution",
              "Inefficient queries can increase compute costs",
            ],
            [
              "Privilege inheritance",
              "Simplified permission management",
              "Broad privileges can expose sensitive data",
            ],
            [
              "Independent compute",
              "Multiple teams can access shared data",
              "Concurrent workloads can increase costs",
            ],
          ],
        },
        {
          kind: "prose",
          heading: "6. PRACTICE: Your turn",
          body: ["Use your Databricks workspace."],
        },
        {
          kind: "list",
          heading: "Tasks",
          items: [
            "Identify your current catalog and schema.",
            "Create a `Delta` table named `lesson17_employees` with five employee records that contain employee ID, name, department and salary.",
            "Calculate the average salary for each department.",
            "Locate the table in `Catalog Explorer` and inspect its permissions.",
          ],
        },
        {
          kind: "databricks-notebook",
          heading: "Solve it in Databricks",
          task: "The notebook has the worked example, one cell for each task and a check after each task. A check prints PASS when the task is correct.",
          notebookPath: "/notebooks/databricks/01-07-unity-catalog-and-sql-warehouses.py",
        },
        {
          kind: "takeaways",
          items: [
            "`Unity Catalog` governs the data. A `SQL warehouse` runs the SQL.",
            "A full table name is `catalog.schema.table`.",
            "To read a table you generally need `USE CATALOG`, `USE SCHEMA` and `SELECT`.",
            "Permission to use compute does not grant permission to read data.",
            "Grants are inherited by the objects inside, so keep broad grants rare.",
          ],
        },
        {
          kind: "quiz",
          questions: [
            {
              id: "databricks-unity-catalog-and-sql-warehouses-output",
              question:
                "`lesson17_sales` has 3 rows: two Laptop orders and one Phone order. How many rows does `GROUP BY product` return?",
              options: ["1", "2", "3", "5"],
              correctIndex: 1,
              explanation: "There is one row for each product: Laptop and Phone.",
            },
            {
              id: "databricks-unity-catalog-and-sql-warehouses-approach",
              question:
                "An analyst has `CAN USE` on a SQL warehouse but cannot read `retail.sales.orders`. What is missing?",
              options: [
                "A larger warehouse",
                "Privileges on the catalog, schema and table",
                "A Python notebook",
                "A second copy of the table",
              ],
              correctIndex: 1,
              explanation:
                "Compute access does not grant data access. The analyst needs `USE CATALOG`, `USE SCHEMA` and `SELECT`.",
            },
            {
              id: "databricks-unity-catalog-and-sql-warehouses-query",
              question:
                "Which query uses the three-level namespace correctly for the `orders` table in the `sales` schema of the `retail` catalog?",
              options: [
                "SELECT * FROM sales.retail.orders",
                "SELECT * FROM retail.sales.orders",
                "SELECT * FROM orders.sales.retail",
                "SELECT * FROM retail.orders.sales",
              ],
              correctIndex: 1,
              explanation: "The order is catalog, schema, table.",
            },
            {
              id: "databricks-unity-catalog-and-sql-warehouses-component",
              question: "Which component executes a SQL query?",
              options: ["Metastore", "Catalog", "SQL warehouse", "Cloud object storage"],
              correctIndex: 2,
              explanation:
                "The warehouse is the compute. The metastore holds metadata and storage holds the data.",
            },
            {
              id: "databricks-unity-catalog-and-sql-warehouses-pitfall",
              question:
                "A team grants `SELECT` on a whole catalog to a large group. What is the main risk?",
              options: [
                "The warehouse stops working",
                "The group can read sensitive tables inside that catalog",
                "The tables are copied to each workspace",
                "Table names become two-level",
              ],
              correctIndex: 1,
              explanation: "Privileges are inherited by the schemas and tables inside the catalog.",
            },
          ],
        },
      ],
    },
    {
      slug: "databricks-fundamentals-final-quiz",
      title: "Databricks Fundamentals: Final Quiz",
      subtitle:
        "20 questions on the seven lessons of this module. Answer at least 16 correctly to pass.",
      sections: [{ kind: "quiz", questions: fundamentalsFinalQuiz, isFinalQuiz: true }],
    },
    {
      slug: "databricks-fundamentals-cheatsheet",
      title: "Databricks Fundamentals: Cheatsheet",
      subtitle: "The whole module on one page.",
      sections: [{ kind: "cheatsheet", cheatsheetId: "fundamentals" }],
    },
  ],
};
