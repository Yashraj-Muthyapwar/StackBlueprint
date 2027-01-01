import { Fragment, useState, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowDownUp,
  ArrowRight,
  ArrowRightLeft,
  BarChart3,
  BookOpen,
  CalendarClock,
  Check,
  Cloud,
  Code2,
  Cpu,
  Database,
  FileText,
  Folder,
  GitBranch,
  HardDrive,
  Layers,
  LockKeyhole,
  Monitor,
  Server,
  ShieldCheck,
  Table2,
  Users,
  Workflow,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";

import { Card, Chip, MONO, ROW, Snippet } from "@/components/cheatsheet/primitives";
import { highlightPython } from "@/components/lesson/highlightPython";
import { highlightSql } from "@/components/lesson/highlightSql";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Compact diagrams for lessons 1.1 to 1.7, with the shared cheatsheet palette. */
type Tone = "violet" | "amber" | "mint" | "neutral";
const tones: Record<Tone, string> = {
  violet: "border-violet/35 bg-violet/5 text-violet",
  amber: "border-amber/35 bg-amber/5 text-amber",
  mint: "border-mint/35 bg-mint/5 text-mint",
  neutral: "border-hairline bg-surface-2/30 text-muted-foreground",
};

function Node({
  icon: Icon,
  title,
  detail,
  tone = "neutral",
  children,
  className,
}: {
  icon: LucideIcon;
  title: string;
  detail?: string;
  tone?: Tone;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("min-w-0 rounded-lg border p-2.5", tones[tone], className)}>
      <div className="flex min-w-0 items-center gap-2">
        <Icon className="size-4 shrink-0" aria-hidden="true" />
        <span className="min-w-0 break-words text-[13px] font-semibold leading-snug text-foreground">
          {title}
        </span>
      </div>
      {detail && <div className="mt-1 text-xs leading-snug text-muted-foreground">{detail}</div>}
      {children}
    </div>
  );
}

function LinkArrow({ both = false, horizontal = false }: { both?: boolean; horizontal?: boolean }) {
  const Down = both ? ArrowDownUp : ArrowDown;
  const Right = both ? ArrowRightLeft : ArrowRight;
  return horizontal ? (
    <Right
      aria-hidden="true"
      className="mx-auto size-4 shrink-0 self-center text-muted-foreground/70"
    />
  ) : (
    <Down aria-hidden="true" className="mx-auto my-0.5 size-4 shrink-0 text-muted-foreground/70" />
  );
}

function PlatformDiagram() {
  return (
    <Card title="Databricks platform">
      <figure aria-label="Logical platform architecture: workspace requests go through the control plane to compute. Unity Catalog governs data access. Compute reads and writes persistent storage.">
        <div className="grid items-center gap-2 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1.15fr)_auto_minmax(0,1fr)]">
          <div className="min-w-0">
            <Node icon={Monitor} title="Workspace" detail="Notebook · SQL Editor · Lakeflow Jobs" />
            <LinkArrow />
            <Node icon={Workflow} title="Control plane" detail="Coordinates work" tone="amber" />
          </div>
          <div aria-hidden="true" className="flex justify-center text-muted-foreground">
            <ArrowDown className="size-4 sm:hidden" />
            <ArrowRight className="hidden size-4 sm:block" />
          </div>
          <div className="rounded-lg border border-amber/35 bg-amber/5 p-2.5">
            <div className="mb-2 flex items-center gap-2 text-amber">
              <Cpu aria-hidden="true" className="size-4" />
              <span className="text-[13px] font-semibold text-foreground">Compute plane</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-1">
              <Node icon={Server} title="Classic" detail="Your cloud" tone="amber" />
              <Node icon={Cloud} title="Serverless" detail="Databricks managed" tone="amber" />
            </div>
            <div className="mt-2 flex flex-wrap justify-center gap-1">
              <Chip tone="amber">Spark · process</Chip>
              <Chip tone="amber">Photon · accelerate</Chip>
            </div>
          </div>
          <div className="flex flex-col items-center justify-center gap-0.5 text-[10px] leading-tight text-muted-foreground">
            <span>Read / write</span>
            <ArrowDownUp aria-hidden="true" className="size-4 sm:hidden" />
            <ArrowRightLeft aria-hidden="true" className="hidden size-4 sm:block" />
          </div>
          <div className="rounded-lg border border-violet/35 bg-violet/5 p-2.5">
            <div className="mb-2 flex items-center gap-2">
              <Database aria-hidden="true" className="size-4 shrink-0 text-violet" />
              <span className="text-[13px] font-semibold text-foreground">Cloud storage</span>
            </div>
            <div className="rounded-md border border-violet/30 bg-violet/5 p-2">
              <div className="mb-1.5 flex items-center gap-2 text-[13px] font-semibold text-foreground">
                <Layers aria-hidden="true" className="size-4 text-violet" /> Delta Lake
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                <Node icon={Table2} title="Parquet" tone="violet" />
                <Node icon={FileText} title="Transaction log" tone="violet" />
              </div>
              <p className="mt-1.5 text-xs text-muted-foreground">ACID transactions · versions</p>
            </div>
          </div>
        </div>
        <div className="mt-2 flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-lg border border-mint/35 bg-mint/5 p-2.5">
          <div className="flex items-center gap-2">
            <ShieldCheck aria-hidden="true" className="size-4 shrink-0 text-mint" />
            <span className="text-[13px] font-semibold text-foreground">Unity Catalog</span>
          </div>
          <div className="flex flex-wrap items-center gap-1">
            <Chip tone="mint">Permissions</Chip>
            <Chip tone="mint">Metadata</Chip>
            <Chip tone="mint">Lineage</Chip>
          </div>
          <span className="text-xs text-muted-foreground">Governs data access</span>
        </div>
        <figcaption className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
          <Check aria-hidden="true" className="size-4 shrink-0 text-mint" /> Committed data persists
          when compute stops.
        </figcaption>
      </figure>
    </Card>
  );
}

function ArchitectureChoices() {
  return (
    <Card title="Data architectures">
      <div className="grid grid-cols-2 gap-2">
        <Node
          icon={Database}
          title="Relational database"
          detail="OLTP · live transactions"
          tone="violet"
        />
        <Node icon={BarChart3} title="Warehouse" detail="OLAP · schema on write" tone="violet" />
        <Node
          icon={HardDrive}
          title="Data lake"
          detail="Raw files · often schema on read"
          tone="violet"
        />
        <Node icon={Layers} title="Lakehouse" detail="Lake + reliable tables" tone="violet" />
      </div>
      <div className="mt-3 space-y-2">
        <div>
          <div className="mb-1 flex items-center justify-between gap-1 text-xs text-muted-foreground">
            <span>Two tier</span>
            <Chip tone="rose">Extra copies</Chip>
          </div>
          <div className="flex items-center gap-2">
            <Node icon={HardDrive} title="Lake" tone="violet" className="flex-1" />
            <LinkArrow horizontal />
            <Node icon={BarChart3} title="Warehouse" tone="violet" className="flex-1" />
          </div>
        </div>
        <div>
          <div className="mb-1 flex items-center justify-between gap-1 text-xs text-muted-foreground">
            <span>Lakehouse</span>
            <Chip tone="mint">Shared data</Chip>
          </div>
          <div className="rounded-lg border border-violet/35 bg-violet/5 p-2">
            <div className="grid grid-cols-2 gap-1.5">
              <Node icon={Cpu} title="Spark" tone="amber" />
              <Node icon={BarChart3} title="SQL / BI" tone="amber" />
            </div>
            <LinkArrow both />
            <Node icon={Database} title="Delta tables" detail="One storage layer" tone="violet" />
          </div>
        </div>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Keep OLTP for application transactions.</p>
    </Card>
  );
}

const workloads = [
  { icon: Code2, need: "Explore / debug", tool: "All purpose compute" },
  { icon: CalendarClock, need: "Automate pipelines", tool: "Jobs compute" },
  { icon: Cloud, need: "Managed infrastructure", tool: "Serverless compute" },
  { icon: BarChart3, need: "SQL / BI", tool: "SQL warehouse" },
] as const;

function ComputeDiagram() {
  return (
    <Card title="Choose compute">
      <div className="space-y-1.5">
        {workloads.map(({ icon: Icon, need, tool }) => (
          <div
            key={need}
            className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-1.5"
          >
            <div className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
              <Icon aria-hidden="true" className="size-4 shrink-0 text-amber" />
              {need}
            </div>
            <ArrowRight aria-hidden="true" className="size-3.5 text-muted-foreground/70" />
            <div className="rounded-md border border-amber/35 bg-amber/5 p-1.5 text-[12px] font-medium leading-snug text-foreground">
              {tool}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-3 border-t border-hairline pt-3">
        <div className="mb-2 flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>Classic Spark cluster</span>
          <Chip tone="amber">Autoscaling</Chip>
        </div>
        <div className="mx-auto max-w-40">
          <Node icon={Cpu} title="Driver" detail="Coordinates tasks" tone="amber" />
        </div>
        <div className="relative mx-auto h-5 w-2/3 border-x border-t-transparent border-amber/40">
          <div className="absolute inset-x-0 top-2 border-t border-amber/40" />
          <div className="absolute inset-y-0 left-1/2 border-l border-amber/40" />
        </div>
        <div className="grid grid-cols-3 gap-1.5 text-center">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className={cn(
                "min-w-0 rounded-md border p-1.5",
                i === 3 ? "border-dashed border-amber/65 bg-amber/5" : "border-amber/35 bg-amber/5",
              )}
            >
              <Server aria-hidden="true" className="mx-auto mb-1 size-4 text-amber" />
              <div className="text-xs font-medium text-foreground">Worker {i}</div>
              <div className="text-[11px] text-muted-foreground">
                {i === 3 ? "Scale out" : "Executor"}
              </div>
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Autoscaling adjusts workers. Auto termination stops idle all purpose compute.
        </p>
      </div>
      <div className="mt-3 space-y-1.5 border-t border-hairline pt-3">
        <div className="flex items-center gap-2 text-[13px] font-semibold">
          <Layers aria-hidden="true" className="size-4 text-amber" />
          Databricks Runtime
        </div>
        {[
          "Optimizations",
          "Spark + Delta Lake",
          "Languages + libraries",
          "OS + infrastructure",
        ].map((label) => (
          <div
            key={label}
            className="rounded-md border border-amber/25 bg-amber/5 px-2 py-1 text-center text-xs text-foreground"
          >
            {label}
          </div>
        ))}
        <div className="flex flex-wrap gap-1">
          <Chip tone="amber">LTS · stability</Chip>
          <Chip tone="amber">ML · libraries</Chip>
        </div>
        <p className="text-xs text-muted-foreground">
          Free Edition: serverless. Classic configuration needs a suitable paid workspace or trial.
        </p>
      </div>
    </Card>
  );
}

function WorkspaceDiagram() {
  return (
    <Card title="Workspace and notebook flow">
      <Node icon={Users} title="Account" />
      <LinkArrow />
      <Node icon={Folder} title="Workspace" detail="Dev, test or production" />
      <div className="mx-auto h-3 w-1/2 border-x border-t border-hairline" aria-hidden="true" />
      <div className="grid grid-cols-2 gap-2">
        <Node icon={BookOpen} title="Notebook" detail="Code + results" />
        <Node icon={GitBranch} title="Git folder" detail="Code history" />
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
        <span className="text-xs text-muted-foreground">Notebook runs on</span>
        <Chip tone="amber">Compute</Chip>
        <ArrowRight aria-hidden="true" className="size-4 text-muted-foreground" />
        <Chip tone="violet">Delta table</Chip>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-x-2 gap-y-1.5 border-t border-hairline pt-3">
        {[
          ["%python", "Python"],
          ["%sql", "SQL"],
          ["%md", "Notes"],
          ["%pip", "Packages"],
          ["%run", "Notebooks"],
        ].map(([command, meaning]) => (
          <div key={command} className="flex flex-wrap items-center gap-1.5">
            <span className={MONO}>{command}</span>
            <span className="text-xs text-muted-foreground">{meaning}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}

const PRIVILEGES = [
  { name: "CAN USE", target: "SQL warehouse", icon: Cpu },
  { name: "USE CATALOG", target: "Catalog: retail", icon: Database },
  { name: "USE SCHEMA", target: "Schema: sales", icon: Folder },
  { name: "SELECT", target: "Table: orders", icon: Table2 },
] as const;

function AccessCheck() {
  const [granted, setGranted] = useState<string[]>(["CAN USE"]);
  const missing = PRIVILEGES.filter(({ name }) => !granted.includes(name));
  const toggle = (name: string) =>
    setGranted((now) =>
      now.includes(name) ? now.filter((item) => item !== name) : [...now, name],
    );

  return (
    <Card title="Unity Catalog and query access">
      <div className="mb-3 flex flex-wrap items-start justify-center gap-1.5">
        {[
          ["retail", "catalog"],
          ["sales", "schema"],
          ["orders", "table"],
        ].map(([name, kind], i) => (
          <Fragment key={name}>
            {i > 0 && <span className="text-muted-foreground">.</span>}
            <div className="flex flex-col items-center gap-1">
              <Chip tone="violet">{name}</Chip>
              <span className="text-xs text-muted-foreground">{kind}</span>
            </div>
          </Fragment>
        ))}
      </div>
      <p className="mb-2 text-xs text-muted-foreground">
        Toggle grants to test a query. Assume the table and warehouse exist.
      </p>
      <div className="space-y-1.5">
        {PRIVILEGES.map(({ name, target, icon: Icon }, i) => {
          const selected = granted.includes(name);
          return (
            <Fragment key={name}>
              {i === 1 && (
                <>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <div className="h-px flex-1 bg-hairline" /> AND{" "}
                    <div className="h-px flex-1 bg-hairline" />
                  </div>
                  <Node icon={ShieldCheck} title="Metastore" tone="mint" />
                </>
              )}
              {i > 0 && <div aria-hidden="true" className="ml-4 h-2 border-l border-mint/50" />}
              <Button
                type="button"
                variant="outline"
                aria-pressed={selected}
                onClick={() => toggle(name)}
                className={cn(
                  "h-auto w-full min-w-0 justify-start gap-2 whitespace-normal px-2 py-1.5 text-left",
                  i > 0 && "border-mint/25",
                  selected && "border-mint/50 bg-mint/10",
                )}
              >
                <Icon
                  className={cn("size-4 shrink-0", i === 0 ? "text-amber" : "text-mint")}
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1 text-xs font-medium text-foreground">{target}</span>
                <span className="font-mono text-[11px] text-foreground">{name}</span>
                {selected ? (
                  <Check aria-hidden="true" className="size-4 shrink-0 text-mint" />
                ) : (
                  <LockKeyhole
                    aria-hidden="true"
                    className="size-4 shrink-0 text-muted-foreground"
                  />
                )}
              </Button>
            </Fragment>
          );
        })}
      </div>
      <div
        className={cn(
          "mt-2 flex items-center gap-2 rounded-md border px-2 py-2 text-xs text-foreground",
          missing.length ? "border-rose-500/35 bg-rose-500/5" : "border-mint/40 bg-mint/10",
        )}
        aria-live="polite"
      >
        {missing.length ? (
          <LockKeyhole aria-hidden="true" className="size-4 shrink-0 text-rose-500" />
        ) : (
          <Check aria-hidden="true" className="size-4 shrink-0 text-mint" />
        )}
        {missing.length
          ? `Blocked: missing ${missing.map(({ name }) => name).join(", ")}.`
          : "Access checks pass."}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
        Submit <ArrowRight className="size-3" aria-hidden="true" />
        <span className="font-semibold text-mint">Authorize</span>{" "}
        <ArrowRight className="size-3" aria-hidden="true" />
        Process <ArrowRight className="size-3" aria-hidden="true" /> Return
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        A schema also groups views and volumes. Catalog SELECT grants can inherit to tables.
      </p>
    </Card>
  );
}

const SAVE = `df = spark.createDataFrame(
    [("Laptop", 1200), ("Phone", 800),
     ("Laptop", 1500)],
    ["product", "amount"]
)
df.createOrReplaceTempView("sales")
df.write.format("delta").saveAsTable(
    "sales_orders"
)`;

const QUERY = `%sql
SELECT product, SUM(amount) AS revenue
FROM sales
GROUP BY product
ORDER BY product;`;

const INSPECT = `spark.sql("SELECT current_catalog(), current_schema()").show()
spark.sql("DESCRIBE DETAIL sales_orders").show()
spark.sql("DESCRIBE HISTORY sales_orders").show()`;

function CodePatterns() {
  return (
    <Card title="Patterns to copy">
      <figure
        className="mb-3 flex items-center gap-1.5"
        aria-label="Three order rows become two grouped revenue totals"
      >
        <div className="min-w-0 flex-1 overflow-hidden rounded-md border border-violet/35 bg-violet/5 text-xs">
          <div className="border-b border-violet/25 px-2 py-1 font-medium text-foreground">
            Orders
          </div>
          {[
            ["Laptop", "1,200"],
            ["Phone", "800"],
            ["Laptop", "1,500"],
          ].map(([product, amount], i) => (
            <div key={i} className="flex justify-between gap-1 px-2 py-1 text-foreground/90">
              <span>{product}</span>
              <span className="tabular-nums">{amount}</span>
            </div>
          ))}
        </div>
        <div className="flex shrink-0 flex-col items-center text-[10px] font-semibold text-amber">
          <span>SUM</span>
          <ArrowRight aria-hidden="true" className="size-4" />
        </div>
        <div className="min-w-0 flex-1 overflow-hidden rounded-md border border-violet/35 bg-violet/5 text-xs">
          <div className="border-b border-violet/25 px-2 py-1 font-medium text-foreground">
            Revenue
          </div>
          {[
            ["Laptop", "2,700"],
            ["Phone", "800"],
          ].map(([product, amount]) => (
            <div key={product} className="flex justify-between gap-1 px-2 py-1 text-foreground/90">
              <span>{product}</span>
              <strong className="tabular-nums">{amount}</strong>
            </div>
          ))}
        </div>
      </figure>
      <p className="mb-2 text-xs text-muted-foreground">
        Use a writable practice schema and a new table name.
      </p>
      <Snippet title="Python: view + Delta table" code={SAVE} highlight={highlightPython} />
      <Snippet
        title="SQL: group the session view"
        code={QUERY}
        highlight={(line) => highlightSql(line)}
      />
      <Snippet title="Python: inspect the table" code={INSPECT} highlight={highlightPython} />
    </Card>
  );
}

const mistakes = [
  ["Compute access = data access", "Both permission types"],
  ["Stop compute = delete data", "Committed storage persists"],
  ["Git reverts table data", "Git for code; Delta for data"],
  ["Temporary view = saved table", "View lives in session"],
  ["DBR version = Spark version", "Check versions separately"],
] as const;

function QuickChecks() {
  return (
    <Card title="Before you run">
      <div className="grid grid-cols-2 gap-2">
        {(
          [
            [Cpu, "Attach compute"],
            [Check, "Supported language"],
            [Folder, "Correct namespace"],
            [ShieldCheck, "Check permissions"],
            [Database, "Safe destination"],
            [Zap, "Stop idle compute"],
          ] as const
        ).map(([Icon, label]) => {
          return (
            <div key={label} className="flex items-center gap-1.5 text-xs text-foreground">
              <Icon aria-hidden="true" className="size-4 shrink-0 text-mint" />
              {label}
            </div>
          );
        })}
      </div>
      <div className="mt-3 border-t border-hairline pt-2">
        <div className={ROW}>
          <Chip tone="rose">Avoid</Chip>
          <Chip tone="mint">Remember</Chip>
        </div>
        {mistakes.map(([wrong, right]) => (
          <div className={ROW} key={wrong}>
            <span className="flex items-start gap-1.5 text-xs text-muted-foreground">
              <X aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-rose-500" />
              {wrong}
            </span>
            <span className="flex items-start gap-1.5 text-xs text-foreground">
              <Check aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-mint" />
              {right}
            </span>
          </div>
        ))}
      </div>
    </Card>
  );
}

export default function FundamentalsCheatsheet() {
  return (
    <div className="min-w-0">
      <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-hairline bg-surface/40 px-3 py-2">
        <Chip tone="violet">Data / storage</Chip>
        <Chip tone="amber">Compute</Chip>
        <Chip tone="mint">Governance</Chip>
      </div>
      <PlatformDiagram />
      <div className="gap-4 lg:columns-2">
        <ArchitectureChoices />
        <ComputeDiagram />
        <WorkspaceDiagram />
        <AccessCheck />
        <CodePatterns />
        <QuickChecks />
      </div>
    </div>
  );
}
