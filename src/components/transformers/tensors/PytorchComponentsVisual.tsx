import { VisualPlayer, type VisualStep } from "@/components/lesson/VisualPlayer";
import { Arrow, Box, Label } from "../llm-lifecycle/diagram-parts";

const STEPS: readonly VisualStep[] = [
  {
    label: "1. Tensor library",
    note: "Creates and performs mathematical operations on multidimensional arrays.",
  },
  {
    label: "2. Autograd",
    note: "Automatically calculates gradients during neural network training.",
  },
  {
    label: "3. Neural network library",
    note: "Provides layers, activation functions, loss functions and optimizers.",
  },
  {
    label: "Working together",
    note: "The neural network library builds on the tensor library and autograd.",
  },
];

export function PytorchComponentsVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      compact
      caption={caption}
      steps={STEPS}
      renderStep={(step) => {
        const all = step === 3;
        const tensor = step === 0 || all;
        const auto = step === 1 || all;
        const nn = step === 2 || all;
        const top = step === 1 || all;
        return (
          <div className="overflow-x-auto">
            <svg
              viewBox="0 0 600 240"
              className="mx-auto w-full min-w-[440px] max-w-[600px]"
              role="img"
              aria-label="PyTorch has a tensor library, autograd and a neural network library"
            >
              <Box x={40} y={20} w={200} h={70} tone="violet" active={tensor} />
              <Label x={140} y={52} lines={["Tensor library"]} size={15} bold />
              <Label x={140} y={73} lines={["multidimensional arrays"]} size={11} muted />

              <Box x={360} y={20} w={200} h={70} tone="sky" active={auto} />
              <Label x={460} y={52} lines={["Autograd"]} size={15} bold />
              <Label x={460} y={73} lines={["automatic gradients"]} size={11} muted />

              <Box x={195} y={150} w={210} h={70} tone="amber" active={nn} />
              <Label x={300} y={182} lines={["Neural network library"]} size={15} bold />
              <Label x={300} y={203} lines={["layers, losses, optimizers"]} size={11} muted />

              <Arrow d="M 252 46 L 346 46" end={[348, 46]} angle={0} on={top} tone="sky" />
              <Arrow d="M 348 66 L 254 66" end={[252, 66]} angle={180} on={top} tone="sky" />

              <Arrow
                d="M 140 96 L 214 144"
                end={[217, 146]}
                angle={33}
                on={nn}
                tone="amber"
                flow={nn ? { x: [140, 214], y: [96, 144] } : undefined}
              />
              <Arrow
                d="M 460 96 L 386 144"
                end={[383, 146]}
                angle={147}
                on={nn}
                tone="amber"
                flow={nn ? { x: [460, 386], y: [96, 144] } : undefined}
              />
            </svg>
          </div>
        );
      }}
    />
  );
}
