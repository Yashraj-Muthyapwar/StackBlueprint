import { createFileRoute } from "@tanstack/react-router";
import { Layers } from "lucide-react";
import { TrackIndexLayout } from "@/components/learning-paths/TrackIndexLayout";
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
  const category = CATEGORY_BY_SLUG.databricks;

  return (
    <TrackIndexLayout
      title={category.title}
      blurb={category.blurb}
      icon={Layers}
      iconColor={category.iconColor}
      sections={category.sections}
      basePath="/databricks"
    />
  );
}
