import type { LessonContent } from "../types";

export type DatabricksModule = {
  slug: string;
  title: string;
  blurb: string;
  lessons: LessonContent[];
};
