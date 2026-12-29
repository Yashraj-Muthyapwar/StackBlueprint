import { useJourney } from "@/components/journey/useJourney";
import { MONGODB_TOPICS } from "@/lessons/mongodb/nosql-concepts-content";
import { CATEGORY_BY_SLUG } from "@/lessons/roadmap";
import { MONGODB_JOURNEY } from "./theme";

/** True once a lesson has content. */
export const isLessonReady = (moduleSlug: string, lessonSlug: string) =>
  !!MONGODB_TOPICS[moduleSlug]?.lessons.find((lesson) => lesson.slug === lessonSlug)?.sections
    .length;

/** The MongoDB journey, shared by the map and the module pages. */
export const useMongoJourney = () =>
  useJourney(CATEGORY_BY_SLUG["mongodb"]!, MONGODB_JOURNEY, isLessonReady);
