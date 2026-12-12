import { useState } from "react";
import { Chip, Card, MONO, ROW, TEXT, Snippet } from "@/components/cheatsheet/primitives";
import { highlightPython } from "../CodeBlock";
import { Tensor3DVisual } from "../tensors/Tensor3DVisual";

const TH = "px-2 py-1.5 font-mono text-[10.5px] uppercase tracking-wider";
const CODE = "font-mono text-[12px] text-mint";

const py = (title: string, code: string) => (
  <Snippet title={title} code={code} highlight={highlightPython} />
);

function Steps({ items }: { items: [string, string][] }) {
  return (
    <ol className="space-y-1.5 text-[13px] leading-snug text-foreground/90">
      {items.map(([step, what], i) => (
        <li key={i} className="flex items-start gap-2">
          <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border border-mint/40 bg-mint/10 font-mono text-[10px] text-mint">
            {i + 1}
          </span>
          <span>
            <strong className="font-semibold">{step}.</strong> {what}
          </span>
        </li>
      ))}
    </ol>
  );
}

function Table({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-hairline">
      <table className="w-full text-left">
        <thead className="bg-surface-2 text-muted-foreground">
          <tr>
            {head.map((h) => (
              <th key={h} className={TH}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="font-mono text-[12px]">
          {rows.map((row, i) => (
            <tr key={i} className="border-t border-hairline/60">
              {row.map((cell, j) => (
                <td key={j} className="px-2 py-1 text-foreground/90">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Pair({ left, right }: { left: string; right: string }) {
  return (
    <div className={ROW}>
      <span className={TEXT}>{left}</span>
      <span className={MONO}>{right}</span>
    </div>
  );
}

/** A matrix drawn with square brackets, one grid cell per value. */
function Matrix({ rows, tone = "text-foreground" }: { rows: number[][]; tone?: string }) {
  return (
    <span className="relative inline-block px-3 py-1 align-middle">
      <span className="absolute inset-y-0 left-0 w-1.5 rounded-l-sm border-y-2 border-l-2 border-foreground/60" />
      <span className="absolute inset-y-0 right-0 w-1.5 rounded-r-sm border-y-2 border-r-2 border-foreground/60" />
      <span
        className={`grid gap-x-3 gap-y-0.5 text-center font-mono text-[13px] font-semibold ${tone}`}
        style={{ gridTemplateColumns: `repeat(${rows[0].length}, minmax(1.6rem, auto))` }}
      >
        {rows.flat().map((v, i) => (
          <span key={i}>{v}</span>
        ))}
      </span>
    </span>
  );
}

function Equation({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
      <span className="min-w-12 font-mono text-[12px] text-muted-foreground">{label}</span>
      {children}
    </div>
  );
}

const MA = [
  [1, 2],
  [3, 4],
];
const MB = [
  [5, 6],
  [7, 8],
];

/** Pick two shapes and see whether they can be multiplied. */
function MatmulChecker() {
  const [m, setM] = useState(3);
  const [n, setN] = useState(4);
  const [n2, setN2] = useState(4);
  const [p, setP] = useState(6);
  const valid = n === n2;
  const Pick = ({
    label,
    value,
    set,
  }: {
    label: string;
    value: number;
    set: (v: number) => void;
  }) => (
    <label className="flex flex-col gap-0.5 font-mono text-[11px] text-muted-foreground">
      {label}
      <select
        value={value}
        onChange={(e) => set(Number(e.target.value))}
        className="rounded-md border border-hairline bg-surface px-1.5 py-1 text-[12px] text-foreground"
      >
        {[1, 2, 3, 4, 5, 6, 8].map((v) => (
          <option key={v} value={v}>
            {v}
          </option>
        ))}
      </select>
    </label>
  );
  return (
    <div>
      <div className="flex flex-wrap items-end gap-2">
        <span className={MONO}>(</span>
        <Pick label="m" value={m} set={setM} />
        <Pick label="n" value={n} set={setN} />
        <span className={MONO}>) @ (</span>
        <Pick label="n" value={n2} set={setN2} />
        <Pick label="p" value={p} set={setP} />
        <span className={MONO}>)</span>
      </div>
      <p className="mt-3" aria-live="polite">
        {valid ? (
          <Chip tone="mint">
            Valid: ({m}, {p})
          </Chip>
        ) : (
          <Chip tone="rose">
            Invalid: inner dimensions {n} and {n2} differ
          </Chip>
        )}
      </p>
    </div>
  );
}

const CREATE = `import torch

scalar = torch.tensor(5)
vector = torch.tensor([1, 2, 3])
matrix = torch.tensor([[1, 2, 3],
                       [4, 5, 6]])
zeros  = torch.zeros(2, 3, 4)`;

const INSPECT = `x = torch.randn(2, 3, 4)

x.ndim        # 3
x.shape       # torch.Size([2, 3, 4])
x.numel()     # 24
x[0].shape    # torch.Size([3, 4])
x[0, 1].shape # torch.Size([4])`;

const LOOP = `model.train()

for epoch in range(100):
    for inputs, targets in loader:
        optimizer.zero_grad()
        logits = model(inputs)
        loss = criterion(logits, targets)
        loss.backward()
        optimizer.step()`;

const EVAL = `model.eval()

with torch.no_grad():
    logits = model(X)
    predictions = logits.argmax(dim=-1)`;

const AUTOGRAD = `w = torch.tensor(3.0, requires_grad=True)
loss = (w * 2 - 10) ** 2
loss.backward()
print(w.grad.item())   # -16.0`;

const SOFTMAX = `scores = torch.tensor([[1.0, 2.0, 3.0],
                       [3.0, 2.0, 1.0]])
weights = torch.softmax(scores, dim=-1)
weights.sum(dim=-1)    # tensor([1., 1.])`;

export default function FoundationsCheatsheet() {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-hairline bg-surface/40 px-4 py-3">
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
          Colors
        </span>
        <Chip tone="violet">Shapes</Chip>
        <Chip tone="amber">Careful</Chip>
        <Chip tone="mint">Result</Chip>
        <span className="ml-auto text-[12.5px] text-muted-foreground">
          A Transformer processes batches of sequences. Each token is a numerical vector.
        </span>
      </div>

      <div className="gap-4 lg:columns-2">
        <Card title="Key terms">
          <div>
            {[
              ["Tensor", "Multidimensional numerical data structure"],
              ["Rank (ndim)", "Number of dimensions or axes"],
              ["Shape", "Size of each dimension"],
              ["numel", "Total number of values"],
              ["Logits", "Raw prediction scores for possible next tokens"],
              ["Loss", "Measures prediction error"],
              ["Gradient", "How a change in a parameter affects the loss"],
              ["Epoch", "One complete pass through the training dataset"],
              ["Batch", "Group of examples processed together"],
            ].map(([term, meaning]) => (
              <Pair key={term} left={term} right={meaning} />
            ))}
          </div>
        </Card>

        <Card title="Rank, shape and elements">
          <Table
            head={["Tensor", "ndim", "shape", "numel"]}
            rows={[
              ["Scalar", "0", "()", "1"],
              ["Vector", "1", "(3,)", "3"],
              ["Matrix", "2", "(2, 3)", "6"],
              ["3D tensor", "3", "(3, 2, 3)", "18"],
            ]}
          />
          <p className={`${TEXT} mt-3`}>
            A vector with three entries is still a rank 1 tensor. The rank counts axes, not entries.
          </p>
        </Card>

        <Card title="The (B, T, C) layout">
          <div className="mb-3">
            {[
              ["B", "Batch size: number of input sequences"],
              ["T", "Sequence length: token positions per sequence"],
              ["C", "Embedding dimension: numerical features per token"],
            ].map(([k, v]) => (
              <div key={k} className={ROW}>
                <span>
                  <Chip tone="violet">{k}</Chip>
                </span>
                <span className={TEXT}>{v}</span>
              </div>
            ))}
          </div>
          <p className={TEXT}>
            Two sequences of three tokens with four features each give shape{" "}
            <code className={CODE}>(2, 3, 4)</code> and 24 elements.
          </p>
        </Card>

        <Card title="Shapes inside an LLM">
          <Table
            head={["Stage", "Shape"]}
            rows={[
              ["Input token IDs", "(2, 3)"],
              ["Token embeddings", "(2, 3, 4)"],
              ["Transformer block output", "(2, 3, 4)"],
              ["Output logits", "(2, 3, 1000)"],
            ]}
          />
          <p className={`${TEXT} mt-3`}>
            Batch 2, sequence length 3, embedding dimension 4, vocabulary 1,000. The last dimension
            changes from the embedding size to the vocabulary size at the output layer.
          </p>
        </Card>

        <Card title="Create and inspect tensors">
          {py("Create", CREATE)}
          {py("Inspect and index", INSPECT)}
          <p className={TEXT}>PyTorch uses zero-based indexing.</p>
        </Card>
      </div>

      {/* Outside the columns on purpose: browsers flicker when an animation runs inside a CSS column layout. */}
      <Card title="Change dimensions of x (2, 3, 4)">
        <div className="grid items-center gap-4 lg:grid-cols-2">
          <Tensor3DVisual />
          <div>
            <Table
              head={["Call", "Result", "What it does"]}
              rows={[
                ["x.reshape(6, 4)", "(6, 4)", "Regroups the values"],
                ["x.transpose(1, 2)", "(2, 4, 3)", "Exchanges two axes"],
                ["x.unsqueeze(0)", "(1, 2, 3, 4)", "Adds a size 1 axis"],
                ["x.unsqueeze(0).squeeze(0)", "(2, 3, 4)", "Removes a size 1 axis"],
              ]}
            />
            <p className={`${TEXT} mt-3`}>
              Reshaping and transposing are different operations, even when the shape looks the
              same.
            </p>
          </div>
        </div>
      </Card>

      <div className="gap-4 lg:columns-2">
        <Card title="Dot product, @ and *">
          <div>
            {[
              [
                "torch.dot(a, b)",
                "Multiply matching elements, then add. Output is a scalar: (3,) and (3,) give ()",
              ],
              ["A @ B", "Row by column dot products. A.matmul(B) is the same"],
              ["A * B", "Element-wise product. Not interchangeable with @"],
            ].map(([call, what]) => (
              <Pair key={call} left={what} right={call} />
            ))}
          </div>
          <div className="mt-4 space-y-3 rounded-lg border border-hairline bg-surface-2/40 p-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <Equation label="A =">
                <Matrix rows={MA} tone="text-sky-500" />
              </Equation>
              <Equation label="B =">
                <Matrix rows={MB} tone="text-violet" />
              </Equation>
            </div>
            <Equation label="A @ B =">
              <Matrix
                rows={[
                  [19, 22],
                  [43, 50],
                ]}
                tone="text-mint"
              />
              <span className="text-[12px] text-muted-foreground">row · column</span>
            </Equation>
            <Equation label="A * B =">
              <Matrix
                rows={[
                  [5, 12],
                  [21, 32],
                ]}
                tone="text-amber"
              />
              <span className="text-[12px] text-muted-foreground">element by element</span>
            </Equation>
          </div>
        </Card>

        <Card title="Matrix multiplication rule">
          <p className={`${TEXT} mb-3`}>
            The inner dimensions must match: <code className={CODE}>(m, n) @ (n, p) = (m, p)</code>
          </p>
          <MatmulChecker />
          <div className="mt-3">
            <Table
              head={["A", "B", "Result"]}
              rows={[
                ["(2, 3)", "(3, 4)", "(2, 4)"],
                ["(4, 8)", "(8, 16)", "(4, 16)"],
                ["(2, 3)", "(4, 5)", "Invalid"],
              ]}
            />
          </div>
          <p className={`${TEXT} mt-3`}>
            Projection: X (3, 4) @ W (4, 6) = Y (3, 6). Three tokens go from four features to six.
          </p>
        </Card>

        <Card title="Softmax">
          <p className={`${TEXT} mb-3`}>
            Converts raw scores into a probability distribution:{" "}
            <code className={CODE}>exp(zᵢ) / Σⱼ exp(zⱼ)</code>
          </p>
          <ul className="mb-3 list-disc space-y-1.5 pl-5 text-[13px] leading-snug text-foreground/90 marker:text-mint">
            <li>Each probability is between 0 and 1.</li>
            <li>All probabilities sum to 1.</li>
            <li>Higher scores receive higher probabilities.</li>
          </ul>
          <p className={`${TEXT} mb-3`}>
            <code className={CODE}>[1, 2, 3]</code> becomes{" "}
            <code className={CODE}>[0.0900, 0.2447, 0.6652]</code>.
          </p>
          {py("Softmax per row", SOFTMAX)}
          <p className={TEXT}>
            <code className={CODE}>dim=-1</code> normalizes along the last dimension, so each row
            gets its own distribution. Subtracting the largest score first avoids overflow and does
            not change the result.
          </p>
        </Card>

        <Card title="The math behind attention">
          <Steps
            items={[
              ["Token representations", "Input embeddings"],
              ["Matrix multiplication", "Create Query, Key and Value vectors"],
              ["Dot products and scaling", "Calculate attention scores"],
              ["Softmax", "Calculate attention weights"],
              ["Matrix multiplication", "Combine Value vectors using attention weights"],
            ]}
          />
        </Card>

        <Card title="Pick the tool">
          <div>
            {[
              ["Transform token representations", "Matrix multiplication (@)"],
              ["Compare two vectors", "Dot product"],
              ["Turn scores into weights", "softmax(dim=-1)"],
              ["Regroup values into a new shape", "reshape()"],
              ["Exchange two axes", "transpose()"],
              ["Add or remove a size 1 axis", "unsqueeze() / squeeze()"],
              ["Pick the most likely class", "argmax(dim=-1)"],
            ].map(([need, use]) => (
              <Pair key={need} left={need} right={use} />
            ))}
          </div>
        </Card>

        <Card title="Training cycle">
          <Steps
            items={[
              ["Forward pass", "Calculate predictions"],
              ["Loss calculation", "Measure prediction error"],
              ["Backward pass", "Calculate parameter gradients"],
              ["Parameter update", "Adjust weights and biases, then repeat with more data"],
            ]}
          />
          <p className={`${TEXT} mt-3`}>
            Forward propagation calculates predictions, backpropagation uses the chain rule to
            calculate gradients, and gradient descent uses them to update parameters.
          </p>
        </Card>

        <Card title="Gradient descent by hand">
          <p className={`${TEXT} mb-3`}>
            Model <code className={CODE}>ŷ = w x</code> with squared error{" "}
            <code className={CODE}>L = (ŷ − y)²</code>.
          </p>
          <div>
            {[
              ["Gradient", "∂L/∂w = 2(wx − y)x"],
              ["Update", "w_new = w − η ∂L/∂w"],
              ["x = 2, w = 3, y = 10", "ŷ = 6, L = 16, gradient = −16"],
              ["With η = 0.1", "w = 4.6, ŷ = 9.2, L = 0.64"],
            ].map(([k, v]) => (
              <Pair key={k} left={k} right={v} />
            ))}
          </div>
          <p className={`${TEXT} mt-3`}>
            A learning rate that is too high makes training unstable. One that is too low makes it
            slow.
          </p>
        </Card>

        <Card title="Autograd">
          {py("Gradients in PyTorch", AUTOGRAD)}
          <div>
            {[
              ["requires_grad=True", "Enables gradient tracking"],
              ["loss.backward()", "Calculates gradients"],
              ["w.grad", "Stores the gradient"],
              ["torch.no_grad()", "Disables tracking in a block"],
            ].map(([k, v]) => (
              <Pair key={k} left={v} right={k} />
            ))}
          </div>
        </Card>

        <Card title="Training loop">
          {py("Train", LOOP)}
          <p className={`${TEXT} mb-3`}>
            Four examples, batch size 2 and 100 epochs give 2 × 100 = 200 parameter updates.
          </p>
          <div>
            {[
              ["optimizer.zero_grad()", "Clears old gradients"],
              ["model(inputs)", "Forward pass"],
              ["criterion(logits, targets)", "Calculates the loss"],
              ["loss.backward()", "Calculates gradients"],
              ["optimizer.step()", "Updates the parameters"],
            ].map(([k, v]) => (
              <Pair key={k} left={v} right={k} />
            ))}
          </div>
        </Card>

        <Card title="Evaluate">
          {py("Evaluate", EVAL)}
          <div>
            {[
              ["model.train()", "Training behavior in applicable layers"],
              ["model.eval()", "Evaluation behavior in applicable layers"],
              ["torch.no_grad()", "Disables gradient tracking"],
            ].map(([k, v]) => (
              <Pair key={k} left={v} right={k} />
            ))}
          </div>
          <p className={`${TEXT} mt-3`}>
            Use separate validation and test datasets to measure generalization. Accuracy on
            training data does not show it.
          </p>
        </Card>

        <Card title="Components of a network">
          <div>
            {[
              ["Weights", "Control how input features affect predictions"],
              ["Bias", "Adds an adjustable value to a layer's output"],
              ["Activation function", "Adds nonlinearity, for example ReLU = max(0, z)"],
              ["Linear layer", "z = xWᵀ + b"],
              ["Loss function", "Measures prediction error"],
              ["Optimizer", "Updates parameters to reduce the loss"],
            ].map(([k, v]) => (
              <Pair key={k} left={k} right={v} />
            ))}
          </div>
          <p className={`${TEXT} mt-3`}>
            Weights and biases are the trainable parameters. Without nonlinear activations, stacked
            linear layers behave like one linear transformation.
          </p>
        </Card>

        <Card title="Dataset and DataLoader">
          <div>
            {[
              ["Dataset", "Collection of training examples"],
              ["DataLoader", "Supplies examples in batches, and can shuffle"],
              ["num_workers=0", "Batches are prepared when the loop asks for them"],
              ["num_workers > 0", "Workers prepare the next batches in the background"],
            ].map(([k, v]) => (
              <Pair key={k} left={v} right={k} />
            ))}
          </div>
        </Card>

        <Card title="Bigger tensors, bigger costs">
          <Table
            head={["Increase", "Benefit", "Limitation"]}
            rows={[
              ["Batch size", "Training throughput", "More memory"],
              ["Sequence length", "More context", "Higher attention cost"],
              ["Embedding dimension", "More capacity", "More computation and parameters"],
            ]}
          />
        </Card>

        <Card title="LLM lifecycle">
          <Steps
            items={[
              [
                "Pretraining",
                "Learn general language patterns from large amounts of unlabeled text. The next token is the target",
              ],
              ["Fine-tuning", "Adapt pretrained weights to a specific task or behavior"],
              ["Evaluation", "Measure quality on data the model has not trained on"],
              ["Deployment", "Integrate the model into a system"],
            ]}
          />
          <p className={`${TEXT} mt-3`}>
            Fine-tuning starts from pretrained weights and does not train from scratch. Test
            examples inside the training data cause data leakage.
          </p>
        </Card>

        <Card title="RNN, LSTM and Transformer">
          <div>
            {[
              [
                "RNN",
                "Reads tokens one at a time through a hidden state. Early information can fade",
              ],
              [
                "LSTM",
                "Adds gates to keep information longer, but still processes tokens in sequence",
              ],
              ["Transformer", "Uses attention, so positions can be processed in parallel"],
            ].map(([k, v]) => (
              <Pair key={k} left={k} right={v} />
            ))}
          </div>
        </Card>

        <Card title="Check before you run">
          <ol className="space-y-2 text-[13px] leading-snug text-foreground/90">
            {[
              "Print the shape of every tensor you pass to an operation.",
              "For @, do the inner dimensions match?",
              "Is the dimension order (B, T, C)?",
              "Does softmax use the dimension you want to normalize, usually dim=-1?",
              "Did you clear gradients before backward()?",
              "Are you passing raw logits to CrossEntropyLoss?",
              "Is inference inside torch.no_grad()?",
            ].map((q, i) => (
              <li key={q} className="flex items-start gap-2">
                <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border border-mint/40 bg-mint/10 font-mono text-[10px] text-mint">
                  {i + 1}
                </span>
                <span>{q}</span>
              </li>
            ))}
          </ol>
        </Card>

        <Card title="Common mistakes">
          <div>
            {[
              [
                "Reshape and transpose do the same thing.",
                "Reshape regroups values. Transpose exchanges axes.",
              ],
              [
                "X @ W works whenever the element counts match.",
                "The inner dimensions must match.",
              ],
              [
                "W.reshape fixes a shape error safely.",
                "It runs, but scrambles which weight belongs to which feature.",
              ],
              ["Apply softmax before CrossEntropyLoss.", "It expects raw logits."],
              ["Gradients reset by themselves.", "Call optimizer.zero_grad(), or they accumulate."],
              ["model.eval() turns off gradients.", "Only torch.no_grad() does."],
              ["Training accuracy shows generalization.", "Use validation and test data."],
            ].map(([wrong, right]) => (
              <div key={wrong} className={ROW}>
                <span className="flex items-start gap-1.5 text-[13px] leading-snug text-foreground/70">
                  <span className="mt-0.5 font-mono text-[11px] font-bold text-rose-400">NO</span>
                  <span>{wrong}</span>
                </span>
                <span className="flex items-start gap-1.5 text-[13px] leading-snug text-foreground/90">
                  <span className="mt-0.5 font-mono text-[11px] font-bold text-mint">YES</span>
                  <span>{right}</span>
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
