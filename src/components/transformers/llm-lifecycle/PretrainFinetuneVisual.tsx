import { VisualPlayer, type VisualStep } from "@/components/lesson/VisualPlayer";
import { Arrow, Box, Group, Label } from "./diagram-parts";

const STEPS: readonly VisualStep[] = [
  {
    label: "Raw text",
    note: "Pretraining starts with large amounts of raw, unlabeled text.",
  },
  {
    label: "Pretraining",
    note: "Training on next-word prediction produces a pretrained LLM, also called a foundation model.",
  },
  {
    label: "Basic capabilities",
    note: "After pretraining the model has a few basic capabilities.",
  },
  {
    label: "Labeled data",
    note: "The pretrained LLM is trained further on a smaller labeled dataset.",
  },
  {
    label: "Fine-tuned LLM",
    note: "The result is a fine-tuned LLM for specific tasks.",
  },
];

export function PretrainFinetuneVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      compact
      caption={caption}
      steps={STEPS}
      renderStep={(step) => (
        <div className="overflow-x-auto">
          <svg
            viewBox="0 0 820 330"
            className="w-full min-w-[560px]"
            role="img"
            aria-label="Raw text trains a pretrained LLM, which is fine-tuned with a labeled dataset"
          >
            {/* raw text */}
            <g className="text-foreground" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M 8 135 H 40 L 52 147 V 205 H 8 Z" />
              <path d="M 17 155 H 36 M 17 167 H 43 M 17 179 H 43 M 17 191 H 43" />
            </g>
            <Box x={62} y={115} w={165} h={110} tone="sky" active={step === 0} rx={20} />
            <Label
              x={76}
              y={141}
              anchor="start"
              size={14}
              lines={["• Internet texts", "• Books", "• Wikipedia", "• Research articles"]}
            />
            <Label
              x={135}
              y={250}
              size={13}
              lines={["Raw, unlabeled text", "(trillions of words)"]}
            />

            <Arrow
              d="M 238 170 H 322"
              end={[326, 170]}
              angle={0}
              on={step >= 1}
              tone="violet"
              flow={step === 1 ? { x: [238, 322], y: [170, 170] } : undefined}
            />
            <Label x={280} y={158} lines={["Train"]} />

            {/* pretrained model */}
            <Group show={step >= 1}>
              <g
                className={step === 1 ? "text-violet" : "text-foreground"}
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <path d="M 336 162 L 375 126 L 414 162" fill="none" />
                <path
                  d="M 344 156 V 196 H 406 V 156 L 375 128 Z"
                  fill="currentColor"
                  fillOpacity="0.1"
                />
                <path d="M 365 196 V 178 Q 375 164 385 178 V 196" fill="none" />
              </g>
              <Label x={375} y={218} bold size={14} lines={["Pretrained LLM"]} />
              <Label x={375} y={236} lines={["(foundation model)"]} />
            </Group>

            {/* capabilities */}
            <Arrow
              d="M 375 120 V 48 H 447"
              end={[452, 48]}
              angle={0}
              on={step >= 2}
              tone="violet"
            />
            <Group show={step >= 2}>
              <Box x={455} y={18} w={200} h={62} tone="violet" active={step === 2} rx={20} />
              <Label
                x={472}
                y={43}
                anchor="start"
                size={14}
                lines={["• Text completion", "• Few-shot capabilities"]}
              />
            </Group>

            {/* fine-tuning */}
            <Arrow
              d="M 424 170 H 546"
              end={[551, 170]}
              angle={0}
              on={step >= 4}
              tone="mint"
              flow={step === 4 ? { x: [424, 546], y: [170, 170] } : undefined}
            />
            <Label x={485} y={158} lines={["Train"]} />
            <Group show={step >= 3}>
              <g
                className={step === 3 ? "text-amber" : "text-foreground"}
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  d="M 455 262 V 305 C 455 319 515 319 515 305 V 262"
                  fill="currentColor"
                  fillOpacity="0.1"
                />
                <ellipse cx="485" cy="262" rx="30" ry="9" fill="currentColor" fillOpacity="0.1" />
                <path
                  d="M 455 277 C 455 290 515 290 515 277 M 455 292 C 455 305 515 305 515 292"
                  fill="none"
                />
              </g>
              <Label x={526} y={294} anchor="start" size={14} lines={["Labeled dataset"]} />
            </Group>
            <Arrow
              d="M 485 250 V 178"
              end={[485, 173]}
              angle={-90}
              on={step >= 3}
              tone="amber"
              flow={step === 3 ? { x: [485, 485], y: [250, 178] } : undefined}
            />

            <Group show={step >= 4}>
              <Box x={556} y={108} w={205} h={128} tone="mint" active={step === 4} rx={22} />
              <Label
                x={572}
                y={132}
                anchor="start"
                size={14}
                lines={[
                  "• Classification",
                  "• Summarization",
                  "• Translation",
                  "• Personal assistant",
                  "• …",
                ]}
              />
              <g className="text-amber" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle
                  cx="786"
                  cy="164"
                  r="17"
                  fill="currentColor"
                  fillOpacity={step === 4 ? 0.35 : 0.08}
                />
                <path d="M 779 180 V 192 H 793 V 180 M 786 136 V 128 M 806 144 L 812 138 M 766 144 L 760 138" />
              </g>
              <Label x={660} y={258} bold size={14} lines={["Fine-tuned LLM"]} />
            </Group>
          </svg>
        </div>
      )}
    />
  );
}
