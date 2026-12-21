import type { DatabricksModule } from "./types";

export const performanceOptimization: DatabricksModule = {
  slug: "performance-optimization",
  title: "Performance Optimization",
  blurb: "Identify why Spark workloads are slow and select appropriate optimization methods.",
  lessons: [
    {
      slug: "databricks-predicate-pushdown-data-skipping-and-file-pruning",
      title: "Predicate pushdown, data skipping and file pruning",
      subtitle: "",
      sections: [],
    },
    {
      slug: "databricks-partitioning-z-ordering-and-liquid-clustering",
      title: "Partitioning, Z-Ordering and liquid clustering",
      subtitle: "",
      sections: [],
    },
    {
      slug: "databricks-broadcast-joins-data-skew-and-adaptive-query-execution",
      title: "Broadcast joins, data skew and Adaptive Query Execution",
      subtitle: "",
      sections: [],
    },
    {
      slug: "databricks-photon-caching-compute-selection-and-performance-troubleshooting",
      title: "Photon, caching, compute selection and performance troubleshooting",
      subtitle: "",
      sections: [],
    },
    {
      slug: "databricks-performance-optimization-final-quiz",
      title: "Performance Optimization: Final Quiz",
      subtitle: "",
      sections: [],
    },
    {
      slug: "databricks-performance-optimization-cheatsheet",
      title: "Performance Optimization: Cheatsheet",
      subtitle: "",
      sections: [],
    },
  ],
};
