import { SectionRenderer as DataSectionRenderer } from "@/components/data-engineering/SectionRenderer";
import { FlowPlayer } from "@/components/databricks/fundamentals/FlowPlayer";
import type { GitSection } from "@/lessons/git-github/types";

import { References } from "./References";
import { ANALOGIES } from "./introduction-to-git-and-github/analogies";
import { COMMAND_FLOWS } from "./introduction-to-git-and-github/command-flows";
import { PairFlow } from "./introduction-to-git-and-github/PairFlow";
import { PipelineRecoveryFlow } from "./introduction-to-git-and-github/PipelineRecoveryFlow";
import { TimeMachineFlow } from "./introduction-to-git-and-github/TimeMachineFlow";

const VISUALS = {
  "time-machine": TimeMachineFlow,
  "pipeline-recovery": PipelineRecoveryFlow,
};

/** Draws the Git visuals here and leaves every other section to the shared renderer. */
export function SectionRenderer({
  section,
  onQuizActiveChange,
}: {
  section: GitSection;
  onQuizActiveChange: (active: boolean) => void;
}) {
  switch (section.kind) {
    case "git-visual": {
      const Visual = VISUALS[section.id];
      return <Visual caption={section.caption} />;
    }
    case "git-analogy":
      return <PairFlow pair={ANALOGIES[section.id]} caption={section.caption} />;
    case "git-commands":
      return <FlowPlayer scene={COMMAND_FLOWS[section.id]} caption={section.caption} />;
    case "references":
      return <References items={section.items} />;
    default:
      return <DataSectionRenderer section={section} onQuizActiveChange={onQuizActiveChange} />;
  }
}
