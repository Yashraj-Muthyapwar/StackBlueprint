import { motion } from "motion/react";
import { VisualPlayer, type VisualStep } from "@/components/lesson/VisualPlayer";
import { Label } from "../llm-lifecycle/diagram-parts";

const X = [90, 300, 510];
const LAYERS = [
  { nodes: ["x₁", "x₂", "x₃"], ys: [92, 162, 232], tone: "text-sky-500" },
  { nodes: ["h₁", "h₂", "h₃", "h₄"], ys: [58, 127, 196, 265], tone: "text-violet" },
  { nodes: ["y₁", "y₂"], ys: [127, 197], tone: "text-mint" },
];

const STEPS: readonly VisualStep[] = [
  { label: "Input", note: "The input holds 3 features." },
  {
    label: "Hidden layer",
    note: "Each of the 4 neurons receives all 3 features. Each connection represents a trainable weight.",
  },
  { label: "Output", note: "The output layer combines the 4 neuron values into 2 scores." },
];

export function NetworkArchitectureVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      compact
      caption={caption}
      steps={STEPS}
      renderStep={(step) => (
        <svg
          viewBox="0 0 600 320"
          className="mx-auto w-full max-w-[560px]"
          role="img"
          aria-label="Fully connected network with 3 input features, 4 hidden neurons and 2 output scores"
        >
          {["Input", "Hidden layer", "Output"].map((t, i) => (
            <Label key={t} x={X[i]} y={22} lines={[t]} size={16} bold />
          ))}
          {[0, 1].map((l) =>
            LAYERS[l].ys.flatMap((y1) =>
              LAYERS[l + 1].ys.map((y2) => {
                const on = step === l + 1;
                return (
                  <motion.line
                    key={`${l}-${y1}-${y2}`}
                    x1={X[l]}
                    y1={y1}
                    x2={X[l + 1]}
                    y2={y2}
                    stroke="currentColor"
                    strokeDasharray={on ? "6 4" : undefined}
                    initial={false}
                    animate={on ? { strokeDashoffset: [20, 0] } : { strokeDashoffset: 0 }}
                    transition={
                      on ? { duration: 0.8, repeat: Infinity, ease: "linear" } : undefined
                    }
                    className={on ? LAYERS[l + 1].tone : "text-hairline"}
                    strokeWidth={on ? 1.6 : 1}
                  />
                );
              }),
            ),
          )}
          {LAYERS.map((layer, l) =>
            layer.nodes.map((n, i) => (
              <g key={n} className={layer.tone} opacity={l <= step ? 1 : 0.35}>
                <circle cx={X[l]} cy={layer.ys[i]} r={26} fill="currentColor" />
                <text
                  x={X[l]}
                  y={layer.ys[i] + 5}
                  textAnchor="middle"
                  fill="white"
                  fontSize={16}
                  fontWeight={600}
                >
                  {n}
                </text>
              </g>
            )),
          )}
          {["3 features", "4 neurons", "2 scores"].map((t, i) => (
            <Label key={t} x={X[i]} y={312} lines={[t]} size={13} muted />
          ))}
        </svg>
      )}
    />
  );
}
