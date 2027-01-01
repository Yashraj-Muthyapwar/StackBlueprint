import { useEffect } from "react";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { SectionRenderer } from "@/components/git-github/SectionRenderer";
import { LessonLayout } from "@/components/learning-paths/LessonLayout";
import { LineBackdrop } from "@/components/git-github/journey/LineBackdrop";
import { GIT_JOURNEY } from "@/components/git-github/journey/theme";
import { levelNumber } from "@/components/git-github/journey/useGitJourney";
import { QuizGate } from "@/components/journey/QuizGate";
import { isFinalQuiz } from "@/components/journey/rules";
import { useProgress } from "@/hooks/use-progress";
import { recordQuizPass, recordQuizScore, useQuizRecords } from "@/hooks/use-quiz-records";
import { QUIZ_RESULTS_EVENT, type QuizResults } from "@/lib/rivet/quiz";
import { GIT_MODULES } from "@/lessons/git-github/curriculum";
import { GIT_MODULES as GIT_MODULES_OUTLINE } from "@/lessons/outline/git-github/curriculum";

export const Route = createFileRoute("/git-github/$topic/$lesson")({
  loader: ({ params }) => {
    const topic = GIT_MODULES_OUTLINE.find((module) => module.slug === params.topic);
    const lesson = topic?.lessons.find((item) => item.slug === params.lesson);
    if (!topic || !lesson) throw notFound();
    return { topic: { slug: topic.slug }, lesson: { slug: lesson.slug, title: lesson.title } };
  },
  head: ({ loaderData }) => ({
    meta: loaderData ? [{ title: `${loaderData.lesson.title} · Git & GitHub` }] : [],
  }),
  component: GitLessonPage,
});

function GitLessonPage() {
  const found = Route.useLoaderData();
  // The loader checks that the lesson exists. Its text comes with this page only.
  const topic = GIT_MODULES.find((module) => module.slug === found.topic.slug)!;
  const lesson = topic.lessons.find((item) => item.slug === found.lesson.slug)!;
  const { isCompleted, markComplete, markIncomplete } = useProgress();
  const completed = isCompleted(lesson.slug);
  const records = useQuizRecords();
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
    <LineBackdrop topic={topic.slug}>
      <LessonLayout
        key={lesson.slug}
        trackTitle="Git & GitHub"
        trackPath="/git-github"
        topic={topic}
        lesson={lesson}
        sections={lesson.sections}
        contentClassName="w-auto! -mx-3 rounded-3xl bg-background px-4 py-6 shadow-lg shadow-black/5 sm:-mx-4 sm:px-7 sm:py-8 lg:-mx-8 lg:px-8"
        renderSection={(section, onQuizActiveChange) =>
          section.kind === "quiz" && isFinalQuiz(lesson.slug) ? (
            <div className="space-y-7">
              <QuizGate
                mapPath="/git-github"
                traveler="train"
                questions={section.questions}
                lessons={topic.lessons}
                levelNumber={level}
                opens={
                  level < GIT_MODULES.length ? `level ${level + 1}` : GIT_JOURNEY.destination.name
                }
                passedBefore={completed}
                lastScore={records[lesson.slug]?.last}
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
    </LineBackdrop>
  );
}
