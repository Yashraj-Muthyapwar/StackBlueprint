# Databricks notebook source
# MAGIC %md
# MAGIC # 1.6 Compute types and Databricks Runtime
# MAGIC Run the worked example in order. Then solve the practice tasks. Run the check below each task.
# MAGIC
# MAGIC **Note:** this notebook does not create or overwrite any table. On Databricks Free Edition, use serverless compute.
# COMMAND ----------

import sys

print("Python Version:", sys.version)
print("Spark Version:", spark.version)
# COMMAND ----------

from pyspark.sql.functions import sum

df = spark.range(1, 100001)

df.agg(
    sum("id").alias("total")
).show()
# COMMAND ----------

# MAGIC %sql
# MAGIC SELECT SUM(id) AS total
# MAGIC FROM range(1, 100001);
# COMMAND ----------

# MAGIC %md
# MAGIC ## Practice: a retail organization
# MAGIC 1. `development`: a data engineer developing a PySpark pipeline.
# MAGIC 2. `nightly_etl`: an automated ETL pipeline running every night.
# MAGIC 3. `dashboard`: a Power BI dashboard displaying sales metrics.
# MAGIC 4. `custom_network`: a workload requiring customized infrastructure and networking.
# MAGIC
# MAGIC ### Tasks 1 and 2: Select a compute type and explain why
# MAGIC Use one of these names: `serverless notebook`, `serverless jobs`, `classic all-purpose`,
# MAGIC `classic jobs`, `sql warehouse`. Write one sentence for each reason.
# COMMAND ----------

choices = {
    "development": "",
    "nightly_etl": "",
    "dashboard": "",
    "custom_network": "",
}

reasons = {
    "development": "",
    "nightly_etl": "",
    "dashboard": "",
    "custom_network": "",
}
# COMMAND ----------

accepted = {
    "development": {"serverless notebook", "classic all-purpose"},
    "nightly_etl": {"serverless jobs", "classic jobs"},
    "dashboard": {"sql warehouse"},
    "custom_network": {"classic jobs", "classic all-purpose"},
}
for workload, options in accepted.items():
    answer = choices[workload].strip().lower()
    assert answer in options, f"{workload}: '{choices[workload]}' is not a good fit. Think again."
print("PASS: Task 1")
for workload, reason in reasons.items():
    assert len(reason.split()) >= 4, f"{workload}: write a short sentence that explains your choice."
print("PASS: Task 2")
# COMMAND ----------

# MAGIC %md
# MAGIC ### Task 3: Inspect the versions
# MAGIC Store the Python version text in `python_version` and the Spark version in `spark_version`.
# COMMAND ----------

python_version = None  # Write your code here.
spark_version = None  # Write your code here.
# COMMAND ----------

assert python_version == sys.version, "python_version must hold sys.version."
assert spark_version == spark.version, "spark_version must hold spark.version."
print("PASS: Task 3")
# COMMAND ----------

# MAGIC %md
# MAGIC ### Task 4: Add the numbers 1 to 1,000 in PySpark and in SQL
# MAGIC First, create `py_df` in PySpark with one column named `total`.
# MAGIC Then replace the SQL query below so that it returns the same column.
# COMMAND ----------

py_df = None  # Write your code here.
# COMMAND ----------

# MAGIC %sql
# MAGIC SELECT 'replace this query' AS todo;
# COMMAND ----------

# Databricks stores the result of the last SQL cell in _sqldf.
assert py_df is not None, "py_df is still None. Complete the PySpark cell and run it."
assert py_df.columns == ["total"], f"py_df needs one column named total. Found {py_df.columns}."
assert py_df.first()["total"] == 500500, "The PySpark total is not correct."
assert "_sqldf" in globals(), "Run the SQL cell above first."
assert _sqldf.columns == ["total"], f"The SQL result needs one column named total. Found {_sqldf.columns}."
assert _sqldf.first()["total"] == 500500, "The SQL total is not correct."
print("PASS: Task 4")
print("All checks passed.")
