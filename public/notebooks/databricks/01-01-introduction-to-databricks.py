# Databricks notebook source
# MAGIC %md
# MAGIC # 1.1 Introduction to Databricks
# MAGIC Run the worked example in order. Then solve the practice tasks. Run the check below each task.
# MAGIC
# MAGIC **Note:** this notebook creates a schema named `databricks_course` and saves its tables there.
# MAGIC It overwrites `sales_summary` and `category_revenue` in that schema.

# COMMAND ----------

# MAGIC %md
# MAGIC ## Worked example: revenue by product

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

# COMMAND ----------

from pyspark.sql.functions import sum

result = df.groupBy("product").agg(
    sum("amount").alias("total_revenue")
)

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

result.write.format("delta") \
    .mode("overwrite") \
    .saveAsTable("sales_summary")

# COMMAND ----------

# MAGIC %sql
# MAGIC SELECT * FROM sales_summary;

# COMMAND ----------

# MAGIC %md
# MAGIC ## Practice: revenue by category
# MAGIC A retail company wants to calculate its total sales revenue by category and store the results
# MAGIC in a Delta table.

# COMMAND ----------

data = [
    (101, "Laptop", "Electronics", 1200),
    (102, "Phone", "Electronics", 800),
    (103, "Shirt", "Clothing", 50),
    (104, "Jeans", "Clothing", 80),
    (105, "Tablet", "Electronics", 400),
    (106, "Shoes", "Footwear", 100)
]

columns = ["order_id", "product", "category", "amount"]

# COMMAND ----------

# Run this cell once. It defines the helper that the checks use.
EXPECTED = [("Clothing", 130), ("Electronics", 2400), ("Footwear", 100)]


def check_totals(answer, name):
    assert answer is not None, f"{name} is still None. Complete the task cell and run it."
    assert answer.columns == ["category", "total_revenue"], (
        f"{name} must have the columns category and total_revenue, in that order. "
        f"Found {answer.columns}."
    )
    actual = sorted((row["category"], row["total_revenue"]) for row in answer.collect())
    assert actual == EXPECTED, f"{name}: expected {EXPECTED}, found {actual}."

# COMMAND ----------

# MAGIC %md
# MAGIC ### Task 1: Create a Spark DataFrame
# MAGIC Create `orders_df` from `data` and `columns`.

# COMMAND ----------

orders_df = None  # Write your code here.

# COMMAND ----------

assert orders_df is not None, "orders_df is still None. Complete the task cell and run it."
assert orders_df.columns == columns, f"Expected the columns {columns}, found {orders_df.columns}."
assert orders_df.count() == 6, f"Expected 6 rows, found {orders_df.count()}."
print("PASS: Task 1")

# COMMAND ----------

# MAGIC %md
# MAGIC ### Task 2: Calculate total revenue for each category with PySpark
# MAGIC Create `category_df` with the columns `category` and `total_revenue`.

# COMMAND ----------

category_df = None  # Write your code here.

# COMMAND ----------

check_totals(category_df, "category_df")
print("PASS: Task 2")

# COMMAND ----------

# MAGIC %md
# MAGIC ### Task 3: Save the result in a Delta table named `category_revenue`

# COMMAND ----------

# Write your code here.

# COMMAND ----------

assert spark.catalog.tableExists("category_revenue"), "The table category_revenue does not exist."
table_format = spark.sql("DESCRIBE DETAIL category_revenue").first()["format"]
assert table_format == "delta", f"Expected a Delta table, found {table_format}."
check_totals(spark.table("category_revenue"), "category_revenue")
print("PASS: Task 3")

# COMMAND ----------

# MAGIC %md
# MAGIC ### Task 4: Query the Delta table with Spark SQL
# MAGIC Use `spark.sql(...)` and store the result in `sql_result`. Select `category` and `total_revenue`.

# COMMAND ----------

sql_result = None  # Write your code here.

# COMMAND ----------

check_totals(sql_result, "sql_result")
print("PASS: Task 4")
print("All tasks passed.")
