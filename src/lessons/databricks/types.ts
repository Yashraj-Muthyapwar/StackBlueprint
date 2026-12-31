import type { LessonContent, Section } from "../types";

export type DatabricksSection =
  | Section
  | { kind: "cheatsheet"; cheatsheetId: "fundamentals" }
  | {
      kind: "databricks-visual";
      id:
        | "shared-pantry"
        | "inventory"
        | "library"
        | "uc-query"
        | "sales-total"
        | "cluster"
        | "same-sum"
        | "office"
        | "workspaces"
        | "git-flow"
        | "notebook-cells"
        | "factory"
        | "request-path"
        | "persist"
        | "storage-three"
        | "lake-flow"
        | "warehouse-flow"
        | "lakehouse-flow"
        | "raw-sales"
        | "run-internals"
        | "etl-flow"
        | "architecture"
        | "shuffle"
        | "architecture-compare"
        | "etl-compare";
      caption: string;
    }
  | { kind: "databricks-notebook"; heading: string; task: string; notebookPath: string };

export type DatabricksModule = {
  slug: string;
  title: string;
  blurb: string;
  lessons: (Omit<LessonContent, "sections"> & { sections: DatabricksSection[] })[];
};
