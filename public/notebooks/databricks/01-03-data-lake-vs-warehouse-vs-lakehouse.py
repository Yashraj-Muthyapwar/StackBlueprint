# Databricks notebook source
# MAGIC %md
# MAGIC # 1.3 Data lake vs data warehouse vs lakehouse
# MAGIC Run the worked example in order. Then solve the practice tasks. Run the check below each task.
# MAGIC
# MAGIC **Note:** this notebook creates a schema named `databricks_course` and saves its tables there.
# MAGIC It overwrites `lakehouse_orders` and `lakehouse_inventory` in that schema.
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
# MAGIC ## Worked example: raw orders to revenue
# COMMAND ----------

data = [
    '{"order_id": 101, "product": "Laptop", "amount": 1200}',
    '{"order_id": 102, "product": "Phone", "amount": 800}',
    '{"order_id": 103, "product": "Laptop", "amount": 1500}'
]

raw_df = spark.createDataFrame(
    [(record,) for record in data],
    ["raw_json"]
)

raw_df.show(truncate=False)
# COMMAND ----------

from pyspark.sql.functions import from_json, col

schema = """
    order_id INT,
    product STRING,
    amount INT
"""

df = raw_df.select(
    from_json(col("raw_json"), schema).alias("data")
).select("data.*")

df.show()
# COMMAND ----------

df.write.format("delta") \
    .mode("overwrite") \
    .saveAsTable("lakehouse_orders")
# COMMAND ----------

# MAGIC %sql
# MAGIC SELECT
# MAGIC     product,
# MAGIC     COUNT(*) AS total_orders,
# MAGIC     SUM(amount) AS total_revenue
# MAGIC FROM lakehouse_orders
# MAGIC GROUP BY product;
# COMMAND ----------

# MAGIC %md
# MAGIC ## Practice: inventory value by category
# MAGIC A retail organization receives raw inventory records.
# COMMAND ----------

data = [
    '{"id": 1, "category": "Electronics", "price": 500}',
    '{"id": 2, "category": "Clothing", "price": 100}',
    '{"id": 3, "category": "Electronics", "price": 800}',
    '{"id": 4, "category": "Clothing", "price": 150}'
]
# COMMAND ----------

# MAGIC %md
# MAGIC ### Task 1: Create a DataFrame of the raw JSON records
# MAGIC Create `raw_inventory_df` with one column named `raw_json`.
# COMMAND ----------

raw_inventory_df = None  # Write your code here.
# COMMAND ----------

assert raw_inventory_df is not None, "raw_inventory_df is still None. Complete the task cell and run it."
assert raw_inventory_df.columns == ["raw_json"], f"Expected the column raw_json, found {raw_inventory_df.columns}."
assert raw_inventory_df.count() == 4, f"Expected 4 rows, found {raw_inventory_df.count()}."
print("PASS: Task 1")
# COMMAND ----------

# MAGIC %md
# MAGIC ### Task 2: Define a schema and parse the JSON
# MAGIC Create `inventory_df` with the columns `id`, `category` and `price`.
# COMMAND ----------

inventory_df = None  # Write your code here.
# COMMAND ----------

assert inventory_df is not None, "inventory_df is still None. Complete the task cell and run it."
assert inventory_df.columns == ["id", "category", "price"], (
    f"Expected the columns id, category, price. Found {inventory_df.columns}."
)
assert sorted(row["price"] for row in inventory_df.collect()) == [100, 150, 500, 800], (
    "The prices are wrong. Check that price is an INT in your schema."
)
print("PASS: Task 2")
# COMMAND ----------

# MAGIC %md
# MAGIC ### Task 3: Store the records in a Delta table named `lakehouse_inventory`
# COMMAND ----------

# Write your code here.
# COMMAND ----------

assert spark.catalog.tableExists("lakehouse_inventory"), "The table lakehouse_inventory does not exist."
table_format = spark.sql("DESCRIBE DETAIL lakehouse_inventory").first()["format"]
assert table_format == "delta", f"Expected a Delta table, found {table_format}."
assert spark.table("lakehouse_inventory").count() == 4, "lakehouse_inventory must have 4 rows."
print("PASS: Task 3")
# COMMAND ----------

# MAGIC %md
# MAGIC ### Task 4: Total price by category
# MAGIC Use `spark.sql(...)` and store the result in `totals_df`.
# MAGIC The columns must be `category` and `total_price`.
# COMMAND ----------

totals_df = None  # Write your code here.
# COMMAND ----------

assert totals_df is not None, "totals_df is still None. Complete the task cell and run it."
assert totals_df.columns == ["category", "total_price"], (
    f"Expected the columns category, total_price. Found {totals_df.columns}."
)
actual = sorted((row["category"], row["total_price"]) for row in totals_df.collect())
assert actual == [("Clothing", 250), ("Electronics", 1300)], f"Unexpected totals: {actual}."
print("PASS: Task 4")
print("All tasks passed.")
