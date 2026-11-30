import { whatIsATransformer } from "./foundations-content";
import type { TransformerLesson } from "./types";

/**
 * Lesson content for the Transformers track, keyed by module slug.
 * A lesson with no entry here renders the global "Lesson Content Coming Soon" state.
 */
export const TRANSFORMER_TOPICS: Record<string, { lessons: TransformerLesson[] }> = {
  foundations: { lessons: [whatIsATransformer] },
};
