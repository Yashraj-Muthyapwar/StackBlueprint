import { FlowPlayer, type Item, type Kind, type Panel, type Scene } from "./FlowPlayer";

/*
 * The path data takes through a warehouse, a data lake and a lakehouse.
 * Each scene only lists what is new at every step: earlier values stay on screen.
 */

const item = (id: string, text: string, kind: Kind): Item => ({ id, text, kind });

/** A panel that stays empty until the step named in `at`. */
const panel = (
  at: number,
  now: number,
  id: string,
  title: string,
  items: Item[],
  span: Panel["span"] = 6,
): Panel => ({ id, title, span, row: true, empty: "waiting", items: now >= at ? items : [] });

const fly = (from: string, to: string, text: string, kind: Kind) => ({ from, to, text, kind });

/* ---------- warehouse ---------- */

const warehouse = (now: number) => [
  panel(0, now, "w-ext", "External data", [item("w-partner", "partner files", "sky")], 3),
  panel(
    0,
    now,
    "w-ops",
    "Operational data",
    [item("w-orders", "orders", "sky"), item("w-stock", "stock", "sky")],
    3,
  ),
  panel(1, now, "w-etl", "ETL: clean and reshape", [item("w-clean", "clean rows", "amber")]),
  panel(2, now, "w-wh", "Data warehouse", [
    item("w-fact", "fact_sales", "mint"),
    item("w-dim", "dim_product", "mint"),
  ]),
  panel(3, now, "w-use", "Consumers", [
    item("w-bi", "BI", "violet"),
    item("w-rep", "Reports", "violet"),
  ]),
];

const warehouseScene: Scene = {
  eyebrow: "Data warehouse",
  title: "Shape the data first, then query it",
  board: "warehouse flow",
  steps: [
    {
      label: "Sources",
      note: "Data starts in operational systems and external providers.",
      panels: warehouse(0),
    },
    {
      label: "ETL",
      note: "An ETL process extracts the data and gives it a defined structure.",
      panels: warehouse(1),
      flights: [
        fly("w-partner", "w-clean", "partner files", "sky"),
        fly("w-orders", "w-clean", "orders", "sky"),
        fly("w-stock", "w-clean", "stock", "sky"),
      ],
    },
    {
      label: "Load",
      note: "The structured rows are loaded into warehouse tables.",
      panels: warehouse(2),
      flights: [
        fly("w-clean", "w-fact", "sales rows", "amber"),
        fly("w-clean", "w-dim", "product rows", "amber"),
      ],
    },
    {
      label: "Serve",
      note: "Dashboards and reports query the prepared tables.",
      panels: warehouse(3),
      flights: [fly("w-fact", "w-bi", "totals", "mint"), fly("w-dim", "w-rep", "names", "mint")],
    },
  ],
};

/* ---------- data lake ---------- */

const lake = (now: number) => [
  panel(0, now, "l-src", "Sources", [
    item("l-table", "tables", "sky"),
    item("l-json", "JSON", "sky"),
    item("l-img", "images", "sky"),
    item("l-video", "video", "sky"),
    item("l-doc", "documents", "sky"),
  ]),
  panel(1, now, "l-lake", "Data lake: files in object storage", [
    item("l-f1", ".parquet", "plain"),
    item("l-f2", ".json", "plain"),
    item("l-f3", ".jpg", "plain"),
    item("l-f4", ".mp4", "plain"),
    item("l-f5", ".pdf", "plain"),
  ]),
  panel(2, now, "l-prep", "Data prep and validation", [item("l-p", "features", "amber")], 3),
  panel(3, now, "l-etl", "ETL", [item("l-e", "clean rows", "amber")], 3),
  panel(
    2,
    now,
    "l-ml",
    "Served from the lake",
    [item("l-ds", "data science", "violet"), item("l-mlm", "machine learning", "violet")],
    3,
  ),
  panel(
    3,
    now,
    "l-wh",
    "Separate systems",
    [item("l-rt", "real-time database", "mint"), item("l-w", "warehouse", "mint")],
    3,
  ),
  panel(4, now, "l-bi", "Business users", [
    item("l-rep", "Reports", "violet"),
    item("l-b", "BI", "violet"),
  ]),
];

const lakeScene: Scene = {
  eyebrow: "Data lake",
  title: "Store everything first, shape it later",
  board: "data lake flow",
  steps: [
    {
      label: "Sources",
      note: "Structured, semi-structured and unstructured data arrives.",
      panels: lake(0),
    },
    {
      label: "Store",
      note: "Every format is stored as files. No fixed table shape is required first.",
      panels: lake(1),
      flights: [
        fly("l-table", "l-f1", "tables", "sky"),
        fly("l-json", "l-f2", "JSON", "sky"),
        fly("l-img", "l-f3", "images", "sky"),
        fly("l-video", "l-f4", "video", "sky"),
        fly("l-doc", "l-f5", "documents", "sky"),
      ],
    },
    {
      label: "Prepare",
      note: "Data science and machine learning prepare and read the files directly.",
      panels: lake(2),
      flights: [
        fly("l-f2", "l-p", "read", "plain"),
        fly("l-p", "l-ds", "features", "amber"),
        fly("l-p", "l-mlm", "features", "amber"),
      ],
    },
    {
      label: "ETL",
      note: "Reporting needs more work: ETL copies data into a warehouse or a real-time database.",
      panels: lake(3),
      flights: [
        fly("l-f1", "l-e", "read", "plain"),
        fly("l-e", "l-w", "copy", "rose"),
        fly("l-e", "l-rt", "copy", "rose"),
      ],
    },
    {
      label: "Report",
      note: "BI and reports use the copies, so there are now several systems to maintain.",
      panels: lake(4),
      flights: [fly("l-w", "l-b", "totals", "mint"), fly("l-rt", "l-rep", "events", "mint")],
    },
  ],
};

/* ---------- lakehouse ---------- */

const lakehouse = (now: number) => [
  panel(0, now, "h-src", "Sources", [
    item("h-table", "tables", "sky"),
    item("h-json", "JSON", "sky"),
    item("h-media", "images and video", "sky"),
  ]),
  panel(1, now, "h-raw", "Data lake: files", [
    item("h-r1", "raw JSON", "plain"),
    item("h-r2", "media files", "plain"),
  ]),
  panel(2, now, "h-delta", "Delta tables, built by ETL in the same storage", [
    item("h-orders", "orders", "mint"),
    item("h-sales", "sales_summary", "mint"),
  ]),
  panel(3, now, "h-gov", "Metadata and governance: Unity Catalog", [
    item("h-perm", "permissions", "amber"),
    item("h-lin", "lineage", "amber"),
  ]),
  panel(4, now, "h-use", "One platform, many workloads", [
    item("h-stream", "streaming", "violet"),
    item("h-bi", "BI", "violet"),
    item("h-ds", "data science", "violet"),
    item("h-ml", "machine learning", "violet"),
  ]),
];

const lakehouseScene: Scene = {
  eyebrow: "Data lakehouse",
  title: "One storage layer with table management",
  board: "lakehouse flow",
  steps: [
    {
      label: "Sources",
      note: "The same mix of data arrives as for a data lake.",
      panels: lakehouse(0),
    },
    {
      label: "Store",
      note: "Raw data lands in cloud object storage.",
      panels: lakehouse(1),
      flights: [
        fly("h-table", "h-r1", "tables", "sky"),
        fly("h-json", "h-r1", "JSON", "sky"),
        fly("h-media", "h-r2", "media", "sky"),
      ],
    },
    {
      label: "Manage",
      note: "ETL writes Delta tables, which add transactions and versions to the files.",
      panels: lakehouse(2),
      flights: [
        fly("h-r1", "h-orders", "ETL", "amber"),
        fly("h-orders", "h-sales", "ETL", "amber"),
      ],
    },
    {
      label: "Govern",
      note: "Unity Catalog records who can use each table and where its data comes from.",
      panels: lakehouse(3),
      flights: [
        fly("h-orders", "h-perm", "orders", "mint"),
        fly("h-sales", "h-lin", "sales_summary", "mint"),
      ],
    },
    {
      label: "Serve",
      note: "Streaming, BI, data science and machine learning use the same governed data.",
      panels: lakehouse(4),
      flights: [
        fly("h-orders", "h-stream", "events", "mint"),
        fly("h-sales", "h-bi", "totals", "mint"),
        fly("h-orders", "h-ds", "rows", "mint"),
        fly("h-r2", "h-ml", "media", "plain"),
      ],
    },
  ],
};

export const WarehouseFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={warehouseScene} caption={caption} />
);
export const DataLakeFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={lakeScene} caption={caption} />
);
export const LakehouseTablesFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={lakehouseScene} caption={caption} />
);
