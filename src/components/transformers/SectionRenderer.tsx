import { SectionRenderer as BaseSectionRenderer } from "@/components/python/SectionRenderer";
import type { TransformerSection } from "@/lessons/transformers/foundations-content";
import { CodeBlock } from "./CodeBlock";
import { PipelineVisual } from "./what-is-a-transformer/PipelineVisual";
import { QuadraticGrowthVisual } from "./what-is-a-transformer/QuadraticGrowthVisual";
import { RnnVsTransformerVisual } from "./what-is-a-transformer/RnnVsTransformerVisual";
import { TensorShapeVisual } from "./what-is-a-transformer/TensorShapeVisual";
import { WeightedSumVisual } from "./what-is-a-transformer/WeightedSumVisual";
import { WordInContextVisual } from "./what-is-a-transformer/WordInContextVisual";

const VISUALS = {
  "rnn-vs-transformer": RnnVsTransformerVisual,
  "word-in-context": WordInContextVisual,
  "transformer-pipeline": PipelineVisual,
  "weighted-sum": WeightedSumVisual,
  "tensor-shape": TensorShapeVisual,
  "quadratic-growth": QuadraticGrowthVisual,
} as const;

export function SectionRenderer({
  section,
  onQuizActiveChange,
  index,
}: {
  section: TransformerSection;
  onQuizActiveChange?: (active: boolean) => void;
  index?: number;
}) {
  if (section.kind === "visual") {
    const Visual = VISUALS[section.id];
    return <Visual caption={section.caption} />;
  }
  if (section.kind === "code") {
    return <CodeBlock code={section.code} caption={section.caption} language={section.language} />;
  }
  return (
    <BaseSectionRenderer section={section} onQuizActiveChange={onQuizActiveChange} index={index} />
  );
}
