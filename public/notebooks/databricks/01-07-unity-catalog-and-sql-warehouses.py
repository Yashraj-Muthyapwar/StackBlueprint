# Databricks notebook source
# MAGIC %md
# MAGIC # 1.7 Unity Catalog and SQL warehouses
# MAGIC Run the worked example in order. Then solve the practice tasks. Run the check below each task.
# MAGIC
# MAGIC **Note:** this notebook creates small tables in a `databricks_course` schema. It does not overwrite a table that exists.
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

# MAGIC %sql
# MAGIC SELECT current_catalog(), current_schema();
# COMMAND ----------

# MAGIC %sql
# MAGIC CREATE TABLE IF NOT EXISTS lesson17_sales
# MAGIC USING DELTA
# MAGIC AS
# MAGIC SELECT * FROM VALUES
# MAGIC     (101, 'Laptop', 1200),
# MAGIC     (102, 'Phone', 800),
# MAGIC     (103, 'Laptop', 1500)
# MAGIC AS sales(order_id, product, amount);
# COMMAND ----------

# MAGIC %sql
# MAGIC SELECT
# MAGIC     product,
# MAGIC     SUM(amount) AS total_sales
# MAGIC FROM lesson17_sales
# MAGIC GROUP BY product
# MAGIC ORDER BY product;
# COMMAND ----------

# MAGIC %md
# MAGIC ## Practice: employee salaries
# MAGIC ### Task 1: Identify your namespace
# MAGIC Store your current catalog name in `catalog` and your current schema name in `schema`.
# COMMAND ----------

catalog = None  # Write your code here.
schema = None  # Write your code here.
# COMMAND ----------

assert catalog == spark.sql("SELECT current_catalog()").first()[0], "catalog is not your current catalog."
assert schema == spark.sql("SELECT current_schema()").first()[0], "schema is not your current schema."
print("PASS: Task 1")
# COMMAND ----------

# MAGIC %md
# MAGIC ### Task 2: Create the table
# MAGIC Create a Delta table named `lesson17_employees` with the columns `employee_id`, `name`, `department` and `salary`, and these records:
# MAGIC
# MAGIC | employee_id | name | department | salary |
# MAGIC |---|---|---|---|
# MAGIC | 1 | Asha | Engineering | 120000 |
# MAGIC | 2 | Ben | Engineering | 100000 |
# MAGIC | 3 | Carla | Sales | 90000 |
# MAGIC | 4 | Dev | Sales | 70000 |
# MAGIC | 5 | Elena | Finance | 95000 |
# COMMAND ----------

# MAGIC %sql
# MAGIC SELECT 'replace this query with CREATE TABLE' AS todo;
# COMMAND ----------

assert spark.catalog.tableExists("lesson17_employees"), "lesson17_employees does not exist yet."
employees = spark.table("lesson17_employees")
assert employees.columns == ["employee_id", "name", "department", "salary"], f"Found columns {employees.columns}."
assert employees.count() == 5, f"The table needs 5 rows. Found {employees.count()}."
assert employees.agg({"salary": "sum"}).first()[0] == 475000, "Check the salary values."
print("PASS: Task 2")
# COMMAND ----------

# MAGIC %md
# MAGIC ### Task 3: Average salary for each department
# MAGIC Return the columns `department` and `avg_salary`.
# COMMAND ----------

# MAGIC %sql
# MAGIC SELECT 'replace this query' AS todo;
# COMMAND ----------

# Databricks stores the result of the last SQL cell in _sqldf.
assert "_sqldf" in globals(), "Run the SQL cell above first."
assert _sqldf.columns == ["department", "avg_salary"], f"Expected department and avg_salary. Found {_sqldf.columns}."
found = {row["department"]: float(row["avg_salary"]) for row in _sqldf.collect()}
assert found == {"Engineering": 110000.0, "Sales": 80000.0, "Finance": 95000.0}, f"The averages are not correct: {found}"
print("PASS: Task 3")
# COMMAND ----------

# MAGIC %md
# MAGIC ### Task 4: Find the table in Catalog Explorer
# MAGIC Open **Catalog**, find `lesson17_employees`, and look at its **Permissions** tab.
# MAGIC Then store the three-level name of the table in `full_name`.
# COMMAND ----------

full_name = None  # Write your code here.
# COMMAND ----------

expected = f"{catalog}.{schema}.lesson17_employees"
assert full_name == expected, "full_name must be catalog.schema.table for lesson17_employees."
print("PASS: Task 4")
print("All checks passed.")
# COMMAND ----------

# MAGIC %md
# MAGIC ## Reset (optional)
# MAGIC Remove the two tables of this lesson by running these statements in a new SQL cell:
# MAGIC
# MAGIC `DROP TABLE IF EXISTS lesson17_sales;`
# MAGIC
# MAGIC `DROP TABLE IF EXISTS lesson17_employees;`
