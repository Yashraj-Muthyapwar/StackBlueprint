import { isFinalQuiz } from "@/components/journey/rules";
import type { JourneyLevel } from "@/components/journey/types";
import { nextLesson, useJourney } from "@/components/journey/useJourney";
import { GIT_MODULES } from "@/lessons/outline/git-github/curriculum";
import { CATEGORY_BY_SLUG } from "@/lessons/roadmap";
import { GIT_JOURNEY } from "./theme";

/** True once a lesson has content. */
const isLessonReady = (moduleSlug: string, lessonSlug: string) =>
  !!GIT_MODULES.find((module) => module.slug === moduleSlug)?.lessons.find(
    (lesson) => lesson.slug === lessonSlug,
  )?.ready;

/** The Git and GitHub journey, shared by the 3D view and the module pages. */
export const useGitJourney = () =>
  useJourney(CATEGORY_BY_SLUG["git-github"]!, GIT_JOURNEY, isLessonReady);

/** Number of a module on the line, starting at 1. */
export const levelNumber = (topic: string) =>
  GIT_MODULES.findIndex((module) => module.slug === topic) + 1;

/** Button text for a level. It always names the exact lesson it opens. */
export function continueLabel(level: JourneyLevel) {
  const next = nextLesson(level);
  if (!next) return null;
  if (isFinalQuiz(next.slug))
    return `${level.quiz?.lastScore === undefined ? "Take" : "Retry"} the quiz: ${next.title}`;
  return `${level.completedCount ? "Continue" : "Start"}: ${next.title}`;
}
