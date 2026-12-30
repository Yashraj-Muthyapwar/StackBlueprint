import type { LucideIcon } from "lucide-react";

/** A lesson without its text. The files in `./outline` are generated from the lesson files. */
export type LessonOutline = {
  slug: string;
  title: string;
  subtitle?: string;
  tag?: string;
  kind?: string;
  path?: string;
  icon?: LucideIcon;
  spotIt?: string[];
  /** False while the lesson is still a placeholder. */
  ready: boolean;
  /** How many questions the lesson's quiz has, when it has one. */
  quizQuestions?: number;
};

export type TopicOutline = {
  slug: string;
  title: string;
  blurb: string;
  lessons: LessonOutline[];
};
export type TopicOutlines = Record<string, TopicOutline>;

/** The same topics as the full content, with outlines in place of the lessons. */
export type Outlined<T extends Record<string, { lessons: unknown }>> = {
  [K in keyof T]: Omit<T[K], "lessons"> & { lessons: LessonOutline[] };
};

/** Lessons by module, for tracks that describe their modules in the roadmap. */
export type LessonGroups = Record<string, { slug?: string; lessons: LessonOutline[] }>;

export type ModuleOutline = TopicOutline & {
  path: string;
  lessons: (LessonOutline & { path: string })[];
};

export type CurriculumOutline = { title: string; blurb: string; modules: TopicOutline[] };

/** A DSA module. */
export type PatternOutline = {
  slug: string;
  title: string;
  blurb: string;
  category: string;
  lessons: { builder: LessonOutline; icon: LucideIcon }[];
};
