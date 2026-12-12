import { VisualPlayer, type VisualStep } from "@/components/lesson/VisualPlayer";
import { Label } from "../llm-lifecycle/diagram-parts";

const CENTER = 330;
const LAYERS = [
  { name: "Input layer", units: 10, bias: false, y: 26 },
  { name: "1st hidden layer", units: 6, bias: true, y: 112 },
  { name: "2nd hidden layer", units: 4, bias: true, y: 198 },
  { name: "Output layer", units: 3, bias: false, y: 284 },
];

/** x positions of every circle in a layer; a bias unit, when present, comes first. */
const positions = LAYERS.map((layer) => {
  const count = layer.units + (layer.bias ? 1 : 0);
  return Array.from({ length: count }, (_, i) => CENTER + (i - (count - 1) / 2) * 32);
});

const STEPS: readonly VisualStep[] = [
  { label: "Input layer", note: "This network has 10 input units." },
  {
    label: "1st hidden layer",
    note: "Six neurons, each connected to all 10 inputs. The separate amber node is the bias unit of this layer.",
  },
  {
    label: "2nd hidden layer",
    note: "Four neurons and a bias unit. The edges represent weight connections.",
  },
  { label: "Output layer", note: "Three output units produce the final values." },
];

export function DeepNetworkVisual({ caption }: { caption?: string }) {
  return (
    <VisualPlayer
      compact
      caption={caption}
      steps={STEPS}
      renderStep={(step) => (
        <svg
          viewBox="0 0 500 306"
          className="mx-auto w-full max-w-[560px]"
          role="img"
          aria-label="Network with 10 inputs, hidden layers of 6 and 4 neurons, and 3 outputs"
        >
          {LAYERS.slice(1).map((layer, i) => {
            const from = positions[i];
            // Bias units receive no incoming connections.
            const to = positions[i + 1].slice(layer.bias ? 1 : 0);
            const on = step === i + 1;
            return (
              <g key={layer.name} className={on ? "text-violet" : "text-muted-foreground"}>
                {from.flatMap((x1) =>
                  to.map((x2) => (
                    <line
                      key={`${x1}-${x2}`}
                      x1={x1}
                      y1={LAYERS[i].y}
                      x2={x2}
                      y2={layer.y}
                      stroke="currentColor"
                      strokeWidth={0.8}
                      opacity={on ? 0.7 : 0.18}
                    />
                  )),
                )}
              </g>
            );
          })}
          {LAYERS.map((layer, l) => (
            <g key={layer.name}>
              <Label x={4} y={layer.y + 4} lines={[layer.name]} size={11} anchor="start" />
              {positions[l].map((x, i) => {
                const isBias = layer.bias && i === 0;
                const tone = isBias ? "text-amber" : l === step ? "text-violet" : "text-foreground";
                return (
                  <g key={x}>
                    <circle
                      cx={x}
                      cy={layer.y}
                      r={11}
                      className="text-background"
                      fill="currentColor"
                    />
                    <circle
                      cx={x}
                      cy={layer.y}
                      r={11}
                      className={tone}
                      fill="currentColor"
                      fillOpacity={isBias || l === step ? 0.3 : 0}
                      stroke="currentColor"
                      strokeWidth={1.2}
                    />
                  </g>
                );
              })}
            </g>
          ))}
        </svg>
      )}
    />
  );
}
