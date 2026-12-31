import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { PASS_MARK } from "@/components/journey/rules";
import { LessonLayout } from "@/components/learning-paths/LessonLayout";
import { SectionRenderer } from "@/components/sql/SectionRenderer";
import { SQL_ASSESSMENT_EVENT, type SqlAssessmentResult } from "@/components/sql/assessment/result";
import { useProgress } from "@/hooks/use-progress";
import { recordQuizPass, recordQuizScore, useQuizRecords } from "@/hooks/use-quiz-records";
import { QUIZ_RESULTS_EVENT, QUIZ_STARTED_EVENT, type QuizResults } from "@/lib/rivet/quiz";
import { sectionPatterns } from "@/lessons/roadmap";
import type { Section } from "@/lessons/sql/foundations-content";
import { CommitGate, type Outcome } from "./CommitGate";
import { DatabaseBackdrop } from "./DatabaseBackdrop";
import { lessonOfQuestion, saveReview } from "./review";
import { chapters } from "./archive/chapters";
import { isSqlFinalQuiz } from "./theme";
import { SQL_CATEGORY } from "./useSqlJourney";

type Topic = {
  slug: string;
  title: string;
  lessons: { slug: string; title: string; subtitle?: string; sections: Section[] }[];
};

type Props = {
  topics: Record<string, unknown>;
  topicSlug: string;
  lessonSlug: string;
  basePath: string;
};

const MODULES = (SQL_CATEGORY.sections ?? []).flatMap(sectionPatterns);

/** Every SQL lesson page. A final quiz also gets the Commit Gate above it. */
export function SqlLessonPage({ topics, topicSlug, lessonSlug, basePath }: Props) {
  const module = MODULES.find((m) => m.slug === topicSlug && m.path === `${basePath}/${topicSlug}`);
  const entry = module?.lessons.find((l) => l.slug === lessonSlug);
  const topic = topics[topicSlug] as Topic | undefined;
  const content = topic?.lessons.find((l) => l.slug === lessonSlug);

  if (!module || !topic || !(content ?? entry)) {
    return (
      <div className="px-6 py-16 text-center text-muted-foreground">
        Lesson not found.{" "}
        <Link to="/sql" className="text-primary underline-offset-4 hover:underline">
          Back to SQL Mastery
        </Link>
      </div>
    );
  }
  // A lesson that is planned but not written yet has no content, only its roadmap entry.
  const lesson = content ?? { slug: entry!.slug, title: entry!.title, sections: [] };
  const available = module.lessons.filter(
    (l) =>
      !isSqlFinalQuiz(l.slug) || topic.lessons.some((t) => t.slug === l.slug && t.sections.length),
  );
  const lessons = content
    ? topic.lessons.filter((l) => l === lesson || !isSqlFinalQuiz(l.slug) || l.sections.length)
    : available.map(
        ({ slug, title }) =>
          topic.lessons.find((l) => l.slug === slug) ?? { slug, title, sections: [] },
      );
  return (
    <DatabaseBackdrop topic={topicSlug}>
      <Lesson
        key={`${topicSlug}/${lessonSlug}`}
        topic={{ ...topic, lessons }}
        lesson={lesson}
        planned={module.lessons}
        basePath={basePath}
      />
    </DatabaseBackdrop>
  );
}

function Lesson({
  topic,
  lesson,
  planned,
  basePath,
}: {
  topic: Topic;
  lesson: Topic["lessons"][number];
  planned: { slug: string; title: string; path: string }[];
  basePath: string;
}) {
  const { isCompleted, markComplete, markIncomplete } = useProgress();
  const records = useQuizRecords();
  /** Goes up with every retry, which gives the learner a fresh quiz without a page reload. */
  const [attempt, setAttempt] = useState(0);
  const [outcome, setOutcome] = useState<Outcome | null>(null);

  const quiz = lesson.sections.find((s) => s.kind === "quiz");
  const assessment = lesson.sections.some((s) => s.kind === "assessment");
  const hasQuiz = !!quiz || assessment;
  const isGate = hasQuiz && isSqlFinalQuiz(lesson.slug);
  const questions = quiz?.kind === "quiz" ? quiz.questions : undefined;
  const needed = questions ? Math.ceil((questions.length * PASS_MARK) / 100) : 0;
  const { slug } = lesson;

  const finish = useRef<(outcome: Outcome, percent: number) => void>(() => {});
  finish.current = (next, percent) => {
    recordQuizScore(slug, percent);
    saveReview(slug, {
      need: [next.need, ...next.open].join(" "),
      lessons: next.review.map((l) => l.slug),
    });
    setOutcome(next);
  };

  useEffect(() => {
    const lessonsFor = (ids: string[]) => {
      const slugs = new Set(ids.map(lessonOfQuestion));
      return planned.filter((l) => slugs.has(l.slug));
    };
    const onPassed = () => {
      if (isGate) recordQuizPass(slug);
      markComplete(slug);
    };
    // A quiz has one mark per question.
    const onQuiz = (event: Event) => {
      if (!isGate || !questions) return;
      const { score, total, percentage, items } = (event as CustomEvent<QuizResults>).detail;
      const missed = new Set(items.filter((i) => !i.correct).map((i) => i.question));
      const short = needed - score;
      finish.current(
        {
          passed: short <= 0,
          score: `You answered ${score} of ${total} correctly, which is ${percentage}%`,
          need:
            short > 0
              ? `You need ${short} more correct ${short === 1 ? "answer" : "answers"} to reach ${PASS_MARK}%.`
              : "",
          open: [],
          review: lessonsFor(questions.filter((q) => missed.has(q.question)).map((q) => q.id)),
        },
        percentage,
      );
    };
    // An assessment has points, and rules that the points alone cannot meet.
    const onAssessment = (event: Event) => {
      if (!isGate) return;
      const result = (event as CustomEvent<SqlAssessmentResult>).detail;
      const { points, total, passScore, passed, open, missed } = result;
      const percent = Math.floor((points / total) * 100);
      finish.current(
        {
          passed,
          score: `You scored ${points} of ${total} points, which is ${percent}%`,
          need: passed
            ? ""
            : points < passScore
              ? `You need ${passScore - points} more ${passScore - points === 1 ? "point" : "points"} to reach the pass mark of ${passScore}.`
              : "You have enough points, but one or more pass rules are still open.",
          open,
          review: lessonsFor(missed),
        },
        percent,
      );
    };
    const onStart = () => setOutcome(null);
    window.addEventListener("quiz-passed", onPassed);
    window.addEventListener(QUIZ_RESULTS_EVENT, onQuiz);
    window.addEventListener(SQL_ASSESSMENT_EVENT, onAssessment);
    window.addEventListener(QUIZ_STARTED_EVENT, onStart);
    return () => {
      window.removeEventListener("quiz-passed", onPassed);
      window.removeEventListener(QUIZ_RESULTS_EVENT, onQuiz);
      window.removeEventListener(SQL_ASSESSMENT_EVENT, onAssessment);
      window.removeEventListener(QUIZ_STARTED_EVENT, onStart);
    };
  }, [slug, isGate, questions, needed, planned, markComplete]);

  const completed = isCompleted(slug);
  const level = MODULES.findIndex((m) => m.slug === topic.slug) + 1;

  return (
    <LessonLayout
      trackTitle="SQL Mastery"
      trackPath="/sql"
      basePath={basePath}
      topic={topic}
      lesson={lesson}
      hasQuiz={hasQuiz}
      isCompleted={completed}
      onToggleComplete={() => (completed ? markIncomplete(slug) : markComplete(slug))}
      sections={lesson.sections}
      contentClassName="w-auto! -mx-3 rounded-3xl bg-background px-4 py-6 shadow-lg shadow-black/5 sm:-mx-4 sm:px-7 sm:py-8 lg:-mx-8 lg:px-8"
      renderSection={(section: Section, onQuizActiveChange) =>
        isGate && (section.kind === "quiz" || section.kind === "assessment") ? (
          <div className="space-y-7">
            <CommitGate
              outcome={outcome}
              rule={
                questions
                  ? `You need ${needed} of ${questions.length} correct answers (${PASS_MARK}%).`
                  : "Work through every section, then open Results. The pass rules are listed below."
              }
              opens={level < MODULES.length ? `level ${level + 1}` : "the Grand Reading Room"}
              ability={
                topic.slug === "database-fundamentals"
                  ? "filed records"
                  : "records from " + chapters[level - 1]!.name
              }
              passedBefore={completed || !!records[slug]?.passed}
              lastScore={records[slug]?.last}
              onRetry={() => {
                setOutcome(null);
                setAttempt((n) => n + 1);
              }}
            />
            <SectionRenderer
              key={attempt}
              section={section}
              onQuizActiveChange={onQuizActiveChange}
            />
          </div>
        ) : (
          <SectionRenderer section={section} onQuizActiveChange={onQuizActiveChange} />
        )
      }
    />
  );
}
