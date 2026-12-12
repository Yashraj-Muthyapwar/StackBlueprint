import { motion } from "motion/react";
import { VisualPlayer, type VisualStep } from "@/components/lesson/VisualPlayer";
import { Arrow, Box, Label } from "../llm-lifecycle/diagram-parts";

const FORWARD: readonly VisualStep[] = [
  { label: "Inputs", note: "x₁ is the input data. w₁ is a trainable weight." },
  { label: "Multiply", note: "u = w₁ × x₁ is an intermediate result in the computation graph." },
  { label: "Add bias", note: "The trainable bias b is added: z = u + b." },
  { label: "Activation", note: "The activation function σ turns z into the output a = σ(z)." },
  { label: "Loss", note: "The loss compares the output a with the target label y." },
];

const BACKWARD: readonly VisualStep[] = [
  {
    label: "Start at the loss",
    note: "Backpropagation starts at the loss and works from right to left: ∂L/∂a.",
  },
  { label: "Through the activation", note: "Next comes da/dz, the effect of z on a." },
  { label: "To the bias", note: "∂L/∂b = ∂z/∂b × da/dz × ∂L/∂a" },
  { label: "To the intermediate result", note: "∂z/∂u carries the gradient back to u." },
  { label: "To the weight", note: "∂L/∂w₁ = ∂u/∂w₁ × ∂z/∂u × da/dz × ∂L/∂a" },
];

function Node({ x, w, text, on }: { x: number; w: number; text: string; on: boolean }) {
  return (
    <>
      <Box x={x} y={102} w={w} h={36} rx={8} tone="violet" active={on} />
      <Label x={x + w / 2} y={125} lines={[text]} size={13} />
    </>
  );
}

function Op({ x, symbol }: { x: number; symbol: string }) {
  return (
    <>
      <circle cx={x} cy={120} r={13} fill="none" stroke="currentColor" />
      <Label x={x} y={125} lines={[symbol]} size={16} />
    </>
  );
}

function Leaf({
  x,
  y,
  text,
  tone,
  on,
}: {
  x: number;
  y: number;
  text: string;
  tone: "sky" | "mint" | "amber";
  on: boolean;
}) {
  return (
    <>
      <Box x={x} y={y} w={34} h={34} rx={7} tone={tone} active={on} />
      <Label x={x + 17} y={y + 22} lines={[text]} size={14} bold />
    </>
  );
}

/** A curved gradient arrow pointing back towards the left. */
function Back({
  from,
  to,
  label,
  show,
  tone,
  below = false,
  toY,
}: {
  from: number;
  to: number;
  label: string;
  show: boolean;
  tone: string;
  below?: boolean;
  /** Set when the arrow ends higher than it starts, as for the bias. */
  toY?: number;
}) {
  const y = below ? 142 : 98;
  const peak = below ? 190 : 50;
  const mid = (from + to) / 2;
  const endY = toY ?? y;
  // Point the head along the last stretch of the curve.
  const angle = (Math.atan2(endY - peak, to - mid) * 180) / Math.PI;
  return (
    <motion.g className={tone} initial={false} animate={{ opacity: show ? 1 : 0 }}>
      <motion.path
        d={`M ${from} ${y} Q ${mid} ${peak} ${to} ${endY}`}
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        initial={false}
        animate={{ pathLength: show ? 1 : 0 }}
        transition={{ duration: 0.6 }}
      />
      <path
        d="M 0 0 L -9 -5 L -9 5 Z"
        fill="currentColor"
        transform={`translate(${to} ${endY}) rotate(${angle})`}
      />
      <text
        x={mid}
        y={below ? 186 : toY ? 34 : 62}
        textAnchor="middle"
        fontSize={13}
        fontWeight={700}
        fill="currentColor"
      >
        {label}
      </text>
    </motion.g>
  );
}

function Graph({ step, backward }: { step: number; backward: boolean }) {
  const on = (i: number) => !backward && step === i;
  const flow = (i: number) => !backward && step >= i;
  return (
    <div className="overflow-x-auto">
      <svg
        viewBox="0 0 640 230"
        className="mx-auto w-full min-w-[540px] max-w-[660px]"
        role="img"
        aria-label={
          backward
            ? "Gradients flowing backwards through the computation graph"
            : "Forward pass through a computation graph"
        }
      >
        <Leaf x={16} y={64} text="w₁" tone="sky" on={on(0)} />
        <Leaf x={16} y={142} text="x₁" tone="mint" on={on(0)} />
        <Arrow d="M 52 92 L 76 110" end={[78, 112]} angle={37} on={flow(1)} tone="violet" />
        <Arrow d="M 52 148 L 76 130" end={[78, 128]} angle={-37} on={flow(1)} tone="violet" />
        <Op x={90} symbol="×" />
        <Arrow d="M 104 120 L 124 120" end={[128, 120]} angle={0} on={flow(1)} tone="violet" />
        <Node x={128} w={104} text="u = w₁ × x₁" on={on(1)} />
        <Arrow d="M 232 120 L 250 120" end={[254, 120]} angle={0} on={flow(2)} tone="violet" />
        <Op x={268} symbol="+" />
        <Leaf x={220} y={26} text="b" tone="sky" on={on(2)} />
        <Arrow d="M 250 62 L 262 101" end={[263, 106]} angle={73} on={flow(2)} tone="violet" />
        <Arrow d="M 282 120 L 302 120" end={[306, 120]} angle={0} on={flow(2)} tone="violet" />
        <Node x={306} w={86} text="z = u + b" on={on(2)} />
        <Arrow d="M 392 120 L 414 120" end={[418, 120]} angle={0} on={flow(3)} tone="violet" />
        <Node x={418} w={76} text="a = σ(z)" on={on(3)} />
        <Arrow d="M 494 120 L 516 120" end={[520, 120]} angle={0} on={flow(4)} tone="violet" />
        <Node x={520} w={108} text="loss = L(a, y)" on={on(4) || (backward && step === 0)} />
        <Leaf x={557} y={32} text="y" tone="amber" on={on(4)} />
        <Arrow d="M 574 68 L 574 96" end={[574, 101]} angle={90} on={flow(4)} tone="amber" />

        {backward ? (
          <>
            <Back from={540} to={470} label="∂L/∂a" show={step >= 0} tone="text-amber" />
            <Back from={440} to={370} label="da/dz" show={step >= 1} tone="text-mint" />
            <Back from={340} to={258} toY={44} label="∂z/∂b" show={step >= 2} tone="text-sky-500" />
            <Back from={340} to={200} label="∂z/∂u" show={step >= 3} tone="text-violet" below />
            <Back from={150} to={52} label="∂u/∂w₁" show={step >= 4} tone="text-sky-500" />
          </>
        ) : null}
      </svg>
    </div>
  );
}

export function ForwardGraphVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      compact
      caption={caption}
      steps={FORWARD}
      renderStep={(step) => <Graph step={step} backward={false} />}
    />
  );
}

export function BackwardGraphVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      compact
      caption={caption}
      steps={BACKWARD}
      renderStep={(step) => <Graph step={step} backward />}
    />
  );
}
