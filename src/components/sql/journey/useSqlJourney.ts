import { useEffect, useMemo, useState } from "react";
import type { JourneyLesson, JourneyLevel, JourneyRegion } from "@/components/journey/types";
import { LESSON_REACH, PASS_MARK } from "@/components/journey/rules";
import { STATUS_LABEL } from "@/components/journey/ui";
import { nextLesson, useJourney } from "@/components/journey/useJourney";
import { useQuizRecords } from "@/hooks/use-quiz-records";
import { FOUNDATION_TOPICS } from "@/lessons/outline/sql/foundations-content";
import { QUERYING_TOPICS } from "@/lessons/outline/sql/querying-content";
import { SPECIALIZED_TOPICS } from "@/lessons/outline/sql/specialized-content";
import { WINDOW_FUNCTION_TOPICS } from "@/lessons/outline/sql/window-functions-content";
import { CATEGORY_BY_SLUG } from "@/lessons/roadmap";
import { useReviews, type Review } from "./review";
import { SQL_JOURNEY, isSqlFinalQuiz } from "./theme";

export const SQL_CATEGORY = CATEGORY_BY_SLUG["sql-mastery"]!;

type Outline = {
  lessons: { slug: string; subtitle?: string; ready?: boolean; quizQuestions?: number }[];
};
const TOPICS = {
  ...FOUNDATION_TOPICS,
  ...QUERYING_TOPICS,
  ...SPECIALIZED_TOPICS,
  ...WINDOW_FUNCTION_TOPICS,
} as Record<string, Outline>;

export const outlineOf = (moduleSlug: string, lessonSlug: string) =>
  TOPICS[moduleSlug]?.lessons.find((lesson) => lesson.slug === lessonSlug);

/** True once a lesson has content. */
export const isLessonReady = (moduleSlug: string, lessonSlug: string) =>
  !!outlineOf(moduleSlug, lessonSlug)?.ready;

export type GateKind = "quiz" | "lessons";

export type SqlLevel = JourneyLevel & {
  gate: GateKind;
  /** Nothing published yet. This stop is optional. */
  waiting: boolean;
  /** Published lessons that come before the gate. */
  steps: JourneyLesson[];
  references: JourneyLesson[];
  stepsLeft: number;
};

const isReference = (slug: string) => slug.endsWith("-cheatsheet");

function toSqlLevel(level: JourneyLevel, passedBefore: boolean): SqlLevel {
  const gate: GateKind = level.quiz ? "quiz" : "lessons";
  const steps = level.lessons.filter(
    (l) => l.ready && !isSqlFinalQuiz(l.slug) && !isReference(l.slug),
  );
  const stepsLeft = steps.filter((l) => !l.completed).length;
  const completed = level.quiz
    ? level.quiz.passed || passedBefore
    : steps.length > 0 && stepsLeft === 0;
  const lessons = level.lessons
    .filter((l) => !isReference(l.slug) && (!isSqlFinalQuiz(l.slug) || l.ready))
    .map((l) => (l.slug === level.quiz?.slug && completed ? { ...l, completed: true } : l));
  return {
    ...level,
    references: level.lessons.filter((l) => l.ready && isReference(l.slug)),
    lessons,
    readyCount: lessons.filter((l) => l.ready).length,
    completedCount: lessons.filter((l) => l.ready && l.completed).length,
    refreshDue: completed && (level.refreshDue || (level.quiz?.lastScore ?? 100) < 90),
    gate,
    steps,
    stepsLeft,
    waiting: !level.quiz && !steps.length,
    status: completed ? "completed" : "upcoming",
    quiz: level.quiz && { ...level.quiz, passed: level.quiz.passed || passedBefore },
  };
}

/** Set when the latest attempt at the current level's quiz did not pass. */
export type Rollback = { score: number; need: string; review: JourneyLesson[]; quizPath: string };

function rollbackOf(level: SqlLevel | undefined, reviews: Record<string, Review>): Rollback | null {
  const quiz = level?.quiz;
  if (!level || !quiz || quiz.passed || quiz.lastScore === undefined) return null;
  const saved = reviews[quiz.slug];
  return {
    score: quiz.lastScore,
    need: saved?.need || gateRule(level),
    review: level.lessons.filter((lesson) => saved?.lessons.includes(lesson.slug)),
    quizPath: quiz.path,
  };
}

/** True when the query has reached the gate, so there is something to say about it. */
export const isAtGate = (level: SqlLevel, rollback: Rollback | null) =>
  !!rollback || (level.gate === "quiz" && level.stepsLeft === 0);

/** The SQL journey, shared by the 3D world, the list and the module pages. */
export function useSqlJourney() {
  const base = useJourney(SQL_CATEGORY, SQL_JOURNEY, isLessonReady);
  const records = useQuizRecords();
  const reviews = useReviews();
  // Quiz scores load right after the first render, so the map waits one commit before it moves.
  const [settled, setSettled] = useState(false);
  useEffect(() => setSettled(base.loaded), [base.loaded]);

  const journey = useMemo(() => {
    const levels = base.levels.map((level) =>
      toSqlLevel(level, !!(level.quiz && records[level.quiz.slug]?.passed)),
    );
    const current = levels.findIndex((l) => l.status !== "completed" && !l.waiting);
    /** Index of the current level, or `levels.length` once nothing published is left. */
    const position = current === -1 ? levels.length : current;
    if (levels[position]) levels[position].status = "current";
    const here = levels[position];
    const share = here?.steps.length ? 1 - here.stepsLeft / here.steps.length : 0;
    const regions: JourneyRegion[] = base.regions.map((region, r) => ({
      ...region,
      completed: levels.filter((l) => l.region === r).every((l) => l.status === "completed"),
    }));
    return {
      levels,
      regions,
      position,
      /** Where the query stands, in levels, including the way earned by finishing lessons. */
      place: position + share * LESSON_REACH,
      stepsLeft: here?.stepsLeft ?? 0,
      completedLessons: levels.reduce((n, l) => n + l.completedCount, 0),
      readyLessons: levels.reduce((n, l) => n + l.readyCount, 0),
      completedLevels: levels.filter((l) => l.status === "completed").length,
      waitingLevels: levels.filter((l) => l.waiting).length,
      rollback: rollbackOf(here, reviews),
      rollbacks: levels.map((l) => rollbackOf(l, reviews)),
    };
  }, [base, records, reviews]);

  return { ...journey, loaded: base.loaded && settled };
}

/** What a level is right now, in words. */
export const stateLabel = (level: SqlLevel) =>
  level.refreshDue
    ? "Ready for a refresh"
    : level.status === "completed"
      ? STATUS_LABEL.completed
      : level.readyCount === 0
        ? "Coming soon"
        : level.waiting
          ? "Coming soon"
          : STATUS_LABEL[level.status];

/** Button text for a level. It always names the exact lesson it opens. */
export function continueLabel(level: SqlLevel) {
  const next = nextLesson(level);
  if (!next) return null;
  if (next.slug === level.quiz?.slug)
    return level.quiz.lastScore !== undefined
      ? `Run it again: ${next.title}`
      : `Take the quiz: ${next.title}`;
  return `${level.completedCount ? "Continue" : "Start"}: ${next.title}`;
}

/** What to do in a level and what opens its gate, in the same words on the map and module page. */
export function sqlGuide(level: SqlLevel, levelCount: number) {
  const next = level.status === "completed" ? undefined : nextLesson(level);
  const { quiz, gate } = level;
  const unpublished = level.readyCount === 0;
  const failed = !!quiz && !quiz.passed && quiz.lastScore !== undefined;
  const ahead = level.number < levelCount ? `level ${level.number + 1}` : "the Grand Reading Room";

  const action =
    level.refreshDue && quiz
      ? { label: `Refresh: ${quiz.title}`, to: quiz.path }
      : next
        ? { label: continueLabel(level)!, to: next.path }
        : level.status === "completed"
          ? { label: "Review this level", to: level.href }
          : { label: "See the planned lessons", to: level.href };

  let goal: string;
  if (unpublished)
    goal = "The lessons for this level are still being written. Your query can travel past it.";
  else if (gate === "lessons")
    goal =
      level.status === "completed"
        ? `This module has no final quiz. You finished its lessons, so the Commit Gate to ${ahead} is open.`
        : `This module has no final quiz. Finish ${level.steps.length === 1 ? "its lesson" : `all ${level.steps.length} lessons`} to open the Commit Gate to ${ahead}.`;
  else if (level.refreshDue)
    goal = `You passed this level, last scoring ${quiz!.lastScore}%. A quick retake will help you remember it.`;
  else if (quiz!.passed) goal = `COMMIT. Final quiz passed, and the gate to ${ahead} is open.`;
  else if (failed)
    goal = `ROLLBACK. Your last score was ${quiz!.lastScore}%. Your lessons are safe, and you can run the quiz again.`;
  else goal = `${gateRule(level)} This opens the Commit Gate to ${ahead}.`;

  if (failed && quiz) {
    action.label = "Try again · " + quiz.title;
    action.to = quiz.path;
  }
  return { action, goal, failed, unpublished, retry: level.refreshDue || failed };
}

export function gateRule(level: SqlLevel) {
  const quiz = level.quiz;
  if (!quiz)
    return level.waiting
      ? "Lessons are coming soon. You can pass this stop."
      : "Finish every published lesson to open the gate.";
  const total = outlineOf(level.slug, quiz.slug)?.quizQuestions;
  if (total)
    return (
      "Answer " +
      Math.ceil((total * PASS_MARK) / 100) +
      " of " +
      total +
      " questions correctly (" +
      PASS_MARK +
      "%)."
    );
  return (
    "Earn at least " +
    (level.slug === "ranking-distribution" ? "50 of 62" : "80 of 100") +
    " points and meet every assessment rule."
  );
}
