import { useEffect, useState } from "react";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { SectionRenderer } from "@/components/databricks/SectionRenderer";
import { LessonLayout } from "@/components/learning-paths/LessonLayout";
import { DataQualityGate } from "@/components/databricks/journey/DataQualityGate";
import { ZoneBackdrop, levelNumber } from "@/components/databricks/journey/ZoneBackdrop";
import { DATABRICKS_JOURNEY } from "@/components/databricks/journey/theme";
import { isFinalQuiz } from "@/components/journey/rules";
import { useProgress } from "@/hooks/use-progress";
import { recordQuizPass, recordQuizScore, useQuizRecords } from "@/hooks/use-quiz-records";
import { QUIZ_RESULTS_EVENT, type QuizResults } from "@/lib/rivet/quiz";
import { DATABRICKS_MODULES } from "@/lessons/databricks/curriculum";
import { DATABRICKS_MODULES as DATABRICKS_MODULES_OUTLINE } from "@/lessons/outline/databricks/curriculum";

export const Route = createFileRoute("/databricks/$topic/$lesson")({
  loader: ({ params }) => {
    const topic = DATABRICKS_MODULES_OUTLINE.find((module) => module.slug === params.topic);
    const lesson = topic?.lessons.find((item) => item.slug === params.lesson);
    if (!topic || !lesson) throw notFound();
    return { topic: { slug: topic.slug }, lesson: { slug: lesson.slug, title: lesson.title } };
  },
  head: ({ loaderData }) => ({
    meta: loaderData ? [{ title: `${loaderData.lesson.title} · Databricks` }] : [],
  }),
  component: DatabricksLessonPage,
});

function DatabricksLessonPage() {
  const found = Route.useLoaderData();
  // The loader checks that the lesson exists. Its text comes with this page only.
  const topic = DATABRICKS_MODULES.find((module) => module.slug === found.topic.slug)!;
  const lesson = topic.lessons.find((item) => item.slug === found.lesson.slug)!;
  const { isCompleted, markComplete, markIncomplete } = useProgress();
  const completed = isCompleted(lesson.slug);
  const records = useQuizRecords();
  /** Goes up with every retry, which gives the learner a fresh quiz without a page reload. */
  const [attempt, setAttempt] = useState(0);
  const level = levelNumber(topic.slug);
  const hasQuiz = lesson.sections.some((section) => section.kind === "quiz");

  useEffect(() => {
    if (!hasQuiz) return;
    const handleResults = (event: Event) =>
      recordQuizScore(lesson.slug, (event as CustomEvent<QuizResults>).detail.percentage);
    const handleQuizPassed = () => {
      recordQuizPass(lesson.slug);
      markComplete(lesson.slug);
    };
    window.addEventListener(QUIZ_RESULTS_EVENT, handleResults);
    window.addEventListener("quiz-passed", handleQuizPassed);
    return () => {
      window.removeEventListener(QUIZ_RESULTS_EVENT, handleResults);
      window.removeEventListener("quiz-passed", handleQuizPassed);
    };
  }, [hasQuiz, lesson.slug, markComplete]);

  return (
    <ZoneBackdrop topic={topic.slug}>
      <LessonLayout
        key={lesson.slug}
        trackTitle="Databricks"
        trackPath="/databricks"
        topic={topic}
        lesson={lesson}
        sections={lesson.sections}
        contentClassName="w-auto! -mx-3 rounded-3xl bg-background px-4 py-6 shadow-lg shadow-black/5 sm:-mx-4 sm:px-7 sm:py-8 lg:-mx-8 lg:px-8"
        renderSection={(section, onQuizActiveChange) =>
          section.kind === "quiz" && isFinalQuiz(lesson.slug) ? (
            <div key={attempt} className="space-y-7">
              <DataQualityGate
                quizSlug={lesson.slug}
                questions={section.questions}
                lessons={topic.lessons}
                levelNumber={level}
                opens={
                  level < DATABRICKS_MODULES.length
                    ? `level ${level + 1}`
                    : `the ${DATABRICKS_JOURNEY.destination.name}`
                }
                passedBefore={completed}
                lastScore={records[lesson.slug]?.last}
                onRetry={() => setAttempt((n) => n + 1)}
              />
              <SectionRenderer section={section} onQuizActiveChange={onQuizActiveChange} />
            </div>
          ) : (
            <SectionRenderer section={section} onQuizActiveChange={onQuizActiveChange} />
          )
        }
        hasQuiz={hasQuiz}
        isCompleted={completed}
        onToggleComplete={() =>
          completed ? markIncomplete(lesson.slug) : markComplete(lesson.slug)
        }
      />
    </ZoneBackdrop>
  );
}
