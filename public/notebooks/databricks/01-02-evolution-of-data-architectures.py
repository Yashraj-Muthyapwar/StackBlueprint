# Databricks notebook source
# MAGIC %md
# MAGIC # 1.2 Evolution of Data Architectures
# MAGIC Run the worked example in order. Then solve the practice tasks. Run the check below each task.
# MAGIC
# MAGIC **Note:** this notebook creates a schema named `databricks_course` and saves its tables there.
# MAGIC It overwrites `raw_sales` and `healthcare_billing` in that schema.
# COMMAND ----------

# Find a schema where your account can create tables. The names differ between
# workspaces, so this cell looks for one instead of assuming it.
def use_course_schema():
    current = spark.sql("SELECT current_catalog()").first()[0]
    found = [row[0] for row in spark.sql("SHOW CATALOGS").collect()]
    catalogs = [current, "workspace", "main", *found]
    # Try Unity Catalog first and the legacy hive_metastore last.
    catalogs = sorted(dict.fromkeys(catalogs), key=lambda name: name == "hive_metastore")

    error = None
    for catalog in catalogs:
        if catalog in ("system", "samples"):
            continue
        schema = f"`{catalog}`.`databricks_course`"
        try:
            spark.sql(f"CREATE SCHEMA IF NOT EXISTS {schema}")
            spark.sql(f"CREATE TABLE IF NOT EXISTS {schema}.`write_check` (id INT)")
            spark.sql(f"DROP TABLE {schema}.`write_check`")
            spark.sql(f"USE {schema}")
            print(f"Your tables will be saved in {catalog}.databricks_course")
            return
        except Exception as problem:
            error = problem

    raise RuntimeError(
        "No catalog allows you to create tables. Ask your workspace admin for a schema, "
        f'then run spark.sql("USE <catalog>.<schema>"). Last error: {error}'
    )


use_course_schema()
# COMMAND ----------

# MAGIC %md
# MAGIC ## Worked example: retail orders on a lakehouse
# COMMAND ----------

data = [
    (101, "Laptop", 1200),
    (102, "Phone", 800),
    (103, "Laptop", 1500),
    (104, "Phone", 900)
]

df = spark.createDataFrame(
    data, ["order_id", "product", "amount"]
)

df.show()
# COMMAND ----------

df.write.format("delta") \
    .mode("overwrite") \
    .saveAsTable("raw_sales")
# COMMAND ----------

# MAGIC %sql
# MAGIC SELECT
# MAGIC     product,
# MAGIC     COUNT(*) AS total_orders,
# MAGIC     SUM(amount) AS total_revenue
# MAGIC FROM raw_sales
# MAGIC GROUP BY product;
# COMMAND ----------

# MAGIC %sql
# MAGIC DESCRIBE HISTORY raw_sales;
# COMMAND ----------

# MAGIC %md
# MAGIC ## Practice: treatment costs by department
# MAGIC A healthcare organization collects patient billing records and needs to analyze treatment costs by department.
# COMMAND ----------

data = [
    (101, "Cardiology", 1500),
    (102, "Neurology", 2200),
    (103, "Cardiology", 1800),
    (104, "Orthopedics", 900),
    (105, "Neurology", 1600)
]

columns = ["record_id", "department", "cost"]
# COMMAND ----------

# MAGIC %md
# MAGIC ### Task 1: Create a Spark DataFrame
# MAGIC Create `billing_df` from `data` and `columns`.
# COMMAND ----------

billing_df = None  # Write your code here.
# COMMAND ----------

assert billing_df is not None, "billing_df is still None. Complete the task cell and run it."
assert billing_df.columns == columns, f"Expected the columns {columns}, found {billing_df.columns}."
assert billing_df.count() == 5, f"Expected 5 rows, found {billing_df.count()}."
print("PASS: Task 1")
# COMMAND ----------

# MAGIC %md
# MAGIC ### Task 2: Store the records in a Delta table named `healthcare_billing`
# COMMAND ----------

# Write your code here.
# COMMAND ----------

assert spark.catalog.tableExists("healthcare_billing"), "The table healthcare_billing does not exist."
table_format = spark.sql("DESCRIBE DETAIL healthcare_billing").first()["format"]
assert table_format == "delta", f"Expected a Delta table, found {table_format}."
assert spark.table("healthcare_billing").count() == 5, "healthcare_billing must have 5 rows."
print("PASS: Task 2")
# COMMAND ----------

# MAGIC %md
# MAGIC ### Task 3: Total cost and number of records per department
# MAGIC Use `spark.sql(...)` and store the result in `summary_df`.
# MAGIC The columns must be `department`, `total_records` and `total_cost`.
# COMMAND ----------

summary_df = None  # Write your code here.
# COMMAND ----------

assert summary_df is not None, "summary_df is still None. Complete the task cell and run it."
assert summary_df.columns == ["department", "total_records", "total_cost"], (
    f"Expected the columns department, total_records, total_cost. Found {summary_df.columns}."
)
EXPECTED = [("Cardiology", 2, 3300), ("Neurology", 2, 3800), ("Orthopedics", 1, 900)]
actual = sorted(
    (row["department"], row["total_records"], row["total_cost"]) for row in summary_df.collect()
)
assert actual == EXPECTED, f"Expected {EXPECTED}, found {actual}."
print("PASS: Task 3")
# COMMAND ----------

# MAGIC %md
# MAGIC ### Task 4: Inspect the Delta table history
# MAGIC Store the history of `healthcare_billing` in `history_df`.
# COMMAND ----------

history_df = None  # Write your code here.
# COMMAND ----------

assert history_df is not None, "history_df is still None. Complete the task cell and run it."
assert {"version", "operation"} <= set(history_df.columns), "history_df must be the table history."
assert history_df.count() >= 1, "The history is empty."
print("PASS: Task 4")
print("All tasks passed.")
