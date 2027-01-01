import {
  FlowPlayer,
  type Item,
  type Kind,
  type Panel,
  type Scene,
  type StageState,
} from "./FlowPlayer";
import { Label, Move, Panel as Frame } from "./InventoryStory";

/*
 * Lesson 1.5: a development office beside the workspace, the workspaces of an
 * account, the Git folder round trip and the cells of one notebook.
 */

const MINT = "#34d399";
const SKY = "#38bdf8";
const VIOLET = "#a78bfa";
const AMBER = "#fbbf24";
const OFF = "#334155";
const DIM = "#94a3b8";

/* ---------- the analogy ---------- */

type Props = StageState & { at: number };

/** `at`: 0 the office, 1 the workbench, 2 the archive. */
const PARTS = [
  { real: "Office", tech: "Workspace", tone: AMBER },
  { real: "Workbench", tech: "Notebook", tone: MINT },
  { real: "Archive", tech: "Git folder", tone: VIOLET },
];

function Site({ at, tech, still, live }: Props & { tech: boolean }) {
  const move = { still, live };
  const names = PARTS.map((part) => (tech ? part.tech : part.real));
  const tone = (i: number) => (at === i ? PARTS[i].tone : OFF);
  const text = (i: number) => (at === i ? PARTS[i].tone : DIM);
  const things = tech ? ["notebooks", "files", "jobs"] : ["tools", "documents", "plans"];
  return (
    <>
      {/* the office walls hold everything */}
      <rect x="18" y="40" width="280" height="198" rx="10" fill="none" stroke={tone(0)} />
      <Label x={158} y={56} fill={text(0)} size={10}>
        {names[0]}
      </Label>
      {things.map((thing, i) => (
        <g key={thing}>
          <rect x={32 + i * 86} y="66" width="80" height="26" rx="5" fill="#111c30" stroke={OFF} />
          <Label x={72 + i * 86} y={83} fill={at === 0 ? "#e2e8f0" : DIM} size={9}>
            {thing}
          </Label>
        </g>
      ))}

      {/* workbench or notebook */}
      <rect x="32" y="120" width="120" height="78" rx="7" fill="#0d1f1c" stroke={tone(1)} />
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x="42"
          y={130 + i * 22}
          width={[92, 70, 82][i]}
          height="14"
          rx="3"
          fill="#12302a"
          stroke={tone(1)}
        />
      ))}
      <Label x={92} y={214} fill={text(1)} size={10}>
        {names[1]}
      </Label>

      {/* archive: a line of saved versions */}
      <rect x="174" y="120" width="110" height="78" rx="7" fill="#1b1533" stroke={tone(2)} />
      <path d="M190 160 H268" stroke={tone(2)} strokeWidth="2" />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={194 + i * 34} cy="160" r="7" fill="#1b1533" stroke={tone(2)} />
      ))}
      <Label x={229} y={214} fill={text(2)} size={10}>
        {names[2]}
      </Label>

      {at === 0 ? (
        <Move from={[-20, 108]} to={[158, 108]} delay={0.3} {...move}>
          <circle cx="0" cy="-5" r="5" fill={AMBER} />
          <path d="M-9 12 c0 -14 18 -14 18 0 z" fill={AMBER} />
        </Move>
      ) : null}
      {at === 1 ? (
        <Move from={[158, 92]} to={[124, 181]} delay={0.3} {...move}>
          <rect x="-20" y="-8" width="40" height="16" rx="4" fill="#0d1f1c" stroke={MINT} />
          <Label x={0} y={4} fill={MINT} size={9}>
            {tech ? "code" : "part"}
          </Label>
        </Move>
      ) : null}
      {at === 2 ? (
        <Move from={[92, 160]} to={[262, 138]} delay={0.3} {...move}>
          <rect x="-22" y="-8" width="44" height="16" rx="4" fill="#1b1533" stroke={VIOLET} />
          <Label x={0} y={4} fill={VIOLET} size={9}>
            {tech ? "commit" : "copy"}
          </Label>
        </Move>
      ) : null}
    </>
  );
}

function Picture(props: Props) {
  const { at, wide } = props;
  return (
    <svg viewBox={wide ? "0 0 636 254" : "0 0 316 510"} className="block h-auto w-full" role="img">
      <title>{`${PARTS[at].real} compared with the ${PARTS[at].tech}`}</title>
      <Frame title="Development office" tone={AMBER}>
        <Site key={at} tech={false} {...props} />
      </Frame>
      <g transform={wide ? "translate(320 0)" : "translate(0 256)"}>
        <Frame title="Databricks" tone={MINT}>
          <Site key={at} tech {...props} />
        </Frame>
      </g>
    </svg>
  );
}

const officeScene: Scene = {
  eyebrow: "The mental model",
  title: "Office, workbench and archive",
  render: (at, state) => (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-slate-950 p-2 shadow-lg">
      <Picture at={at} {...state} />
    </div>
  ),
  steps: [
    {
      label: "Office",
      note: "A team works inside one office. In Databricks, the workspace holds the team's assets.",
      panels: [],
      ms: 5200,
    },
    {
      label: "Workbench",
      note: "Engineers build and test at the workbench. In Databricks, that is the notebook.",
      panels: [],
      ms: 5200,
    },
    {
      label: "Archive",
      note: "The archive keeps each version. A Git folder records your code changes.",
      panels: [],
      ms: 5200,
    },
  ],
};

/* ---------- panels shared by the flows ---------- */

const item = (id: string, text: string, kind: Kind): Item => ({ id, text, kind });
const panel = (
  id: string,
  title: string,
  items: Item[],
  empty = "empty",
  span: Panel["span"] = 6,
): Panel => ({ id, title, items, empty, span, row: true });
const fly = (from: string, to: string, text: string, kind: Kind) => ({ from, to, text, kind });

/* ---------- one account, three workspaces ---------- */

const account = (dev: Item[], staging: Item[], prod: Item[]) => [
  panel("w-account", "Databricks account", [item("w-gov", "users and governance", "violet")]),
  panel("w-dev", "Dev workspace", dev, "no assets", 2),
  panel("w-staging", "Staging workspace", staging, "no assets", 2),
  panel("w-prod", "Prod workspace", prod, "no assets", 2),
];
const assets = [
  item("w-nb", "notebooks", "sky"),
  item("w-files", "source files", "sky"),
  item("w-git", "Git folders", "violet"),
  item("w-jobs", "jobs", "amber"),
  item("w-dash", "dashboards", "mint"),
];

const workspacesScene: Scene = {
  eyebrow: "How it is organized",
  title: "One account, separate environments",
  board: "example organization",
  steps: [
    {
      label: "Account",
      note: "One account can contain several workspaces.",
      panels: account([], [], []),
    },
    {
      label: "Assets",
      note: "A workspace organizes notebooks, source files, Git folders, jobs and dashboards.",
      panels: account(assets, [], []),
    },
    {
      label: "Staging",
      note: "Reviewed code goes to staging for tests, usually through Git.",
      panels: account(assets, [item("w-code-s", "reviewed code", "mint")], []),
      flights: [fly("w-git", "w-code-s", "code", "mint")],
    },
    {
      label: "Prod",
      note: "Approved code is deployed to production. Each environment stays separate.",
      panels: account(
        assets,
        [item("w-code-s", "reviewed code", "mint")],
        [item("w-code-p", "approved code", "mint")],
      ),
      flights: [fly("w-code-s", "w-code-p", "code", "mint")],
    },
  ],
};

/* ---------- the Git folder round trip ---------- */

const repo = (remote: Item[], folder: Item[], compute: Item[] = []) => [
  panel("g-remote", "GitHub: remote repository", remote),
  panel("g-folder", "Workspace: Git folder", folder, "not cloned yet"),
  panel("g-compute", "Databricks compute", compute, "idle"),
];
const main = item("g-main", "main", "plain");
const remoteFeature = item("g-rf", "feature/sales-analysis", "violet");
const branch = item("g-branch", "on feature/sales-analysis", "violet");
const notebook = item("g-nb", "sales_analysis", "sky");
const edited = item("g-nb", "sales_analysis (changed)", "amber");

const gitScene: Scene = {
  eyebrow: "Source control",
  title: "Clone, branch, commit, review",
  board: "git folder",
  steps: [
    {
      label: "Clone",
      note: "Create a Git folder connected to the remote repository.",
      panels: repo([main], [item("g-local", "on main", "plain"), notebook]),
      flights: [fly("g-main", "g-nb", "clone", "sky")],
    },
    {
      label: "Branch",
      note: "Create a feature branch to isolate your changes from the main branch.",
      panels: repo([main], [branch, notebook]),
    },
    {
      label: "Test",
      note: "Change the notebook and run it on Databricks compute.",
      panels: repo([main], [branch, edited], [item("g-run", "tests pass", "mint")]),
      flights: [fly("g-nb", "g-run", "run", "amber")],
    },
    {
      label: "Push",
      note: "Commit the change and push it to the remote feature branch.",
      panels: repo([main, remoteFeature], [branch, notebook]),
      flights: [fly("g-nb", "g-rf", "commit", "violet")],
    },
    {
      label: "Merge",
      note: "Open a pull request on GitHub. After approval, merge the change.",
      panels: repo(
        [item("g-main", "main + your change", "mint"), remoteFeature],
        [branch, notebook],
      ),
      flights: [fly("g-rf", "g-main", "pull request", "mint")],
    },
  ],
};

/* ---------- the cells of one notebook ---------- */

const code = [
  "%md",
  "# Retail Sales Analysis",
  "%python",
  "df = spark.createDataFrame(⟦data:data⟧, columns)",
  'df.createOrReplaceTempView(⟦view:"sales"⟧)',
  "%sql",
  "SELECT product, SUM(amount) AS total_revenue",
  "FROM ⟦from:sales⟧ GROUP BY product",
];

const session = (items: Item[], doc = true) => [
  panel(
    "n-doc",
    "Rendered notebook",
    doc ? [item("n-title", "Retail Sales Analysis", "plain")] : [],
  ),
  panel("n-session", "Attached compute: Spark session", items, "waiting"),
];
const frame = item("n-df", "df: 3 rows", "sky");
const view = item("n-view", "temp view: sales", "violet");

const cellsScene: Scene = {
  eyebrow: "The example",
  title: "Three cells, one Spark session",
  file: "sales_analysis",
  board: "what runs where",
  code,
  steps: [
    {
      label: "Markdown",
      note: "A Markdown cell documents the notebook. It renders as text.",
      active: [0, 1],
      panels: session([]),
    },
    {
      label: "DataFrame",
      note: "The Python cell goes to compute, which creates the DataFrame.",
      active: [2, 3],
      panels: session([frame]),
      flights: [fly("data", "n-df", "3 rows", "sky")],
    },
    {
      label: "View",
      note: "A temporary view gives the DataFrame a name that SQL can use.",
      active: [4],
      panels: session([frame, view]),
      flights: [fly("view", "n-view", "sales", "violet")],
    },
    {
      label: "SQL",
      note: "The SQL cell reads the same view and returns two rows.",
      active: [5, 6, 7],
      panels: session([frame, view]),
      flights: [fly("n-view", "out1", "Laptop", "mint"), fly("n-view", "out2", "Phone", "mint")],
      out: ["product | total_revenue", "Laptop  | 2700", "Phone   | 800"],
    },
  ],
};

export const OfficeFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={officeScene} caption={caption} />
);
export const WorkspacesFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={workspacesScene} caption={caption} />
);
export const GitFolderFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={gitScene} caption={caption} />
);
export const NotebookCellsFlow = ({ caption }: { caption: string }) => (
  <FlowPlayer scene={cellsScene} caption={caption} />
);
