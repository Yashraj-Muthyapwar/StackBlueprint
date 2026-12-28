import { FlowPlayer, type Item, type Kind, type Panel, type Scene } from "./FlowPlayer";

const item = (id: string, text: string, kind: Kind = "plain"): Item => ({ id, text, kind });
const panel = (
  id: string,
  title: string,
  items: Item[],
  extra: Partial<Omit<Panel, "id" | "title" | "items">> = {},
): Panel => ({ id, title, items, ...extra });

/* How: what happens inside one run ------------------------------------------- */

const inside = (p: {
  plan?: Item[];
  catalog?: Item[];
  one?: Item[];
  two?: Item[];
  files?: Item[];
  log?: Item[];
}): Panel[] => [
  panel("driver", "Driver: the plan", p.plan ?? [], { span: 3, empty: "waiting" }),
  panel("uc", "Unity Catalog", p.catalog ?? [], { span: 3, empty: "waiting" }),
  panel("ex1", "Executor 1", p.one ?? [], { span: 3, empty: "idle" }),
  panel("ex2", "Executor 2", p.two ?? [], { span: 3, empty: "idle" }),
  panel("files", "Cloud storage: Parquet", p.files ?? [], { span: 3 }),
  panel("log", "Delta transaction log", p.log ?? [], { span: 3, empty: "no commit" }),
];

const PLAN = [item("s1", "stage 1: part sum", "violet"), item("s2", "stage 2: total", "violet")];
const OK = [item("ok", "✓ you may write", "mint")];
const FILE = [item("f", "part-0000.parquet", "amber")];

const internals: Scene = {
  eyebrow: "Inside one run",
  title: "Which component does what",
  file: "workspace notebook",
  code: [
    'result = df.⟦g:groupBy⟧("product").agg(',
    '    sum("amount").alias("total_revenue")',
    ")",
    'result.write.⟦w:saveAsTable⟧(⟦n:"sales_summary"⟧)',
  ],
  steps: [
    {
      label: "Run",
      active: [0, 1, 2, 3],
      note: "You run the cell in the workspace. The driver receives the code and builds a plan with two stages.",
      panels: inside({ plan: PLAN }),
      flights: [
        { from: "g", to: "s1", text: "groupBy", kind: "violet" },
        { from: "w", to: "s2", text: "write", kind: "violet", at: 0.4 },
      ],
    },
    {
      label: "Permission",
      active: [3],
      note: "Before any data moves, Unity Catalog checks that you are allowed to create the table sales_summary.",
      panels: inside({ plan: PLAN, catalog: OK }),
      flights: [{ from: "n", to: "ok", text: "sales_summary?", kind: "violet" }],
    },
    {
      label: "Split",
      active: [0],
      note: "Spark splits the work into tasks. Each executor takes part of the rows and works on them at the same time as the others.",
      panels: inside({
        plan: PLAN,
        catalog: OK,
        one: [item("a", "Laptop 1200", "sky"), item("b", "Phone 800", "amber")],
        two: [item("c", "Laptop 1500", "sky"), item("d", "Phone 900", "amber")],
      }),
      flights: [
        { from: "s1", to: "a", text: "task", kind: "violet", at: 0.2 },
        { from: "s1", to: "b", text: "task", kind: "violet", at: 0.3 },
        { from: "s1", to: "c", text: "task", kind: "violet", at: 0.5 },
        { from: "s1", to: "d", text: "task", kind: "violet", at: 0.6 },
      ],
    },
    {
      label: "Shuffle",
      active: [0, 1],
      note: "To total a product, all its rows must be on one executor. Spark moves them between executors. This move is called a shuffle.",
      panels: inside({
        plan: PLAN,
        catalog: OK,
        one: [item("a", "Laptop 1200", "sky"), item("c1", "Laptop 1500", "sky")],
        two: [item("b2", "Phone 800", "amber"), item("d", "Phone 900", "amber")],
      }),
      flights: [
        { from: "c", to: "c1", text: "Laptop 1500", kind: "sky", at: 0.3 },
        { from: "b", to: "b2", text: "Phone 800", kind: "amber", at: 0.3 },
      ],
    },
    {
      label: "Total",
      active: [1],
      note: "Each executor now adds up its own product.",
      panels: inside({
        plan: PLAN,
        catalog: OK,
        one: [item("lt", "Laptop = 2700", "mint")],
        two: [item("pt", "Phone = 1700", "mint")],
      }),
      flights: [
        { from: "a", to: "lt", text: "1200", kind: "sky", at: 0.2 },
        { from: "c1", to: "lt", text: "+ 1500", kind: "sky", at: 0.4 },
        { from: "b2", to: "pt", text: "800", kind: "amber", at: 0.2 },
        { from: "d", to: "pt", text: "+ 900", kind: "amber", at: 0.4 },
      ],
    },
    {
      label: "Write file",
      active: [3],
      note: "The results are written to a Parquet file in cloud storage. Readers cannot see it yet, because the log does not list it.",
      panels: inside({ plan: PLAN, catalog: OK, files: FILE }),
      flights: [
        { from: "lt", to: "f", text: "Laptop 2700", kind: "mint", at: 0.2 },
        { from: "pt", to: "f", text: "Phone 1700", kind: "mint", at: 0.6 },
      ],
    },
    {
      label: "Commit",
      active: [3],
      note: "Delta Lake adds one entry to the transaction log. Now the table exists for every reader, completely or not at all.",
      panels: inside({
        plan: PLAN,
        catalog: OK,
        files: FILE,
        log: [item("c0", "commit 0: add file", "mint")],
      }),
      flights: [{ from: "f", to: "c0", text: "add", kind: "mint" }],
    },
  ],
};

/* Example: the pipeline, line by line ----------------------------------------- */

const ROWS = [
  item("r1", "101 Laptop 1200", "sky"),
  item("r2", "102 Phone 800", "amber"),
  item("r3", "103 Laptop 1500", "sky"),
  item("r4", "104 Phone 900", "amber"),
];
const PLANNED = [item("plan", "group by product, sum amount", "violet")];
const TABLE = [item("tl", "Laptop | 2700", "mint"), item("tp", "Phone | 1700", "mint")];

const memory = (df: Item[], result: Item[], table: Item[]): Panel[] => [
  panel("df", "df (rows in the cluster)", df, { empty: "not created" }),
  panel("res", "result (a plan, not data yet)", result, { empty: "not defined" }),
  panel("tbl", "Delta table: sales_summary", table, { empty: "does not exist" }),
];

const etl: Scene = {
  eyebrow: "Watch it run",
  title: "Extract, transform, load, analyze",
  file: "01-introduction.py",
  code: [
    "data = [",
    '    ⟦d1:(101, "Laptop", 1200)⟧,',
    '    ⟦d2:(102, "Phone", 800)⟧,',
    '    ⟦d3:(103, "Laptop", 1500)⟧,',
    '    ⟦d4:(104, "Phone", 900)⟧',
    "]",
    "df = spark.⟦cd:createDataFrame⟧(",
    '    data, ["order_id", "product", "amount"])',
    "",
    'result = df.⟦gb:groupBy⟧("product").agg(',
    '    sum("amount").alias("total_revenue"))',
    "",
    'result.write.format("delta") \\',
    '    .mode("overwrite") \\',
    '    .⟦sv:saveAsTable⟧("sales_summary")',
    "",
    "%sql SELECT * FROM ⟦q:sales_summary⟧;",
  ],
  steps: [
    {
      label: "Extract",
      active: [0, 1, 2, 3, 4, 5, 6, 7],
      note: "createDataFrame turns the Python list into a DataFrame, a table of rows that Spark can split across the cluster.",
      panels: memory(ROWS, [], []),
      flights: ROWS.map((r, i) => ({
        from: `d${i + 1}`,
        to: r.id,
        text: r.text,
        kind: r.kind,
        at: 0.2 + i * 0.25,
      })),
    },
    {
      label: "Transform",
      active: [9, 10],
      note: "groupBy and agg only describe the calculation. Spark records a plan and waits, so no totals exist yet.",
      panels: memory(ROWS, PLANNED, []),
      flights: [{ from: "gb", to: "plan", text: "group and sum", kind: "violet" }],
    },
    {
      label: "Load",
      active: [12, 13, 14],
      note: "Writing needs real values, so Spark now runs the plan: rows with the same product are added together and saved as a Delta table.",
      panels: memory(ROWS, PLANNED, TABLE),
      flights: [
        { from: "r1", to: "tl", text: "1200", kind: "sky", at: 0.2 },
        { from: "r3", to: "tl", text: "+ 1500", kind: "sky", at: 0.5 },
        { from: "r2", to: "tp", text: "800", kind: "amber", at: 1.0 },
        { from: "r4", to: "tp", text: "+ 900", kind: "amber", at: 1.3 },
      ],
    },
    {
      label: "Analyze",
      active: [16],
      note: "SQL reads the same Delta table that PySpark wrote. No export or copy to a second system is needed.",
      panels: memory(ROWS, PLANNED, TABLE),
      flights: [
        { from: "q", to: "tbl", text: "SELECT *", kind: "violet", at: 0.2 },
        { from: "tl", to: "out1", text: "Laptop 2700", kind: "mint", at: 1.1 },
        { from: "tp", to: "out2", text: "Phone 1700", kind: "mint", at: 1.5 },
      ],
      out: ["product | total_revenue", "Laptop  | 2700", "Phone   | 1700"],
    },
  ],
};

export const InternalsFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={internals} caption={caption} />
);
export const EtlFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={etl} caption={caption} />
);
