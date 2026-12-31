# Databricks notebook source
# MAGIC %md
# MAGIC # 1.5 Workspace, notebooks and Git folders
# MAGIC Run the worked example in order. Then solve the practice tasks. Run the check below each task.
# MAGIC
# MAGIC **Note:** this notebook uses temporary views only. It does not create or overwrite any table.
# COMMAND ----------

# MAGIC %md
# MAGIC # Retail Sales Analysis
# MAGIC
# MAGIC Calculate revenue by product using PySpark and SQL.
# COMMAND ----------

data = [
    (101, "Laptop", 1200),
    (102, "Phone", 800),
    (103, "Laptop", 1500)
]

df = spark.createDataFrame(
    data, ["order_id", "product", "amount"]
)

df.createOrReplaceTempView("sales")
# COMMAND ----------

# MAGIC %sql
# MAGIC SELECT
# MAGIC     product,
# MAGIC     SUM(amount) AS total_revenue
# MAGIC FROM sales
# MAGIC GROUP BY product;
# COMMAND ----------

# MAGIC %md
# MAGIC ## Practice: employee analysis
# COMMAND ----------

# MAGIC %md
# MAGIC ### Task 1: Describe the purpose
# MAGIC Add a new Markdown cell below this one that says what your analysis does. This task has no check.
# COMMAND ----------

# MAGIC %md
# MAGIC ### Task 2: Create a DataFrame with five employees
# MAGIC Create `employees_df` with the columns `employee_id`, `department` and `salary`.
# COMMAND ----------

employees_df = None  # Write your code here.
# COMMAND ----------

assert employees_df is not None, "employees_df is still None. Complete the task cell and run it."
assert employees_df.columns == ["employee_id", "department", "salary"], (
    f"Expected the columns employee_id, department, salary. Found {employees_df.columns}."
)
assert employees_df.count() == 5, f"Expected 5 rows, found {employees_df.count()}."
print("PASS: Task 2")
# COMMAND ----------

# MAGIC %md
# MAGIC ### Task 3: Register a temporary view named `employees`
# COMMAND ----------

# Write your code here.
# COMMAND ----------

assert any(t.name == "employees" and t.isTemporary for t in spark.catalog.listTables()), (
    "There is no temporary view named employees."
)
assert spark.table("employees").count() == 5, "The view employees must have 5 rows."
print("PASS: Task 3")
# COMMAND ----------

# MAGIC %md
# MAGIC ### Task 4: Average salary per department
# MAGIC Replace the query below. Return the columns `department` and `avg_salary`.
# MAGIC Run the SQL cell, then run the check right after it.
# COMMAND ----------

# MAGIC %sql
# MAGIC SELECT 'replace this query' AS todo;
# COMMAND ----------

# Databricks stores the result of the last SQL cell in _sqldf.
assert "_sqldf" in globals(), "Run the SQL cell above first."
assert _sqldf.columns == ["department", "avg_salary"], (
    f"Expected the columns department, avg_salary. Found {_sqldf.columns}."
)
expected = {
    row["department"]: row["value"]
    for row in spark.sql(
        "SELECT department, AVG(salary) AS value FROM employees GROUP BY department"
    ).collect()
}
actual = {row["department"]: row["avg_salary"] for row in _sqldf.collect()}
assert _sqldf.count() == len(expected), "Return one row for each department."
assert all(
    name in actual and abs(float(actual[name]) - float(value)) < 0.01
    for name, value in expected.items()
), "The averages are not correct."
print("PASS: Task 4")
# COMMAND ----------

# MAGIC %md
# MAGIC ### Task 5: Commit to a feature branch
# MAGIC If Git integration is available, move this notebook into a Git folder, create a feature branch,
# MAGIC then commit and push. This task has no check.
