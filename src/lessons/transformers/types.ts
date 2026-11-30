import type { Section } from "@/lessons/types";

export type TransformerVisualId =
  | "rnn-vs-transformer"
  | "word-in-context"
  | "transformer-pipeline"
  | "weighted-sum"
  | "tensor-shape"
  | "quadratic-growth";

/** Generic sections reuse the shared lesson renderer; `visual` adds the track's own animations. */
export type TransformerSection =
  | Extract<
      Section,
      {
        kind:
          | "prose"
          | "code"
          | "interactive-code"
          | "table"
          | "callout"
          | "list"
          | "image"
          | "image-carousel"
          | "takeaways"
          | "quiz";
      }
    >
  | { kind: "visual"; id: TransformerVisualId; caption?: string };

export type TransformerLesson = {
  slug: string;
  title: string;
  subtitle: string;
  sections: TransformerSection[];
};
