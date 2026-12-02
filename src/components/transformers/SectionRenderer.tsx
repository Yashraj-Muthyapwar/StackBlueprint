import { SectionRenderer as BaseSectionRenderer } from "@/components/python/SectionRenderer";
import type { TransformerSection } from "@/lessons/transformers/foundations-content";
import { CodeBlock } from "./CodeBlock";
import { AiNestingVisual } from "./intro-llms-transformers/AiNestingVisual";
import { AttentionHeVisual } from "./intro-llms-transformers/AttentionHeVisual";
import { NextTokenVisual } from "./intro-llms-transformers/NextTokenVisual";
import { PipelineVisual } from "./intro-llms-transformers/PipelineVisual";
import { PromptingModesVisual } from "./intro-llms-transformers/PromptingModesVisual";
import { RnnVsTransformerVisual } from "./intro-llms-transformers/RnnVsTransformerVisual";
import { TransformerTypesVisual } from "./intro-llms-transformers/TransformerTypesVisual";

const VISUALS = {
  "ai-nesting": AiNestingVisual,
  "prompting-modes": PromptingModesVisual,
  "rnn-vs-transformer": RnnVsTransformerVisual,
  "attention-he": AttentionHeVisual,
  "transformer-pipeline": PipelineVisual,
  "transformer-types": TransformerTypesVisual,
  "next-token": NextTokenVisual,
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
