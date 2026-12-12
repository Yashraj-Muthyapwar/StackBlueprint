import { lazy, Suspense } from "react";
import { ClientOnly } from "@/components/lesson/ClientOnly";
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

import { GenerationLoopVisual } from "./sequence-data/GenerationLoopVisual";
import { ShiftedTargetsVisual } from "./sequence-data/ShiftedTargetsVisual";
import { ThorProbabilityVisual } from "./sequence-data/ThorProbabilityVisual";
import { WordOrderVisual } from "./sequence-data/WordOrderVisual";

import { TonyMemoryVisual } from "./rnn-lstm/TonyMemoryVisual";
import { RnnUnrolledVisual } from "./rnn-lstm/RnnUnrolledVisual";
import { LstmGatesVisual } from "./rnn-lstm/LstmGatesVisual";
import { GradientFlowVisual } from "./rnn-lstm/GradientFlowVisual";
import { TranslationOrderVisual } from "./rnn-lstm/TranslationOrderVisual";
import { EncoderDecoderRnnVisual } from "./rnn-lstm/EncoderDecoderRnnVisual";
import { InformationPathVisual } from "./rnn-lstm/InformationPathVisual";

import { ChatInterfaceVisual } from "./llm-lifecycle/ChatInterfaceVisual";
import { PretrainFinetuneVisual } from "./llm-lifecycle/PretrainFinetuneVisual";
import { Gpt3DatasetVisual } from "./llm-lifecycle/Gpt3DatasetVisual";
import { BuildStagesVisual } from "./llm-lifecycle/BuildStagesVisual";
import { TrainingExampleVisual } from "./llm-lifecycle/TrainingExampleVisual";
import { PytorchComponentsVisual } from "./tensors/PytorchComponentsVisual";
import { TensorRanksVisual } from "./tensors/TensorRanksVisual";
import { TensorShapesVisual } from "./tensors/TensorShapesVisual";
import { AvengersTensorVisual } from "./tensors/AvengersTensorVisual";
import { TransformerTensorExplorer } from "./tensors/TransformerTensorExplorer";
import { LlmShapesVisual } from "./tensors/LlmShapesVisual";
import { Tensor3DVisual } from "./tensors/Tensor3DVisual";
import { DotProductVisual } from "./matrix-math/DotProductVisual";
import { MatrixMultiplyExplorer } from "./matrix-math/MatrixMultiplyExplorer";
import { ProjectionShapesVisual } from "./matrix-math/ProjectionShapesVisual";
import { AttentionScoresVisual } from "./matrix-math/AttentionScoresVisual";
import { SoftmaxCalculator } from "./matrix-math/SoftmaxCalculator";
import { AttentionMathFlowVisual } from "./matrix-math/AttentionMathFlowVisual";
import { NetworkArchitectureVisual } from "./neural-nets/NetworkArchitectureVisual";
import { DeepNetworkVisual } from "./neural-nets/DeepNetworkVisual";
import { TrainingCycleVisual } from "./neural-nets/TrainingCycleVisual";
import { GradientDescentExplorer } from "./neural-nets/GradientDescentExplorer";
import { ForwardGraphVisual, BackwardGraphVisual } from "./neural-nets/ComputationGraphVisual";
import { DataLoaderVisual } from "./neural-nets/DataLoaderVisual";
import { DataWorkersVisual } from "./neural-nets/DataWorkersVisual";

const ModuleAssessment = lazy(() => import("./assessment/ModuleAssessment"));
const FoundationsCheatsheet = lazy(() => import("./cheatsheet/FoundationsCheatsheet"));

const VISUALS = {
  "ai-nesting": AiNestingVisual,
  "prompting-modes": PromptingModesVisual,
  "rnn-vs-transformer": RnnVsTransformerVisual,
  "attention-he": AttentionHeVisual,
  "transformer-pipeline": PipelineVisual,
  "transformer-types": TransformerTypesVisual,
  "next-token": NextTokenVisual,
  "word-order": WordOrderVisual,
  "thor-probability": ThorProbabilityVisual,
  "shifted-targets": ShiftedTargetsVisual,
  "generation-loop": GenerationLoopVisual,
  "tony-memory": TonyMemoryVisual,
  "rnn-unrolled": RnnUnrolledVisual,
  "lstm-gates": LstmGatesVisual,
  "gradient-flow": GradientFlowVisual,
  "translation-order": TranslationOrderVisual,
  "encoder-decoder-rnn": EncoderDecoderRnnVisual,
  "information-path": InformationPathVisual,
  "chat-interface": ChatInterfaceVisual,
  "pretrain-finetune": PretrainFinetuneVisual,
  "gpt3-dataset": Gpt3DatasetVisual,
  "build-stages": BuildStagesVisual,
  "training-example": TrainingExampleVisual,
  "pytorch-components": PytorchComponentsVisual,
  "tensor-ranks": TensorRanksVisual,
  "tensor-shapes": TensorShapesVisual,
  "avengers-tensor": AvengersTensorVisual,
  "tensor-explorer": TransformerTensorExplorer,
  "llm-shapes": LlmShapesVisual,
  "tensor-3d-ops": Tensor3DVisual,
  "dot-product": DotProductVisual,
  "matrix-multiply": MatrixMultiplyExplorer,
  "projection-shapes": ProjectionShapesVisual,
  "attention-scores": AttentionScoresVisual,
  "softmax-calculator": SoftmaxCalculator,
  "attention-math-flow": AttentionMathFlowVisual,
  "network-architecture": NetworkArchitectureVisual,
  "deep-network": DeepNetworkVisual,
  "training-cycle": TrainingCycleVisual,
  "gradient-descent": GradientDescentExplorer,
  "forward-graph": ForwardGraphVisual,
  "backward-graph": BackwardGraphVisual,
  "data-loader": DataLoaderVisual,
  "data-workers": DataWorkersVisual,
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
  if (section.kind === "cheatsheet") {
    const fallback = <div className="h-96 animate-pulse rounded-2xl bg-surface-2/40" />;
    return (
      <ClientOnly fallback={fallback}>
        <Suspense fallback={fallback}>
          <FoundationsCheatsheet />
        </Suspense>
      </ClientOnly>
    );
  }
  if (section.kind === "assessment") {
    const fallback = <div className="h-96 animate-pulse rounded-2xl bg-surface-2/40" />;
    return (
      <ClientOnly fallback={fallback}>
        <Suspense fallback={fallback}>
          <ModuleAssessment />
        </Suspense>
      </ClientOnly>
    );
  }
  if (section.kind === "code") {
    return <CodeBlock code={section.code} caption={section.caption} language={section.language} />;
  }
  return (
    <BaseSectionRenderer section={section} onQuizActiveChange={onQuizActiveChange} index={index} />
  );
}
