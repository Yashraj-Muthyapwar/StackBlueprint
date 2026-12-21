import { createFileRoute, notFound } from "@tanstack/react-router";
import { ChapterIndexLayout } from "@/components/learning-paths/ChapterIndexLayout";
import { useProgress } from "@/hooks/use-progress";
import { DATABRICKS_MODULES } from "@/lessons/databricks/curriculum";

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
  const { isCompleted } = useProgress();
  const completedCount = topic.lessons.filter((lesson) => isCompleted(lesson.slug)).length;

  return (
    <ChapterIndexLayout
      trackTitle="Databricks"
      trackPath="/databricks"
      topic={topic}
      completedCount={completedCount}
    />
  );
}
