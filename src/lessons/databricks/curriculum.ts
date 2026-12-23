import {
  Activity,
  Boxes,
  Database,
  FileText,
  HelpCircle,
  Layers,
  Shield,
  Workflow,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { RoadmapSection } from "../roadmap";
import type { DatabricksModule } from "./types";
import { fundamentals } from "./fundamentals-content";
import { apacheSparkPyspark } from "./apache-spark-pyspark-content";
import { deltaLake } from "./delta-lake-content";
import { ingestionStreaming } from "./ingestion-streaming-content";
import { medallionEtl } from "./medallion-etl-content";
import { lakeflowOrchestration } from "./lakeflow-orchestration-content";
import { unityCatalog } from "./unity-catalog-content";
import { performanceOptimization } from "./performance-optimization-content";

function databricksModule(number: number, module: DatabricksModule, icon: LucideIcon) {
  const path = `/databricks/${module.slug}`;
  return {
    icon,
    module: {
      ...module,
      title: `${number}. ${module.title}`,
      path,
      lessons: module.lessons.map((lesson, index) => ({
        ...lesson,
        title:
          index < module.lessons.length - 2
            ? `${number}.${index + 1} ${lesson.title}`
            : lesson.title,
        path: `${path}/${lesson.slug}`,
      })),
    },
  };
}

const phases = [
  {
    title: "Phase 1 — Databricks Foundations",
    blurb: "Get to know the workspace, process data with Spark, and store it in Delta tables.",
    patterns: [
      databricksModule(1, fundamentals, Layers),
      databricksModule(2, apacheSparkPyspark, Zap),
      databricksModule(3, deltaLake, Database),
    ],
  },
  {
    title: "Phase 2 — Data Pipelines",
    blurb:
      "Ingest files incrementally, build Bronze through Gold tables, and orchestrate pipeline runs.",
    patterns: [
      databricksModule(4, ingestionStreaming, Activity),
      databricksModule(5, medallionEtl, Boxes),
      databricksModule(6, lakeflowOrchestration, Workflow),
    ],
  },
  {
    title: "Phase 3 — Governance and Performance",
    blurb: "Govern data with Unity Catalog and diagnose slow Spark workloads.",
    patterns: [
      databricksModule(7, unityCatalog, Shield),
      databricksModule(8, performanceOptimization, Activity),
    ],
  },
];

export const DATABRICKS_MODULES = phases.flatMap((phase) =>
  phase.patterns.map(({ module }) => module),
);

export const DATABRICKS_SECTIONS: RoadmapSection[] = phases.map((phase) => ({
  ...phase,
  patterns: phase.patterns.map(({ module, icon }) => ({
    slug: module.slug,
    title: module.title,
    blurb: module.blurb,
    path: module.path,
    lessons: module.lessons.map(({ slug, title, path }) => ({
      slug,
      title,
      path,
      icon: slug.endsWith("-final-quiz")
        ? HelpCircle
        : slug.endsWith("-cheatsheet")
          ? FileText
          : icon,
    })),
  })),
}));
