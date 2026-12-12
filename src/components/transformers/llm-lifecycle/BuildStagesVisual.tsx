import { VisualPlayer, type VisualStep } from "@/components/lesson/VisualPlayer";
import { Arrow, Box, Group, Label } from "./diagram-parts";

const STEPS: readonly VisualStep[] = [
  {
    label: "Stage 1",
    note: "Steps 1 to 3: implement data preparation and sampling, the attention mechanism and the LLM architecture.",
  },
  {
    label: "Pretraining",
    note: "Step 4: pretrain the LLM on unlabeled data.",
  },
  {
    label: "Stage 2",
    note: "Steps 5 to 7: run the training loop, evaluate the model and load pretrained weights to obtain a foundation model.",
  },
  {
    label: "Stage 3",
    note: "Steps 8 and 9: fine-tune the foundation model into a classifier or a personal assistant.",
  },
];

const TOP = [
  { x: 10, w: 80, stage: 0, lines: ["1) Data", "preparation", "& sampling"] },
  { x: 100, w: 80, stage: 0, lines: ["2) Attention", "mechanism"] },
  { x: 190, w: 80, stage: 0, lines: ["3) LLM", "architecture"] },
  { x: 340, w: 74, stage: 2, lines: ["5) Training", "loop"] },
  { x: 418, w: 74, stage: 2, lines: ["6) Model", "evaluation"] },
  { x: 496, w: 74, stage: 2, lines: ["7) Load", "pretrained", "weights"] },
];

export function BuildStagesVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      compact
      caption={caption}
      steps={STEPS}
      renderStep={(step) => (
        <div className="overflow-x-auto">
          <svg
            viewBox="0 0 830 320"
            className="w-full min-w-[600px]"
            role="img"
            aria-label="Three stages: building an LLM, creating a foundation model, and fine-tuning it"
          >
            <Label x={136} y={18} bold size={15} lines={["STAGE 1"]} />
            <Label x={456} y={18} bold size={15} lines={["STAGE 2"]} />
            <Label x={745} y={18} bold size={15} lines={["STAGE 3"]} />

            {TOP.map((b) => {
              const active = step === b.stage;
              const cx = b.x + b.w / 2;
              return (
                <Group key={b.x} show={step >= b.stage}>
                  <Box
                    x={b.x}
                    y={34}
                    w={b.w}
                    h={66}
                    tone={b.stage === 0 ? "sky" : "violet"}
                    active={active}
                  />
                  <Label x={cx} y={b.lines.length === 3 ? 54 : 62} size={12} lines={b.lines} />
                  <Arrow
                    d={`M ${cx} 100 V 134`}
                    end={[cx, 139]}
                    angle={90}
                    on={step >= b.stage}
                    tone={b.stage === 0 ? "sky" : "violet"}
                    flow={active ? { x: [cx, cx], y: [100, 134] } : undefined}
                  />
                </Group>
              );
            })}

            <Box x={28} y={141} w={228} h={50} tone="sky" active={step === 0} />
            <Label x={142} y={171} bold size={14} lines={["Building an LLM"]} />

            <Group show={step >= 1}>
              <Box x={258} y={126} w={88} h={28} tone="amber" active={step === 1} rx={9} />
              <Label x={302} y={144} size={11} lines={["4) Pretraining"]} />
            </Group>
            <Arrow
              d="M 256 172 H 340"
              end={[345, 172]}
              angle={0}
              on={step >= 1}
              tone="amber"
              flow={step === 1 ? { x: [256, 340], y: [172, 172] } : undefined}
            />

            <Group show={step >= 1}>
              <Box x={346} y={141} w={228} h={50} tone="violet" active={step === 1 || step === 2} />
              <Label x={460} y={171} bold size={14} lines={["Foundation model"]} />
            </Group>

            <Arrow
              d="M 574 158 C 605 138 630 128 660 124"
              end={[666, 123]}
              angle={-9}
              on={step >= 3}
              tone="mint"
            />
            <Arrow
              d="M 574 176 C 605 204 630 220 660 232"
              end={[666, 234]}
              angle={20}
              on={step >= 3}
              tone="mint"
            />

            <Group show={step >= 3}>
              <Box x={578} y={74} w={90} h={28} tone="mint" rx={9} />
              <Label x={623} y={92} size={11} lines={["8) Fine-tuning"]} />
              <Box x={578} y={252} w={90} h={28} tone="mint" rx={9} />
              <Label x={623} y={270} size={11} lines={["9) Fine-tuning"]} />

              <Label x={745} y={56} size={11} lines={["Dataset with class labels"]} />
              <Arrow d="M 745 64 V 94" end={[745, 99]} angle={90} on={step >= 3} tone="amber" />
              <Box x={668} y={100} w={154} h={48} tone="mint" active={step === 3} />
              <Label x={745} y={129} bold size={14} lines={["Classifier"]} />

              <Box x={668} y={212} w={154} h={48} tone="mint" active={step === 3} />
              <Label x={745} y={241} bold size={14} lines={["Personal assistant"]} />
              <Arrow d="M 745 296 V 267" end={[745, 262]} angle={-90} on={step >= 3} tone="amber" />
              <Label x={745} y={312} size={11} lines={["Instruction dataset"]} />
            </Group>

            <Label
              x={142}
              y={222}
              size={12}
              muted
              lines={["Implement data sampling and", "understand the mechanisms"]}
            />
            <Label
              x={460}
              y={222}
              size={12}
              muted
              lines={["Pretrain on unlabeled data to get", "a model ready for fine-tuning"]}
            />
          </svg>
        </div>
      )}
    />
  );
}
