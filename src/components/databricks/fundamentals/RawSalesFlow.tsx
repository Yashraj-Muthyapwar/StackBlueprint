import { useLayoutEffect, useRef } from "react";
import { FileCode2 } from "lucide-react";
import { motion } from "motion/react";
import { highlightSql } from "@/components/lesson/highlightSql";
import { highlightPython } from "@/components/transformers/CodeBlock";
import { FlowPlayer, type Scene, type StageState } from "./FlowPlayer";

const orders = [
  [101, "Laptop", 1200],
  [102, "Phone", 800],
  [103, "Laptop", 1500],
  [104, "Phone", 900],
] as const;

const cells = [
  {
    label: "Create",
    language: "Python",
    code: [
      "data = [",
      ...orders.map(([id, product, amount]) => `    (${id}, "${product}", ${amount}),`),
      "]",
      'df = spark.createDataFrame(data, ["order_id", "product", "amount"])',
      "df.show()",
    ],
    active: 7,
    note: "The sample DataFrame has four orders. df.show() evaluates it and prints the rows. No Delta table has been written yet.",
    result: "Standard output",
  },
  {
    label: "Store",
    language: "Python",
    code: [
      'df.write.format("delta") \\',
      '    .mode("overwrite") \\',
      '    .saveAsTable("raw_sales")',
    ],
    active: 2,
    note: "In the current writable schema, saveAsTable writes the DataFrame to raw_sales and commits a Delta version. Overwrite replaces existing table data.",
    result: "Table write",
  },
  {
    label: "Analyze",
    language: "SQL",
    code: [
      "%sql",
      "SELECT",
      "    product,",
      "    COUNT(*) AS total_orders,",
      "    SUM(amount) AS total_revenue",
      "FROM raw_sales",
      "GROUP BY product;",
    ],
    active: 6,
    note: "Spark SQL reads raw_sales. GROUP BY returns one row per product, with an order count and a revenue sum.",
    result: "SQL result",
    fields: ["product", "total_orders", "total_revenue"],
    rows: [
      ["Laptop", 2, 2700],
      ["Phone", 2, 1700],
    ],
  },
  {
    label: "History",
    language: "SQL",
    code: ["%sql", "DESCRIBE HISTORY raw_sales;"],
    active: 1,
    note: "DESCRIBE HISTORY returns the table's commits, newest first. The version and operation depend on the table's prior history and how the write was executed.",
    result: "Delta history · local run",
    fields: ["version", "operation"],
    rows: [[0, "CREATE OR REPLACE TABLE AS SELECT"]],
  },
] as const;

const resultNotes = [
  "Captured from df.show() on the sample data.",
  "saveAsTable writes raw_sales and returns no result set.",
  "The query returns two rows. Their order can vary without ORDER BY.",
  "Two columns captured from a fresh local Spark and Delta Lake run. Your workspace returns additional columns, such as timestamp, and may show a different operation or version.",
] as const;

const showOutput = [
  "+--------+-------+------+",
  "|order_id|product|amount|",
  "+--------+-------+------+",
  ...orders.map(
    ([id, product, amount]) =>
      `|${String(id).padStart(8)}|${product.padStart(7)}|${String(amount).padStart(6)}|`,
  ),
  "+--------+-------+------+",
].join("\n");

function NotebookStage({ at, still, live }: StageState & { at: number }) {
  const notebook = useRef<HTMLDivElement>(null);
  const activeCell = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const viewport = notebook.current;
    const cell = activeCell.current;
    if (!viewport || !cell) return;
    viewport.scrollTo({
      top: cell.offsetTop - 12,
      behavior: still ? "instant" : "smooth",
    });
  }, [at, still]);

  return (
    <div className="overflow-hidden rounded-xl border border-hairline bg-surface">
      <header className="flex items-center gap-2 border-b border-hairline bg-surface-2/55 px-4 py-3">
        <FileCode2 aria-hidden="true" className="size-4 shrink-0 text-mint" />
        <span className="text-sm font-semibold">Evolution of data architectures</span>
      </header>
      <div
        ref={notebook}
        role="region"
        aria-label="Notebook cells"
        tabIndex={0}
        className="relative h-[min(34rem,65svh)] min-h-72 space-y-5 overflow-y-auto overscroll-y-contain bg-background/45 p-3 outline-offset-[-2px] focus-visible:outline focus-visible:outline-mint sm:px-5"
      >
        {cells.map((cell, index) => {
          const selected = at === index;
          return (
            <div
              key={cell.label}
              className="last:min-h-[calc(max(18rem,min(34rem,65svh))_-_1.5rem)]"
            >
              <section
                ref={selected ? activeCell : undefined}
                aria-label={`Cell ${index + 1}: ${cell.label}`}
                aria-current={selected ? "step" : undefined}
                className={`min-w-0 overflow-hidden rounded-lg border bg-surface ${
                  selected ? "border-mint/60" : "border-hairline"
                }`}
              >
                <div className="flex items-center justify-between gap-2 border-b border-hairline px-3 py-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-muted-foreground">[{index + 1}]</span>
                    <h5 className="text-sm font-medium">{cell.label}</h5>
                  </div>
                  <span className="rounded border border-hairline bg-surface-2 px-2 py-0.5 font-mono text-xs text-muted-foreground">
                    {cell.language}
                  </span>
                </div>
                <pre className="overflow-x-auto bg-surface-2/45 py-2 font-mono text-xs leading-6 sm:text-sm">
                  <code>
                    {cell.code.map((line, lineIndex) => (
                      <span
                        key={lineIndex}
                        className={`block min-w-max border-l-2 px-2 ${
                          selected && lineIndex === cell.active
                            ? "border-mint bg-mint/10"
                            : "border-transparent"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="mr-3 inline-block w-4 select-none text-right text-muted-foreground"
                        >
                          {lineIndex + 1}
                        </span>
                        {line === "%sql" ? (
                          <strong className="text-violet">{line}</strong>
                        ) : cell.language === "SQL" ? (
                          highlightSql(line)
                        ) : (
                          highlightPython(line)
                        )}
                      </span>
                    ))}
                  </code>
                </pre>
                <section aria-label={cell.result} className="border-t border-hairline">
                  <div className="border-b border-hairline px-3 py-2 font-mono text-xs text-muted-foreground">
                    {cell.result}
                  </div>
                  <motion.div
                    key={selected && live && !still ? "active" : "rest"}
                    initial={selected && live && !still ? { opacity: 0.4 } : false}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.24 }}
                  >
                    {"rows" in cell ? <CellResult cell={cell} /> : null}
                    {index === 0 && (
                      <pre className="overflow-x-auto px-3 py-2 font-mono text-xs leading-5 sm:text-sm">
                        {showOutput}
                      </pre>
                    )}
                    <p className="px-3 py-2 text-xs leading-relaxed text-muted-foreground">
                      {resultNotes[index]}
                    </p>
                  </motion.div>
                </section>
                <p className="border-t border-hairline px-3 py-2.5 text-sm leading-5 text-muted-foreground">
                  {cell.note}
                </p>
              </section>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CellResult({ cell }: { cell: Extract<(typeof cells)[number], { rows: unknown }> }) {
  return (
    <div className="overflow-x-auto">
      <table aria-label={cell.result} className="w-full text-left text-xs sm:text-sm">
        <thead className="bg-surface-2/60 font-mono text-muted-foreground">
          <tr>
            {cell.fields.map((field) => (
              <th key={field} scope="col" className="px-3 py-2 font-medium">
                {field}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {cell.rows.map((row) => (
            <tr key={row[0]} className="border-t border-hairline">
              {row.map((value, index) => (
                <td key={cell.fields[index]} className="px-3 py-2 tabular-nums">
                  {value}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const scene: Scene = {
  eyebrow: "Watch it run",
  title: "Raw orders on a lakehouse",
  steps: cells.map(({ label }) => ({ label, note: "", panels: [] })),
  render: (at, state) => <NotebookStage at={at} {...state} />,
};

export function RawSalesFlow({ caption }: { caption: string }) {
  return <FlowPlayer scene={scene} caption={caption} />;
}
