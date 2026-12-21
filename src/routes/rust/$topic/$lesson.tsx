import { createFileRoute, notFound } from "@tanstack/react-router";
import { LessonLayout } from "@/components/learning-paths/LessonLayout";
import { useProgress } from "@/hooks/use-progress";
import { RUST_MODULES } from "@/lessons/rust/curriculum";

export const Route = createFileRoute("/rust/$topic/$lesson")({
  loader: ({ params }) => {
    const topic = RUST_MODULES.find((module) => module.slug === params.topic);
    const lesson = topic?.lessons.find((item) => item.slug === params.lesson);
    if (!topic || !lesson) throw notFound();
    return { topic, lesson };
  },
  head: ({ loaderData }) => ({
    meta: loaderData ? [{ title: `${loaderData.lesson.title} · Rust` }] : [],
  }),
  component: RustLessonPage,
});

function RustLessonPage() {
  const { topic, lesson } = Route.useLoaderData();
  const { isCompleted, markComplete, markIncomplete } = useProgress();
  const completed = isCompleted(lesson.slug);

  return (
    <LessonLayout
      trackTitle="Rust"
      trackPath="/rust"
      topic={topic}
      lesson={lesson}
      sections={lesson.sections}
      isCompleted={completed}
      onToggleComplete={() => (completed ? markIncomplete(lesson.slug) : markComplete(lesson.slug))}
    />
  );
}
