import { SectionRenderer as DataSectionRenderer } from "@/components/data-engineering/SectionRenderer";
import type { GitSection } from "@/lessons/git-github/types";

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
  if (section.kind === "git-visual") {
    const Visual = VISUALS[section.id];
    return <Visual caption={section.caption} />;
  }
  return <DataSectionRenderer section={section} onQuizActiveChange={onQuizActiveChange} />;
}
