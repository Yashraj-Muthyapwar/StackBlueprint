import { useEffect } from "react";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { SectionRenderer } from "@/components/databricks/SectionRenderer";
import { LessonLayout } from "@/components/learning-paths/LessonLayout";
import { useProgress } from "@/hooks/use-progress";
import { DATABRICKS_MODULES } from "@/lessons/databricks/curriculum";

export const Route = createFileRoute("/databricks/$topic/$lesson")({
  loader: ({ params }) => {
    const topic = DATABRICKS_MODULES.find((module) => module.slug === params.topic);
    const lesson = topic?.lessons.find((item) => item.slug === params.lesson);
    if (!topic || !lesson) throw notFound();
    return { topic, lesson };
  },
  head: ({ loaderData }) => ({
    meta: loaderData ? [{ title: `${loaderData.lesson.title} · Databricks` }] : [],
  }),
  component: DatabricksLessonPage,
});

function DatabricksLessonPage() {
  const { topic, lesson } = Route.useLoaderData();
  const { isCompleted, markComplete, markIncomplete } = useProgress();
  const completed = isCompleted(lesson.slug);
  const hasQuiz = lesson.sections.some((section) => section.kind === "quiz");

  useEffect(() => {
    if (!hasQuiz) return;
    const handleQuizPassed = () => markComplete(lesson.slug);
    window.addEventListener("quiz-passed", handleQuizPassed);
    return () => window.removeEventListener("quiz-passed", handleQuizPassed);
  }, [hasQuiz, lesson.slug, markComplete]);

  return (
    <LessonLayout
      key={lesson.slug}
      trackTitle="Databricks"
      trackPath="/databricks"
      topic={topic}
      lesson={lesson}
      sections={lesson.sections}
      renderSection={(section, onQuizActiveChange) => (
        <SectionRenderer section={section} onQuizActiveChange={onQuizActiveChange} />
      )}
      hasQuiz={hasQuiz}
      isCompleted={completed}
      onToggleComplete={() => (completed ? markIncomplete(lesson.slug) : markComplete(lesson.slug))}
    />
  );
}
