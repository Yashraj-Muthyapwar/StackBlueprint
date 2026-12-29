import { Link, createFileRoute, redirect } from "@tanstack/react-router";
import { useEffect } from "react";
import { MongoBackdrop } from "@/components/mongodb/journey/MongoBackdrop";
import { SectionRenderer } from "@/components/mongodb/SectionRenderer";
import { MONGODB_TOPICS } from "@/lessons/mongodb/nosql-concepts-content";
import { MONGODB_TOPICS as MONGODB_TOPICS_OUTLINE } from "@/lessons/outline/mongodb/nosql-concepts-content";
import { QuizGate } from "@/components/journey/QuizGate";
import { isFinalQuiz } from "@/components/journey/rules";
import { useProgress } from "@/hooks/use-progress";
import { recordQuizPass, recordQuizScore, useQuizRecords } from "@/hooks/use-quiz-records";
import { QUIZ_RESULTS_EVENT, type QuizResults } from "@/lib/rivet/quiz";
import { CATEGORY_BY_SLUG, sectionPatterns } from "@/lessons/roadmap";
import { LessonLayout } from "@/components/learning-paths/LessonLayout";

export const Route = createFileRoute("/mongodb/$topic/$lesson")({
  beforeLoad: ({ params }) => {
    // Older links: quizzes and cheatsheets once shared their slugs with other tracks.
    if (/^module-\d+-(final-quiz|cheatsheet)$/.test(params.lesson)) {
      throw redirect({
        to: "/mongodb/$topic/$lesson",
        params: { topic: params.topic, lesson: `mongodb-${params.lesson}` },
        replace: true,
      });
    }
    if (params.topic === "nosql-concepts" && params.lesson === "the-cap-theorem") {
      throw redirect({
        to: "/mongodb/$topic/$lesson",
        params: { topic: "sharding-and-distributed-architecture", lesson: params.lesson },
        replace: true,
      });
    }
    if (params.topic === "nosql-concepts" && params.lesson === "atlas-and-data-explorer") {
      throw redirect({
        to: "/mongodb/$topic/$lesson",
        params: { topic: "getting-started-atlas", lesson: params.lesson },
        replace: true,
      });
    }
  },
  head: ({ params }) => {
    const content = MONGODB_TOPICS_OUTLINE[params.topic]?.lessons.find(
      (item) => item.slug === params.lesson,
    );
    return {
      meta: content
        ? [
            { title: `${content.title} · MongoDB` },
            ...(content.subtitle ? [{ name: "description", content: content.subtitle }] : []),
          ]
        : [],
    };
  },
  component: MongoDbLessonPage,
});

function MongoDbLessonPage() {
  const { topic, lesson } = Route.useParams();
  const { isCompleted, markComplete, markIncomplete } = useProgress();

  const records = useQuizRecords();

  const cat = CATEGORY_BY_SLUG["mongodb"];
  const t =
    cat?.patterns.find((p) => p.slug === topic) ||
    cat?.sections?.flatMap(sectionPatterns).find((p) => p.slug === topic);
  const idx = t?.lessons?.findIndex((x) => x.slug === lesson) ?? -1;
  const l = idx >= 0 ? t!.lessons![idx] : undefined;

  const content = MONGODB_TOPICS[topic]?.lessons.find((item) => item.slug === lesson);

  const hasQuiz = content?.sections.some((section) => section.kind === "quiz") ?? false;

  useEffect(() => {
    if (!l || !hasQuiz) return;
    const handleResults = (event: Event) =>
      recordQuizScore(l.slug, (event as CustomEvent<QuizResults>).detail.percentage);
    const handleQuizPassed = () => {
      recordQuizPass(l.slug);
      markComplete(l.slug);
    };
    window.addEventListener(QUIZ_RESULTS_EVENT, handleResults);
    window.addEventListener("quiz-passed", handleQuizPassed);
    return () => {
      window.removeEventListener(QUIZ_RESULTS_EVENT, handleResults);
      window.removeEventListener("quiz-passed", handleQuizPassed);
    };
  }, [l, hasQuiz, markComplete]);

  if (!t || !l) {
    return (
      <div className="px-6 py-16 text-center text-muted-foreground">
        Lesson not found.{" "}
        <Link to="/mongodb" className="text-green-600 underline-offset-4 hover:underline">
          Back to MongoDB
        </Link>
      </div>
    );
  }

  const modules = cat?.sections?.flatMap(sectionPatterns) ?? [];
  const level = modules.findIndex((p) => p.slug === topic) + 1;

  return (
    <MongoBackdrop topic={topic}>
      <LessonLayout
        trackTitle="MongoDB"
        trackPath="/mongodb"
        basePath="/mongodb"
        key={`${topic}/${lesson}`}
        topic={t}
        lesson={{ ...l, subtitle: content?.subtitle }}
        contentClassName="w-auto! -mx-3 rounded-3xl bg-background px-4 py-6 shadow-lg shadow-black/5 sm:-mx-4 sm:px-7 sm:py-8 lg:-mx-8 lg:px-8"
        hasQuiz={hasQuiz}
        isCompleted={isCompleted(l.slug)}
        onToggleComplete={() =>
          isCompleted(l.slug) ? markIncomplete(l.slug) : markComplete(l.slug)
        }
        isPlaceholder={!content?.sections.length}
        sections={content?.sections}
        renderSection={(section, onQuizActiveChange) => (
          <>
            {section.kind === "quiz" && isFinalQuiz(l.slug) && (
              <QuizGate
                questions={section.questions}
                lessons={t.lessons}
                levelNumber={level}
                opens={level < modules.length ? `level ${level + 1}` : "the citadel"}
                mapPath="/mongodb"
                passedBefore={isCompleted(l.slug)}
                lastScore={records[l.slug]?.last}
              />
            )}
            <SectionRenderer section={section} onQuizActiveChange={onQuizActiveChange} />
          </>
        )}
      />
    </MongoBackdrop>
  );
}
