import { runnerImport } from "vite";
import { PGlite } from "@electric-sql/pglite";
import assert from "node:assert/strict";
const load = async (file) =>
  (
    await runnerImport(process.cwd() + "/src/components/sql/journey/" + file + ".ts", {
      configFile: false,
      logLevel: "error",
      resolve: { tsconfigPaths: true },
    })
  ).module;
const { chapters, commitExample, searches } = await load("archive/chapters"),
  { stepsFor } = await load("archive/steps"),
  { withSamples } = await load("samples");
// Every step needs a later start than the one before it, and SQL that is really in the query.
for (const [i, chapter] of [...chapters, commitExample].entries()) {
  const steps = i < chapters.length ? stepsFor(i, false) : stepsFor(11, true);
  assert.equal(steps[0][0], 0, chapter.name);
  steps.forEach(([start, , ...sql], n) => {
    assert.ok(start < 1 && (!n || start > steps[n - 1][0]), chapter.name + " step " + (n + 1));
    assert.ok(sql.length, chapter.name + " step " + (n + 1));
    for (const part of sql) assert.ok(chapter.sql.includes(part), chapter.name + ": " + part);
  });
}
const db = new PGlite();
try {
  await db.exec("CREATE TEMP TABLE orders AS " + withSamples(["orders"], "SELECT * FROM orders"));
  for (const { name, sql, rows } of [...chapters, commitExample, ...searches]) {
    const tx = sql.startsWith("BEGIN");
    if (tx) await db.exec(sql);
    const result = (
      await db.query(
        tx
          ? "SELECT id,amount FROM orders WHERE id IN (101,102) ORDER BY id"
          : withSamples(["customers", "orders"], sql),
        [],
        { rowMode: "array" },
      )
    ).rows;
    assert.deepEqual(
      result.map((row) => row.map((v) => (v === null ? "NULL" : String(v)))),
      rows,
      name,
    );
    console.log(name, rows.length);
  }
} finally {
  await db.close();
}
