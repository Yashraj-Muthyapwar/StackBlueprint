import { lazy, Suspense, useEffect, useState } from "react";
import { ClientOnly } from "@tanstack/react-router";
import { Check, Copy, Download, ExternalLink } from "lucide-react";
import { SectionRenderer as DataSectionRenderer } from "@/components/data-engineering/SectionRenderer";
import { Quiz } from "@/components/lesson/Quiz";
import { highlightPython } from "@/components/lesson/highlightPython";
import { highlightSql } from "@/components/lesson/highlightSql";
import { Button } from "@/components/ui/button";
import type { DatabricksSection } from "@/lessons/databricks/types";

import { ArchitectureCompare, EtlCompare } from "./fundamentals/CompareDiagrams";
import { ArchitectureVisual } from "./fundamentals/ArchitectureVisual";
import { DataLakeFlow, LakehouseTablesFlow, WarehouseFlow } from "./fundamentals/ArchitectureFlows";
import { EtlFlow, InternalsFlow } from "./fundamentals/intro-scenes";
import { InventoryFlow, StorageFlow } from "./fundamentals/InventoryStory";
import {
  FactoryFlow,
  PersistFlow,
  RequestPathFlow,
} from "./fundamentals/PlatformArchitectureFlows";
import { RawSalesFlow } from "./fundamentals/RawSalesFlow";
import { LakehouseFlow } from "./fundamentals/LakehouseStory";
import { ShuffleVisual } from "./fundamentals/ShuffleVisual";
import {
  GitFolderFlow,
  NotebookCellsFlow,
  OfficeFlow,
  WorkspacesFlow,
} from "./fundamentals/WorkspaceFlows";
import { ClusterFlow, SameSumFlow } from "./fundamentals/ComputeFlows";
import { LibraryFlow, QueryFlow, SalesTotalFlow } from "./fundamentals/CatalogFlows";

const FundamentalsCheatsheet = lazy(() => import("./fundamentals/FundamentalsCheatsheet"));

const VISUALS = {
  library: LibraryFlow,
  "uc-query": QueryFlow,
  "sales-total": SalesTotalFlow,
  cluster: ClusterFlow,
  "same-sum": SameSumFlow,
  office: OfficeFlow,
  workspaces: WorkspacesFlow,
  "git-flow": GitFolderFlow,
  "notebook-cells": NotebookCellsFlow,
  "shared-pantry": LakehouseFlow,
  "run-internals": InternalsFlow,
  inventory: InventoryFlow,
  factory: FactoryFlow,
  "request-path": RequestPathFlow,
  persist: PersistFlow,
  "storage-three": StorageFlow,
  "lake-flow": DataLakeFlow,
  "warehouse-flow": WarehouseFlow,
  "lakehouse-flow": LakehouseTablesFlow,
  "raw-sales": RawSalesFlow,
  "etl-flow": EtlFlow,
  architecture: ArchitectureVisual,
  shuffle: ShuffleVisual,
  "architecture-compare": ArchitectureCompare,
  "etl-compare": EtlCompare,
};

/** Databricks SQL words that the shared SQL highlighter does not list. */
const DATABRICKS_SQL = new Set([
  "DESCRIBE",
  "DETAIL",
  "HISTORY",
  "SHOW",
  "USE",
  "CATALOG",
  "TABLES",
  "EXTENDED",
  "OPTIMIZE",
  "ZORDER",
  "VACUUM",
  "VERSION",
  "OF",
  "STRING",
  "DECIMAL",
]);

function highlightNotebookLine(line: string, language?: string) {
  if (language === "python" && line) return highlightPython(line);
  if (language !== "sql") return line;
  if (line.trim() === "%sql") return <span className="font-semibold text-violet">{line}</span>;
  return highlightSql(line, DATABRICKS_SQL);
}

function NotebookCodeBlock({
  code,
  caption,
  language,
}: {
  code: string;
  caption?: string;
  language?: string;
}) {
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (!status) return;
    const timer = window.setTimeout(() => setStatus(""), 2500);
    return () => window.clearTimeout(timer);
  }, [status]);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setStatus("Copied");
    } catch {
      setStatus("Copy failed");
    }
  }

  return (
    <figure className="overflow-hidden rounded-xl border border-hairline bg-slate-50 shadow-sm dark:bg-surface">
      <div className="flex items-center justify-between gap-2 border-b border-hairline/60 bg-surface-2/40 px-4 py-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <div aria-hidden="true" className="size-2.5 rounded-full bg-rose-500/80 shadow-sm" />
          <div aria-hidden="true" className="size-2.5 rounded-full bg-amber-500/80 shadow-sm" />
          <div aria-hidden="true" className="size-2.5 rounded-full bg-emerald-500/80 shadow-sm" />
          <figcaption className="ml-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
            {caption ?? "Notebook cell"}
          </figcaption>
        </div>
        <Button type="button" size="sm" variant="ghost" aria-label="Copy code" onClick={copyCode}>
          {status === "Copied" ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          <span aria-live="polite">{status || "Copy"}</span>
        </Button>
      </div>
      <pre className="lesson-code overflow-x-auto px-4 py-4 font-mono shadow-inner">
        <code>
          {code.split("\n").map((line, index) => (
            <div key={index} className="flex">
              <span className="mr-4 inline-block w-6 shrink-0 select-none text-right text-muted-foreground/50">
                {index + 1}
              </span>
              <span className="text-foreground/90">{highlightNotebookLine(line, language)}</span>
            </div>
          ))}
        </code>
      </pre>
    </figure>
  );
}

export function SectionRenderer({
  section,
  onQuizActiveChange,
}: {
  section: DatabricksSection;
  onQuizActiveChange: (active: boolean) => void;
}) {
  if (section.kind === "databricks-visual") {
    const Visual = VISUALS[section.id];
    return <Visual caption={section.caption} />;
  }

  if (section.kind === "cheatsheet") {
    const loading = <div className="h-96 animate-pulse rounded-2xl bg-surface-2/40" />;
    return (
      <ClientOnly fallback={loading}>
        <Suspense fallback={loading}>
          <FundamentalsCheatsheet />
        </Suspense>
      </ClientOnly>
    );
  }

  if (
    section.kind === "quiz" &&
    section.isFinalQuiz &&
    section.questions.every((q) => q.options?.length && !q.interactiveCode && !q.commandAnswer)
  ) {
    return (
      <Quiz
        data={{ questions: section.questions, isFinalQuiz: true, compact: true }}
        onActiveChange={onQuizActiveChange}
      />
    );
  }

  if (section.kind === "code") {
    return (
      <NotebookCodeBlock
        code={section.code}
        caption={section.caption}
        language={section.language}
      />
    );
  }

  if (section.kind !== "databricks-notebook") {
    return <DataSectionRenderer section={section} onQuizActiveChange={onQuizActiveChange} />;
  }

  return (
    <section className="space-y-3">
      <h3 className="lesson-subsection-title font-semibold tracking-tight">{section.heading}</h3>
      <div className="space-y-4 rounded-xl border border-hairline bg-surface p-5">
        <p className="lesson-prose text-muted-foreground">{section.task}</p>
        <ol className="lesson-supporting list-decimal space-y-1.5 pl-5 text-muted-foreground">
          <li>Download the notebook and import the Python file from the Workspace menu.</li>
          <li>Run the worked example, then complete the task cells.</li>
          <li>Run the check below each task. Fix the cell until it prints PASS.</li>
        </ol>
        <div className="flex flex-wrap gap-2">
          <Button asChild>
            <a href={section.notebookPath} download>
              <Download aria-hidden="true" /> Download notebook
            </a>
          </Button>
          <Button asChild variant="outline">
            <a
              href="https://www.databricks.com/learn/free-edition"
              target="_blank"
              rel="noreferrer"
            >
              Open Databricks Free Edition <ExternalLink aria-hidden="true" />
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
}
