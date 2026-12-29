import { useEffect, useMemo, useState } from "react";
import { PASS_MARK, isFinalQuiz } from "@/components/journey/rules";
import type { JourneyLesson, JourneyLevel } from "@/components/journey/types";
import { nextLesson, useJourney } from "@/components/journey/useJourney";
import { DATABRICKS_MODULES } from "@/lessons/databricks/curriculum";
import { CATEGORY_BY_SLUG } from "@/lessons/roadmap";
import { DATABRICKS_JOURNEY } from "./theme";

const REVIEW_KEY = "stackblueprint-databricks-review";

const lessonOf = (moduleSlug: string, lessonSlug: string) =>
  DATABRICKS_MODULES.find((module) => module.slug === moduleSlug)?.lessons.find(
    (lesson) => lesson.slug === lessonSlug,
  );

/** True once a lesson has content. */
export const isLessonReady = (moduleSlug: string, lessonSlug: string) =>
  !!lessonOf(moduleSlug, lessonSlug)?.sections.length;

function readReviews(): Record<string, string[]> {
  try {
    return JSON.parse(localStorage.getItem(REVIEW_KEY) ?? "{}") ?? {};
  } catch {
    return {};
  }
}

/** Remembers which lessons the last quiz attempt pointed back to, so the map can list them. */
export function saveReview(quizSlug: string, lessonSlugs: string[]) {
  try {
    localStorage.setItem(REVIEW_KEY, JSON.stringify({ ...readReviews(), [quizSlug]: lessonSlugs }));
  } catch {
    // Storage can be blocked. The quiz page still shows the lessons.
  }
}

export type Quarantine = {
  score: number;
  /** Correct answers still missing for a pass. */
  short: number;
  /** Lessons behind the missed questions. Empty when they are not known. */
  review: JourneyLesson[];
  quizPath: string;
};

/** Set when the latest attempt at a level's final quiz did not pass. */
function quarantineOf(
  level: JourneyLevel | undefined,
  reviews: Record<string, string[]>,
): Quarantine | null {
  const quiz = level?.quiz;
  if (!level || !quiz || quiz.passed || quiz.lastScore === undefined) return null;
  const section = lessonOf(level.slug, quiz.slug)?.sections.find((s) => s.kind === "quiz");
  const total = section?.kind === "quiz" ? section.questions.length : 0;
  const slugs = reviews[quiz.slug] ?? [];
  return {
    score: quiz.lastScore,
    short: Math.max(
      1,
      Math.ceil((total * PASS_MARK) / 100) - Math.round((quiz.lastScore * total) / 100),
    ),
    review: level.lessons.filter((lesson) => slugs.includes(lesson.slug)),
    quizPath: quiz.path,
  };
}

/** The Databricks journey, shared by the map, the list and the module pages. */
export function useDatabricksJourney() {
  const journey = useJourney(CATEGORY_BY_SLUG.databricks!, DATABRICKS_JOURNEY, isLessonReady);
  const [reviews, setReviews] = useState<Record<string, string[]>>({});
  useEffect(() => setReviews(readReviews()), []);
  const { levels, position } = journey;
  const quarantine = useMemo(
    () => quarantineOf(levels[position], reviews),
    [levels, position, reviews],
  );
  return { ...journey, quarantine };
}

/** Button text for a level. It always names the exact lesson it opens. */
export function continueLabel(level: JourneyLevel) {
  const next = nextLesson(level);
  if (!next) return null;
  if (isFinalQuiz(next.slug)) {
    const failed = !!level.quiz && level.quiz.lastScore !== undefined;
    return failed ? `Clean and retry: ${next.title}` : `Take the quiz: ${next.title}`;
  }
  return `${level.completedCount ? "Continue" : "Start"}: ${next.title}`;
}
