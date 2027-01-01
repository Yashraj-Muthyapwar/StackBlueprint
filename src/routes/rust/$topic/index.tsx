import { createFileRoute, notFound } from "@tanstack/react-router";
import { ChapterIndexLayout } from "@/components/learning-paths/ChapterIndexLayout";
import { useProgress } from "@/hooks/use-progress";
import { RUST_MODULES } from "@/lessons/outline/rust/curriculum";

export const Route = createFileRoute("/rust/$topic/")({
  loader: ({ params }) => {
    const topic = RUST_MODULES.find((module) => module.slug === params.topic);
    if (!topic) throw notFound();
    return topic;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.title} · Rust` },
          { name: "description", content: loaderData.blurb },
        ]
      : [],
  }),
  component: RustModulePage,
});

function RustModulePage() {
  const topic = Route.useLoaderData();
  const { isCompleted } = useProgress();
  const completedCount = topic.lessons.filter((lesson) => isCompleted(lesson.slug)).length;

  return (
    <ChapterIndexLayout
      trackTitle="Rust"
      trackPath="/rust"
      topic={topic}
      completedCount={completedCount}
    />
  );
}
