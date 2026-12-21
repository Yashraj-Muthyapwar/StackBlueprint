import type { ReactNode } from "react";
import { ArrowDown, ArrowRight } from "lucide-react";
import { Card, Chip, MONO, ROW, Snippet, TEXT } from "@/components/cheatsheet/primitives";
import { highlightPython } from "../CodeBlock";

const TOKEN_FLOW = [
  { stage: "Token IDs", shape: "(B, T)", example: "(2, 3)" },
  { stage: "Embeddings and hidden states", shape: "(B, T, C)", example: "(2, 3, 4)" },
  { stage: "Next-token logits", shape: "(B, T, V)", example: "(2, 3, 1000)" },
];

const TRAIN_STEP = `model.train()
optimizer.zero_grad()
logits = model(inputs)
scores = logits.flatten(0, 1)
loss = criterion(scores, targets.flatten())
loss.backward()
optimizer.step()`;

const PREDICT = `model.eval()
with torch.no_grad():
    logits = model(token_ids)
    next_id = logits[:, -1, :].argmax(dim=-1)`;

function ReferenceRows({ rows }: { rows: [ReactNode, ReactNode][] }) {
  return (
    <dl>
      {rows.map(([term, description], index) => (
        <div key={index} className={`${ROW} max-sm:grid-cols-1`}>
          <dt className={`${MONO} break-words`}>{term}</dt>
          <dd className={`${TEXT} break-words`}>{description}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function FoundationsCheatsheet() {
  return (
    <div>
      <Card title="GPT shape flow">
        <ol className="grid grid-cols-[minmax(0,1fr)] gap-2 sm:grid-cols-[repeat(3,minmax(0,1fr))]">
          {TOKEN_FLOW.map(({ stage, shape, example }, index) => (
            <li key={stage} className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center">
              {index > 0 && (
                <>
                  <ArrowDown
                    aria-hidden="true"
                    className="size-4 self-center text-muted-foreground sm:hidden"
                  />
                  <ArrowRight
                    aria-hidden="true"
                    className="hidden size-4 shrink-0 text-muted-foreground sm:block"
                  />
                </>
              )}
              <div className="flex h-full min-w-0 flex-1 flex-col items-start gap-1.5 rounded-lg border border-hairline bg-surface-2/40 p-3">
                <span className="text-sm font-medium text-foreground">{stage}</span>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 sm:flex-col sm:items-start">
                  <Chip tone="violet">{shape}</Chip>
                  <code className="font-mono text-xs text-muted-foreground">{example}</code>
                </div>
              </div>
            </li>
          ))}
        </ol>
        <p className={`${TEXT} mt-3`}>
          <code>B</code> sequences, <code>T</code> positions per sequence, <code>C</code> features
          per position, <code>V</code> vocabulary entries. The output has one score per vocabulary
          entry at each position.
        </p>
      </Card>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-x-4 xl:grid-cols-[repeat(2,minmax(0,1fr))]">
        <Card title="Tensor shapes in PyTorch">
          <p className={`${TEXT} mb-3`}>
            For <code>x = torch.zeros(2, 3, 4)</code>, use <code>x.ndim</code> for rank (3),{" "}
            <code>x.shape</code> for axis sizes (2, 3, 4), and <code>x.numel()</code> for element
            count (24).
          </p>
          <ReferenceRows
            rows={[
              [
                <code>x[0]</code>,
                <>
                  <code>(3, 4)</code> · select the first sequence
                </>,
              ],
              [
                <code>x.reshape(6, 4)</code>,
                <>
                  <code>(6, 4)</code> · combine batch and position
                </>,
              ],
              [
                <code>x.transpose(1, 2)</code>,
                <>
                  <code>(2, 4, 3)</code> · swap position and feature axes
                </>,
              ],
              [
                <code>y = x.unsqueeze(0)</code>,
                <>
                  <code>(1, 2, 3, 4)</code> · add a size-one axis
                </>,
              ],
              [
                <code>y.squeeze(0)</code>,
                <>
                  <code>(2, 3, 4)</code> · remove the size-one axis
                </>,
              ],
            ]}
          />
        </Card>

        <Card title="Dot products, matmul, and softmax">
          <ReferenceRows
            rows={[
              [
                <code>torch.dot(a, b)</code>,
                "Multiply matching entries and sum. Equal-length vectors give one scalar.",
              ],
              [
                <code>A @ W</code>,
                <>
                  <code>(m, n) @ (n, p) → (m, p)</code>. Match the inner dimensions.
                </>,
              ],
              [<code>A * W</code>, "Multiply element by element using broadcasting rules."],
              [
                <code>scores.softmax(dim=-1)</code>,
                <>Convert scores into probabilities that sum to 1 along the last axis.</>,
              ],
            ]}
          />
          <p className={`${TEXT} mt-3`}>
            In attention, query-key dot products give scores. After scaling and softmax, the weights
            mix the value vectors.
          </p>
        </Card>

        <Card title="Training and autograd">
          <Snippet title="One GPT batch update" code={TRAIN_STEP} highlight={highlightPython} />
          <p className={TEXT}>
            A <code>Dataset</code> supplies examples. A <code>DataLoader</code> groups them into
            batches. With one update per batch, updates = epochs × batches per epoch.
          </p>
          <p className={`${TEXT} mt-2`}>
            <code>backward()</code> accumulates parameter gradients in <code>.grad</code>. An SGD
            step without momentum subtracts learning rate × gradient from each parameter.
          </p>
        </Card>

        <Card title="Next-token targets and inference">
          <p className={`${TEXT} mb-3`}>
            Shift targets one token ahead. For IDs <code>[7, 12, 5]</code>, use <code>[7, 12]</code>{" "}
            as input and <code>[12, 5]</code> as targets.
          </p>
          <Snippet
            title="Greedy next-token prediction"
            code={PREDICT}
            highlight={highlightPython}
          />
          <p className={TEXT}>
            <code>eval()</code> switches layer behavior, including dropout. <code>no_grad()</code>{" "}
            disables gradient tracking. Greedy generation appends the chosen ID and repeats.
          </p>
        </Card>

        <Card title="Sequence models">
          <ReferenceRows
            rows={[
              ["RNN", "Passes a hidden state from token to token."],
              ["LSTM", "Adds gates and a cell state to retain information longer."],
              [
                "Transformer",
                "Uses attention to mix context and can process known positions in parallel during training.",
              ],
            ]}
          />
        </Card>

        <Card title="Model lifecycle">
          <ReferenceRows
            rows={[
              [
                "Pretrain",
                "Learn general patterns, typically by predicting the next token for GPT-style models.",
              ],
              ["Fine-tune", "Adapt pretrained weights to a task or behavior."],
              ["Evaluate", "Measure quality on held-out data."],
              ["Deploy", "Serve the model so applications can use it."],
            ]}
          />
        </Card>
      </div>
    </div>
  );
}
