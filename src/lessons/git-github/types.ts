import type { LessonContent, Section } from "../types";

export type GitSection = Section;

export type GitModule = {
  slug: string;
  title: string;
  blurb: string;
  /** A lesson with an empty `sections` array is not written yet. */
  lessons: (Omit<LessonContent, "sections"> & { sections: GitSection[] })[];
};
