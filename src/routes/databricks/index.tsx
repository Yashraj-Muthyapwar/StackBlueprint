import { createFileRoute } from "@tanstack/react-router";
import { LakehouseRun } from "@/components/databricks/journey/LakehouseRun";
import { CATEGORY_BY_SLUG } from "@/lessons/roadmap";

export const Route = createFileRoute("/databricks/")({
  head: () => ({
    meta: [
      { title: "Databricks | StackBlueprint" },
      { name: "description", content: CATEGORY_BY_SLUG.databricks.blurb },
    ],
  }),
  component: DatabricksTrackPage,
});

function DatabricksTrackPage() {
  return <LakehouseRun category={CATEGORY_BY_SLUG.databricks} />;
}
