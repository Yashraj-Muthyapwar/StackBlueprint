import type { DatabricksModule } from "./types";

export const medallionEtl: DatabricksModule = {
  slug: "medallion-etl",
  title: "Medallion Architecture and ETL",
  blurb: "Design a reliable data architecture for business analytics.",
  lessons: [
    {
      slug: "databricks-medallion-architecture-fundamentals",
      title: "Medallion architecture fundamentals",
      subtitle: "",
      sections: [],
    },
    {
      slug: "databricks-bronze-layer-raw-data-ingestion",
      title: "Bronze layer: raw data ingestion",
      subtitle: "",
      sections: [],
    },
    {
      slug: "databricks-silver-layer-cleaning-validation-and-deduplication",
      title: "Silver layer: cleaning, validation and deduplication",
      subtitle: "",
      sections: [],
    },
    {
      slug: "databricks-gold-layer-business-metrics-and-dimensional-modeling",
      title: "Gold layer: business metrics and dimensional modeling",
      subtitle: "",
      sections: [],
    },
    {
      slug: "databricks-data-quality-constraints-and-quarantine-patterns",
      title: "Data quality, constraints and quarantine patterns",
      subtitle: "",
      sections: [],
    },
    {
      slug: "databricks-slowly-changing-dimensions-scd-type-1-and-type-2-and-idempotency",
      title: "Slowly Changing Dimensions (SCD Type 1 and Type 2) and idempotency",
      subtitle: "",
      sections: [],
    },
    {
      slug: "databricks-medallion-etl-final-quiz",
      title: "Medallion Architecture and ETL: Final Quiz",
      subtitle: "",
      sections: [],
    },
    {
      slug: "databricks-medallion-etl-cheatsheet",
      title: "Medallion Architecture and ETL: Cheatsheet",
      subtitle: "",
      sections: [],
    },
  ],
};
