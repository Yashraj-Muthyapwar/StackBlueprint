import { createFileRoute, notFound } from "@tanstack/react-router";
import { LevelPage } from "@/components/journey/LevelPage";
import { ZoneBackdrop } from "@/components/databricks/journey/ZoneBackdrop";
import { DATABRICKS_GATE } from "@/components/databricks/journey/theme";
import { useDatabricksJourney } from "@/components/databricks/journey/useDatabricksJourney";
import { DATABRICKS_MODULES } from "@/lessons/outline/databricks/curriculum";

export const Route = createFileRoute("/databricks/$topic/")({
  loader: ({ params }) => {
    const topic = DATABRICKS_MODULES.find((module) => module.slug === params.topic);
    if (!topic) throw notFound();
    return topic;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.title} · Databricks` },
          { name: "description", content: loaderData.blurb },
        ]
      : [],
  }),
  component: DatabricksModulePage,
});

function DatabricksModulePage() {
  const topic = Route.useLoaderData();
  const { levels, regions } = useDatabricksJourney();
  const level = levels.find((item) => item.slug === topic.slug);
  if (!level) return null;

  return (
    <ZoneBackdrop topic={topic.slug}>
      <LevelPage
        level={level}
        levels={levels}
        region={regions[level.region]!}
        trackTitle="Databricks"
        mapPath="/databricks"
        words={DATABRICKS_GATE}
        describe={(slug) =>
          topic.lessons.find((lesson) => lesson.slug === slug)?.subtitle?.replaceAll("`", "")
        }
      />
    </ZoneBackdrop>
  );
}
