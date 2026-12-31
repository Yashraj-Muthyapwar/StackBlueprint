import { FlowPlayer, type Item, type Kind, type Panel, type Scene } from "./FlowPlayer";
import { Label, Move, Panel as Half } from "./InventoryStory";

/*
 * Lesson 1.7: the library analogy, one query through Unity Catalog and a SQL
 * warehouse, and the sales total.
 */

const MINT = "#34d399";
const SKY = "#38bdf8";
const VIOLET = "#a78bfa";
const AMBER = "#fbbf24";
const ROSE = "#fb7185";

/* ---------- the library analogy ---------- */

type Move = { still: boolean; live: boolean };

function Card({
  x,
  y,
  w,
  tone,
  text,
}: {
  x: number;
  y: number;
  w: number;
  tone: string;
  text: string;
}) {
  return (
    <g>
      <rect x={x - w / 2} y={y - 15} width={w} height="30" rx="7" fill="#111c33" stroke={tone} />
      <Label x={x} y={y + 4} size={10}>
        {text}
      </Label>
    </g>
  );
}

function Person({ x, y, tone }: { x: number; y: number; tone: string }) {
  return (
    <g fill="#0f172a" stroke={tone} strokeWidth="1.5">
      <circle cx={x} cy={y - 14} r="8" />
      <path d={`M${x - 13} ${y + 14} Q${x} ${y - 16} ${x + 13} ${y + 14} Z`} />
    </g>
  );
}

function Book({ tone }: { tone: string }) {
  return (
    <g>
      <rect x="-7" y="-12" width="14" height="24" rx="2" fill="#0f172a" stroke={tone} />
      <path d="M-3 -7 V7" stroke={tone} />
    </g>
  );
}

function Shelf({ x, y }: { x: number; y: number }) {
  return (
    <g>
      {[SKY, AMBER, VIOLET, MINT, SKY, AMBER].map((tone, i) => (
        <g key={i} transform={`translate(${x - 45 + i * 18} ${y})`}>
          <Book tone={tone} />
        </g>
      ))}
      <path d={`M${x - 60} ${y + 14} H${x + 60}`} stroke="#475569" strokeWidth="3" />
    </g>
  );
}

function Files({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} fill="#0f2233" stroke={SKY}>
      <path d="M-46 -12 V14 C-46 28 46 28 46 14 V-12" />
      <ellipse cx="0" cy="-12" rx="46" ry="9" />
    </g>
  );
}

function Library({ at, still, live }: Move & { at: number }) {
  const move = { still, live };
  if (at === 0) {
    return (
      <>
        <Person x={58} y={130} tone={AMBER} />
        <Card x={232} y={116} w={128} tone={VIOLET} text="library catalog" />
        <Move from={[86, 116]} to={[146, 116]} delay={0.4} {...move}>
          <rect x="-24" y="-10" width="48" height="20" rx="5" fill="#2a2113" stroke={AMBER} />
          <Label x={0} y={4} size={10}>
            title?
          </Label>
        </Move>
        <Shelf x={158} y={196} />
        <Label x={158} y={236} fill="#94a3b8">
          the catalog says which shelf
        </Label>
      </>
    );
  }
  if (at === 1) {
    return (
      <>
        <Person x={58} y={130} tone={AMBER} />
        <Person x={170} y={130} tone={ROSE} />
        <Label x={170} y={164} fill={ROSE} size={10}>
          librarian
        </Label>
        <Card x={256} y={128} w={84} tone={ROSE} text="restricted" />
        <Move from={[72, 90]} to={[136, 90]} delay={0.4} {...move}>
          <rect x="-28" y="-10" width="56" height="20" rx="5" fill="#10291f" stroke={MINT} />
          <Label x={0} y={4} size={10}>
            ID card
          </Label>
        </Move>
        <Label x={158} y={236} fill="#94a3b8">
          the librarian checks who you are
        </Label>
      </>
    );
  }
  return (
    <>
      <Card x={82} y={70} w={120} tone={MINT} text="reading room 1" />
      <Card x={234} y={70} w={120} tone={MINT} text="reading room 2" />
      <Person x={82} y={124} tone={AMBER} />
      <Person x={234} y={124} tone={AMBER} />
      {[82, 234].map((x, i) => (
        <Move key={x} from={[158, 184]} to={[x + 28, 128]} delay={0.3 + i * 0.3} {...move}>
          <Book tone={SKY} />
        </Move>
      ))}
      <Shelf x={158} y={196} />
      <Label x={158} y={236} fill="#94a3b8">
        two rooms, one set of shelves
      </Label>
    </>
  );
}

function Platform({ at, still, live }: Move & { at: number }) {
  const move = { still, live };
  if (at === 0) {
    return (
      <>
        <Card x={60} y={116} w={76} tone={AMBER} text="query" />
        <Card x={232} y={116} w={128} tone={VIOLET} text="Unity Catalog" />
        <Move from={[98, 116]} to={[136, 116]} delay={0.4} {...move}>
          <rect x="-34" y="-10" width="68" height="20" rx="5" fill="#2a2113" stroke={AMBER} />
          <Label x={0} y={4} size={9}>
            orders?
          </Label>
        </Move>
        <Card x={158} y={190} w={180} tone={SKY} text="retail.sales.orders" />
        <Label x={158} y={236} fill="#94a3b8">
          the name resolves to one table
        </Label>
      </>
    );
  }
  if (at === 1) {
    return (
      <>
        <Card x={60} y={128} w={76} tone={AMBER} text="analyst" />
        <Card x={172} y={128} w={112} tone={VIOLET} text="Unity Catalog" />
        <Card x={272} y={128} w={64} tone={ROSE} text="salary" />
        <Move from={[72, 90]} to={[136, 90]} delay={0.4} {...move}>
          <rect x="-30" y="-10" width="60" height="20" rx="5" fill="#10291f" stroke={MINT} />
          <Label x={0} y={4} size={10}>
            SELECT?
          </Label>
        </Move>
        <Label x={158} y={236} fill="#94a3b8">
          permissions are checked first
        </Label>
      </>
    );
  }
  return (
    <>
      <Card x={82} y={70} w={130} tone={MINT} text="SQL warehouse A" />
      <Card x={234} y={70} w={130} tone={MINT} text="SQL warehouse B" />
      {[82, 234].map((x, i) => (
        <Move key={x} from={[158, 180]} to={[x, 118]} delay={0.3 + i * 0.3} {...move}>
          <rect x="-24" y="-10" width="48" height="20" rx="5" fill="#0b1f3a" stroke={SKY} />
          <Label x={0} y={4} size={10}>
            rows
          </Label>
        </Move>
      ))}
      <Files x={158} y={188} />
      <Label x={158} y={236} fill="#94a3b8">
        two warehouses, one copy of data
      </Label>
    </>
  );
}

const PAIRS = [
  ["Library catalog", "Unity Catalog names"],
  ["Librarian", "Unity Catalog permissions"],
  ["Reading rooms and shelves", "Warehouses and storage"],
];

const libraryStep = (label: string, note: string) => ({ label, note, panels: [], ms: 5200 });

const libraryScene: Scene = {
  eyebrow: "The mental model",
  title: "A university library and Databricks",
  render: (at, { still, live, wide }) => (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-slate-950 p-2 shadow-lg">
      <svg
        viewBox={wide ? "0 0 636 254" : "0 0 316 510"}
        className="block h-auto w-full"
        role="img"
      >
        <title>{`${PAIRS[at][0]} compared with ${PAIRS[at][1]}`}</title>
        <Half title={PAIRS[at][0]} tone={AMBER}>
          <Library key={at} at={at} still={still} live={live} />
        </Half>
        <g transform={wide ? "translate(320 0)" : "translate(0 256)"}>
          <Half title={PAIRS[at][1]} tone={MINT}>
            <Platform key={at} at={at} still={still} live={live} />
          </Half>
        </g>
      </svg>
    </div>
  ),
  steps: [
    libraryStep(
      "Find",
      "The library catalog tells you where a book is. Unity Catalog turns a table name into one known table.",
    ),
    libraryStep(
      "Check",
      "The librarian decides who can open restricted books. Unity Catalog checks your privileges.",
    ),
    libraryStep(
      "Read",
      "Many reading rooms share the same shelves. Many SQL warehouses read the same stored data.",
    ),
  ],
};

/* ---------- one query ---------- */

const item = (id: string, text: string, kind: Kind): Item => ({ id, text, kind });
const panel = (
  id: string,
  title: string,
  items: Item[],
  empty = "empty",
  span: Panel["span"] = 6,
): Panel => ({ id, title, items, empty, span, row: true });
const fly = (from: string, to: string, text: string, kind: Kind) => ({ from, to, text, kind });

const sql = item("q-sql", "SELECT * FROM retail.sales.orders", "amber");
const names = [
  item("q-cat", "retail", "violet"),
  item("q-sch", "sales", "violet"),
  item("q-tab", "orders", "violet"),
];
const grants = [
  item("q-g1", "USE CATALOG ✓", "mint"),
  item("q-g2", "USE SCHEMA ✓", "mint"),
  item("q-g3", "SELECT ✓", "mint"),
];
const files = item("q-file", "Delta files of orders", "sky");
const rows = item("q-rows", "result rows", "mint");

const query = (you: Item[], warehouse: Item[], resolved: boolean, checked: boolean): Panel[] => [
  panel("q-you", "You: SQL Editor", you, "waiting"),
  panel("q-wh", "SQL warehouse: compute", warehouse, "idle"),
  panel("q-names", "Unity Catalog: catalog . schema . table", resolved ? names : [], "not asked"),
  panel("q-grants", "Unity Catalog: your privileges", checked ? grants : [], "not checked"),
  panel("q-store", "Cloud object storage", [files]),
];

const queryScene: Scene = {
  eyebrow: "How it works",
  title: "One query from submit to result",
  board: "databricks",
  steps: [
    {
      label: "Submit",
      note: "You send the query from the SQL Editor to a SQL warehouse.",
      panels: query([sql], [item("q-job", "query", "amber")], false, false),
      flights: [fly("q-sql", "q-job", "query", "amber")],
    },
    {
      label: "Resolve",
      note: "The warehouse resolves the three-part name through Unity Catalog.",
      panels: query([sql], [item("q-job", "query", "amber")], true, false),
      flights: [fly("q-job", "q-tab", "orders?", "amber")],
    },
    {
      label: "Authorize",
      note: "Unity Catalog checks your privileges before any data is read.",
      panels: query([sql], [item("q-job", "query", "amber")], true, true),
      flights: [fly("q-tab", "q-g3", "may read?", "violet")],
    },
    {
      label: "Process",
      note: "The warehouse reads the files and processes the data.",
      panels: query([sql], [rows], true, true),
      flights: [fly("q-file", "q-rows", "data", "sky")],
    },
    {
      label: "Return",
      note: "The warehouse returns the result to you.",
      panels: query([sql, item("q-res", "result rows", "mint")], [], true, true),
      flights: [fly("q-wh", "q-res", "result", "mint")],
    },
  ],
};

/* ---------- the sales total ---------- */

const code = [
  "SELECT",
  "    product,",
  "    ⟦sum:SUM⟧(amount) AS total_sales",
  "FROM ⟦from:lesson17_sales⟧",
  "GROUP BY ⟦by:product⟧",
  "ORDER BY product;",
];

const laptops = [item("t-1", "101 · 1200", "violet"), item("t-3", "103 · 1500", "violet")];
const phones = [item("t-2", "102 · 800", "sky")];
const groups = (laptop: Item[], phone: Item[]) => [
  panel("t-laptop", "Laptop rows", laptop, "not grouped", 3),
  panel("t-phone", "Phone rows", phone, "not grouped", 3),
];
const header = "product  total_sales";

const salesScene: Scene = {
  eyebrow: "The example",
  title: "Group the orders, then add them",
  file: "sales.sql",
  board: "SQL warehouse",
  code,
  steps: [
    {
      label: "Read",
      note: "The warehouse reads the three order rows from the table.",
      active: [3],
      panels: [panel("t-all", "lesson17_sales", [...laptops, ...phones], "empty")],
      flights: [fly("from", "t-1", "3 rows", "amber")],
    },
    {
      label: "Group",
      note: "Rows with the same product go into the same group.",
      active: [4],
      panels: groups(laptops, phones),
      flights: [fly("by", "t-1", "Laptop", "violet"), fly("by", "t-2", "Phone", "sky")],
    },
    {
      label: "Sum",
      note: "Each group becomes one row with its total. The rows are sorted by product.",
      active: [2, 5],
      panels: groups(laptops, phones),
      flights: [fly("t-3", "out1", "2700", "violet"), fly("t-2", "out2", "800", "sky")],
      out: [header, "Laptop   2700", "Phone    800"],
    },
  ],
};

export const LibraryFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={libraryScene} caption={caption} />
);
export const QueryFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={queryScene} caption={caption} />
);
export const SalesTotalFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={salesScene} caption={caption} />
);
