# Databricks notebook source
# MAGIC %md
# MAGIC # 1.4 Databricks platform architecture
# MAGIC Run the worked example in order. Then solve the practice tasks. Run the check below each task.
# MAGIC
# MAGIC **Note:** this notebook creates a schema named `databricks_course` and saves its tables there.
# MAGIC It overwrites `architecture_sales` and `architecture_employees` in that schema.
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
# MAGIC ## Worked example: a table that outlives its compute
# COMMAND ----------

data = [
    (101, "Laptop", 1200),
    (102, "Phone", 800),
    (103, "Tablet", 400)
]

df = spark.createDataFrame(
    data, ["order_id", "product", "amount"]
)

df.write.format("delta") \
    .mode("overwrite") \
    .saveAsTable("architecture_sales")
# COMMAND ----------

# MAGIC %sql
# MAGIC DESCRIBE DETAIL architecture_sales;
# COMMAND ----------

# MAGIC %md
# MAGIC Now disconnect the notebook from compute, or stop the compute if your environment permits it.
# MAGIC Reconnect, **run the first code cell again** to select your schema, then run the query below.
# COMMAND ----------

# MAGIC %sql
# MAGIC SELECT * FROM architecture_sales;
# COMMAND ----------

# MAGIC %md
# MAGIC ## Practice: employee records
# COMMAND ----------

# MAGIC %md
# MAGIC ### Task 1: Create a DataFrame with five employee records
# MAGIC Create `employees_df` with the columns `employee_id`, `name` and `department`.
# COMMAND ----------

employees_df = None  # Write your code here.
# COMMAND ----------

assert employees_df is not None, "employees_df is still None. Complete the task cell and run it."
assert employees_df.columns == ["employee_id", "name", "department"], (
    f"Expected the columns employee_id, name, department. Found {employees_df.columns}."
)
assert employees_df.count() == 5, f"Expected 5 rows, found {employees_df.count()}."
print("PASS: Task 1")
# COMMAND ----------

# MAGIC %md
# MAGIC ### Task 2: Save it as a Delta table named `architecture_employees`
# COMMAND ----------

# Write your code here.
# COMMAND ----------

assert spark.catalog.tableExists("architecture_employees"), "The table architecture_employees does not exist."
assert spark.table("architecture_employees").count() == 5, "architecture_employees must have 5 rows."
print("PASS: Task 2")
# COMMAND ----------

# MAGIC %md
# MAGIC ### Task 3: Inspect the metadata
# MAGIC Store the result of `DESCRIBE DETAIL` in `detail_df`.
# COMMAND ----------

detail_df = None  # Write your code here.
# COMMAND ----------

assert detail_df is not None, "detail_df is still None. Complete the task cell and run it."
assert {"format", "numFiles", "sizeInBytes"} <= set(detail_df.columns), "Use DESCRIBE DETAIL."
assert detail_df.first()["format"] == "delta", "The table must use the Delta format."
print("PASS: Task 3")
# COMMAND ----------

# MAGIC %md
# MAGIC ### Task 4: Disconnect and reconnect compute
# MAGIC Do this now from the compute menu. Then **run the first code cell again** and continue below. Do not run Task 2 again.
# COMMAND ----------

# MAGIC %md
# MAGIC ### Task 5: Verify that the table and its records remain
# MAGIC Read the table into `after_df`.
# COMMAND ----------

after_df = None  # Write your code here.
# COMMAND ----------

assert after_df is not None, "after_df is still None. Complete the task cell and run it."
assert after_df.count() == 5, f"Expected 5 rows, found {after_df.count()}."
print("PASS: Task 5")
print("All checks passed.")
