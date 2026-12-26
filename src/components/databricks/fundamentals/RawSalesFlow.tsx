import { FlowPlayer, type Item, type Kind, type Panel, type Scene } from "./FlowPlayer";

const item = (id: string, text: string, kind: Kind): Item => ({ id, text, kind });

const ROWS = [
  item("r1", "101 Laptop 1200", "sky"),
  item("r2", "102 Phone 800", "amber"),
  item("r3", "103 Laptop 1500", "sky"),
  item("r4", "104 Phone 900", "amber"),
];
const TABLE = ROWS.map((r) => item(`t${r.id}`, r.text, r.kind));
const VERSION = [item("v0", "version 0: table written", "violet")];

const memory = (df: Item[], table: Item[], log: Item[]): Panel[] => [
  { id: "df", title: "df (in the cluster)", items: df, empty: "not created" },
  { id: "tbl", title: "Delta table: raw_sales", items: table, empty: "does not exist" },
  { id: "log", title: "transaction log", items: log, empty: "no history" },
];

const scene: Scene = {
  eyebrow: "Watch it run",
  title: "Raw orders on a lakehouse",
  file: "01-02-architectures.py",
  code: [
    "df = spark.⟦cd:createDataFrame⟧(",
    '    data, ["order_id", "product", "amount"])',
    "",
    'df.write.format("delta") \\',
    '    .mode("overwrite") \\',
    '    .⟦sv:saveAsTable⟧("raw_sales")',
    "",
    "%sql",
    "SELECT product, COUNT(*), SUM(amount)",
    "FROM ⟦q:raw_sales⟧ GROUP BY product;",
    "",
    "%sql DESCRIBE HISTORY ⟦h:raw_sales⟧;",
  ],
  steps: [
    {
      label: "Create",
      active: [0, 1],
      note: "createDataFrame turns the order records into a DataFrame. Nothing is stored in a table yet.",
      panels: memory(ROWS, [], []),
      flights: ROWS.map((r, i) => ({
        from: "cd",
        to: r.id,
        text: r.text,
        kind: r.kind,
        at: 0.2 + i * 0.25,
      })),
    },
    {
      label: "Store",
      active: [3, 4, 5],
      note: "The rows are written as a Delta table. The transaction log records the write as a new version.",
      panels: memory(ROWS, TABLE, VERSION),
      flights: [
        ...ROWS.map((r, i) => ({
          from: r.id,
          to: `t${r.id}`,
          text: r.text,
          kind: r.kind,
          at: 0.2 + i * 0.2,
        })),
        { from: "sv", to: "v0", text: "commit", kind: "violet" as const, at: 1.3 },
      ],
    },
    {
      label: "Analyze",
      active: [7, 8, 9],
      note: "SQL reads the same table and returns one row for each product.",
      panels: memory(ROWS, TABLE, VERSION),
      flights: [
        { from: "q", to: "tbl", text: "GROUP BY", kind: "violet", at: 0.2 },
        { from: "tr1", to: "out1", text: "Laptop", kind: "sky", at: 1.1 },
        { from: "tr2", to: "out2", text: "Phone", kind: "amber", at: 1.5 },
      ],
      out: ["product | orders | revenue", "Laptop  | 2      | 2700", "Phone   | 2      | 1700"],
    },
    {
      label: "History",
      active: [11],
      note: "DESCRIBE HISTORY reads the transaction log and lists the recorded operations and versions.",
      panels: memory(ROWS, TABLE, VERSION),
      flights: [
        { from: "h", to: "log", text: "DESCRIBE HISTORY", kind: "violet", at: 0.2 },
        { from: "v0", to: "out1", text: "version 0", kind: "violet", at: 1.1 },
      ],
      out: ["version | operation", "0       | table write"],
    },
  ],
};

export const RawSalesFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={scene} caption={caption} />
);
