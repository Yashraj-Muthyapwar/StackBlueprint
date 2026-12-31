import { useEffect, useMemo, useState } from "react";
import { useProgress } from "@/hooks/use-progress";
import { useQuizRecords } from "@/hooks/use-quiz-records";
import { sectionPatterns, type RoadmapCategory } from "@/lessons/roadmap";
import { LESSON_REACH, isFinalQuiz as endsLikeFinalQuiz, refreshDue } from "./rules";
import type { JourneyLevel, JourneyRegion, PlainTheme } from "./types";

/**
 * Turns existing roadmap data and lesson progress into levels. A level is cleared
 * by passing its final quiz, so lessons published later never undo a pass. The
 * first level that is not cleared is the current level. A module is locked only when the
 * roadmap says so: every other level stays open to explore in any order.
 */
export function useJourney(
  category: RoadmapCategory,
  theme: PlainTheme,
  isLessonReady: (moduleSlug: string, lessonSlug: string) => boolean,
) {
  const { completedLessons } = useProgress();
  const records = useQuizRecords();
  // Progress is read from localStorage after mount, in the same commit as this flag.
  const [loaded, setLoaded] = useState(false);
  useEffect(() => setLoaded(true), []);

  const journey = useMemo(() => {
    const done = new Set(completedLessons);
    const isFinalQuiz = theme.isFinalQuiz ?? endsLikeFinalQuiz;
    const levels: JourneyLevel[] = [];
    const regions: JourneyRegion[] = [];
    let currentTaken = false;

    (category.sections ?? []).forEach((section, region) => {
      const modules = sectionPatterns(section);
      for (const module of modules) {
        const extra = theme.modules[module.slug];
        const lessons = module.lessons.map((lesson) => ({
          slug: lesson.slug,
          title: lesson.title,
          path: lesson.path,
          completed: done.has(lesson.slug) || done.has(`${module.slug}-${lesson.slug}`),
          ready: isLessonReady(module.slug, lesson.slug),
        }));
        const completedCount = lessons.filter((l) => l.completed).length;
        const quizLesson = lessons.find((l) => isFinalQuiz(l.slug));
        const record = quizLesson && records[quizLesson.slug];
        const completed = quizLesson
          ? quizLesson.completed
          : lessons.length > 0 && completedCount === lessons.length;
        const current = !completed && !module.locked && !currentTaken;
        currentTaken ||= current;
        levels.push({
          slug: module.slug,
          number: levels.length + 1,
          title: module.title.replace(/^\d+\.\s*/, ""),
          blurb: module.blurb,
          href: module.path ?? `${category.overviewPath}/${module.slug}`,
          region,
          status: completed
            ? "completed"
            : module.locked
              ? "locked"
              : current
                ? "current"
                : "upcoming",
          lessons,
          completedCount,
          readyCount: lessons.filter((l) => l.ready).length,
          quiz: quizLesson?.ready
            ? { ...quizLesson, lastScore: record?.last, passed: quizLesson.completed }
            : undefined,
          refreshDue: completed && !!record && refreshDue(record.last, record.at),
          objectives: extra?.objectives ?? [],
          landmark: extra?.landmark ?? "signpost",
        });
      }
      const place = theme.regions[region % theme.regions.length]!;
      regions.push({
        title: section.title,
        blurb: section.blurb,
        place: place.place,
        biome: place.biome ?? "meadow",
        completed: levels.filter((l) => l.region === region).every((l) => l.status === "completed"),
      });
    });

    const currentIndex = levels.findIndex((l) => l.status === "current");
    const position = currentIndex === -1 ? levels.length : currentIndex;
    // Each finished lesson moves the explorer closer to the gate, never through it.
    const steps = levels[position]?.lessons.filter((l) => l.ready && !isFinalQuiz(l.slug)) ?? [];
    const taken = steps.filter((l) => l.completed).length;
    return {
      levels,
      regions,
      /** Index of the current level, or `levels.length` once everything is complete. */
      position,
      /** Where the explorer stands, in levels, including the steps taken by finishing lessons. */
      place: position + (steps.length ? (taken / steps.length) * LESSON_REACH : 0),
      lessonsLeft: steps.length - taken,
      completedLessons: levels.reduce((n, l) => n + l.completedCount, 0),
      totalLessons: levels.reduce((n, l) => n + l.lessons.length, 0),
      completedLevels: levels.filter((l) => l.status === "completed").length,
    };
  }, [category, theme, isLessonReady, completedLessons, records]);

  return { ...journey, loaded };
}

/** The lesson to open next in a level: the first unfinished one that is published. */
export const nextLesson = (level: JourneyLevel) =>
  level.lessons.find((l) => !l.completed && l.ready);
