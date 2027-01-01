import { createFileRoute, notFound } from "@tanstack/react-router";
import { LessonLayout } from "@/components/learning-paths/LessonLayout";
import { useProgress } from "@/hooks/use-progress";
import { RUST_MODULES } from "@/lessons/rust/curriculum";
import { RUST_MODULES as RUST_MODULES_OUTLINE } from "@/lessons/outline/rust/curriculum";

export const Route = createFileRoute("/rust/$topic/$lesson")({
  loader: ({ params }) => {
    const topic = RUST_MODULES_OUTLINE.find((module) => module.slug === params.topic);
    const lesson = topic?.lessons.find((item) => item.slug === params.lesson);
    if (!topic || !lesson) throw notFound();
    return { topic: { slug: topic.slug }, lesson: { slug: lesson.slug, title: lesson.title } };
  },
  head: ({ loaderData }) => ({
    meta: loaderData ? [{ title: `${loaderData.lesson.title} · Rust` }] : [],
  }),
  component: RustLessonPage,
});

function RustLessonPage() {
  const found = Route.useLoaderData();
  // The loader checks that the lesson exists. Its text comes with this page only.
  const topic = RUST_MODULES.find((module) => module.slug === found.topic.slug)!;
  const lesson = topic.lessons.find((item) => item.slug === found.lesson.slug)!;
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
