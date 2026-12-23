import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Play, RotateCcw, XCircle } from "lucide-react";
import { QUIZ_STARTED_EVENT, emitQuizResults, type QuizReviewItem } from "@/lib/rivet/quiz";
import {
  B1_CODE,
  B1_EXPLAIN,
  B1_ROWS,
  B2_CODE,
  B2_EXPECTED,
  B2_EXPLAIN,
  C1_STEPS,
  C2_FIELDS,
  C2_SETUP,
  C3_CODE,
  POINTS,
  SECTION_A,
  SECTION_C_CHOICE,
  SECTION_D,
  normalizeShape,
  type ChoiceQuestion,
} from "@/lessons/transformers/foundations-assessment";
import {
  BTN,
  BTN_PRIMARY,
  Card,
  ChoiceBlock,
  INPUT,
  Stepper,
  TH,
  pointsOf,
} from "@/components/assessment/choice";
import { CodeBlock } from "../CodeBlock";

type SectionId = "A" | "B" | "C" | "D" | "R";

const SECTION_MAX = { A: 20, B: 20, C: 40, D: 20 } as const;
const C1_POINTS = 3;
const C2_POINTS = 4;

const renderCode = (code: string) => <CodeBlock code={code} caption="Question code" />;

function SmallTable({ headers, children }: { headers: string[]; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-hairline">
      <table className="lesson-supporting w-full">
        <thead className="bg-surface-2 text-left text-muted-foreground">
          <tr>
            {headers.map((h) => (
              <th key={h} className={TH}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export default function ModuleAssessment() {
  const [started, setStarted] = useState(false);
  const [section, setSection] = useState<SectionId>("A");
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [b1Inputs, setB1Inputs] = useState<Record<string, string>>({});
  const [b1Checked, setB1Checked] = useState(false);
  const [b2Inputs, setB2Inputs] = useState<string[]>(Array(6).fill(""));
  const [b2Checked, setB2Checked] = useState(false);
  const [c1Order, setC1Order] = useState<Record<string, string>>({});
  const [c1Checked, setC1Checked] = useState(false);
  const [c2Inputs, setC2Inputs] = useState<Record<string, string>>({});
  const [c2Checked, setC2Checked] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const passedSent = useRef(false);

  const setAnswer = (id: string, index: number) => setAnswers((a) => ({ ...a, [id]: index }));
  const allQuestions: ChoiceQuestion[] = [
    ...SECTION_A,
    B1_EXPLAIN,
    B2_EXPLAIN,
    ...SECTION_C_CHOICE,
    ...SECTION_D,
  ];
  const isCorrect = (id: string) =>
    answers[id] === allQuestions.find((x) => x.id === id)!.correctIndex;
  const earnedFor = (qs: ChoiceQuestion[]) =>
    qs.reduce((sum, q) => sum + (isCorrect(q.id) ? pointsOf(q) : 0), 0);

  // ---- scoring
  const aPoints = earnedFor(SECTION_A);
  const dPoints = earnedFor(SECTION_D);

  const b1Correct = (id: string) => {
    const row = B1_ROWS.find((r) => r.id === id)!;
    const typed = normalizeShape(b1Inputs[id] ?? "");
    return b1Checked && typed !== "" && typed === row.expected;
  };
  const b1Values = B1_ROWS.reduce(
    (sum, r) => sum + (b1Correct(r.id) ? POINTS.predictionValue : 0),
    0,
  );

  const b2Correct = (i: number) => {
    const typed = b2Inputs[i].trim();
    return b2Checked && typed !== "" && Number(typed) === B2_EXPECTED[i];
  };
  const b2Values = B2_EXPECTED.reduce(
    (sum, _, i) => sum + (b2Correct(i) ? POINTS.predictionValue : 0),
    0,
  );
  const bPoints = b1Values + earnedFor([B1_EXPLAIN]) + b2Values + earnedFor([B2_EXPLAIN]);

  const c1Correct = (id: string) =>
    c1Checked && Number(c1Order[id]) === C1_STEPS.find((s) => s.id === id)!.position;
  const c1Points = C1_STEPS.reduce((sum, s) => sum + (c1Correct(s.id) ? C1_POINTS : 0), 0);
  const c2Correct = (id: string) => {
    const typed = (c2Inputs[id] ?? "").trim();
    const field = C2_FIELDS.find((f) => f.id === id)!;
    return c2Checked && typed !== "" && Math.abs(Number(typed) - field.expected) < 0.01;
  };
  const c2Points = C2_FIELDS.reduce((sum, f) => sum + (c2Correct(f.id) ? C2_POINTS : 0), 0);
  const cPoints = c1Points + c2Points + earnedFor(SECTION_C_CHOICE);
  const total = aPoints + bPoints + cPoints + dPoints;

  const sectionScore = { A: aPoints, B: bPoints, C: cPoints, D: dPoints };
  const c1AllCorrect = c1Points === C1_STEPS.length * C1_POINTS;

  const critical = [
    {
      id: "next-token",
      text: "A language model predicts the next token (A1)",
      ok: isCorrect("a1"),
    },
    {
      id: "shapes",
      text: "Transformer tensors use the (B, T, C) layout and logits end in the vocabulary size (A4 and D1)",
      ok: isCorrect("a4") && isCorrect("d1b"),
    },
    {
      id: "reshape",
      text: "Reshaping and transposing are different operations (B1 transpose and the B1 explanation)",
      ok: b1Correct("tr") && isCorrect("b1x"),
    },
    {
      id: "matmul",
      text: "The inner dimensions must match in matrix multiplication (B2 explanation and D2)",
      ok: isCorrect("b2x") && isCorrect("d2a") && isCorrect("d2b"),
    },
    {
      id: "softmax",
      text: "Softmax returns normalized probabilities and CrossEntropyLoss expects raw logits (A5 and C3)",
      ok: isCorrect("a5") && isCorrect("c3a"),
    },
    {
      id: "loop",
      text: "A training step clears gradients, calculates them with backward(), then updates the parameters (C1)",
      ok: c1AllCorrect,
    },
  ];
  const criticalOk = critical.every((c) => c.ok);
  const practicalDone = c1Checked && c2Checked;
  const passed = total >= POINTS.passScore && practicalDone && criticalOk;

  // Rivet gets the review items only once the result screen is shown.
  useEffect(() => {
    if (section !== "R") return;
    const items: QuizReviewItem[] = [
      ...allQuestions.map((q) => ({
        question: q.prompt,
        userAnswer: answers[q.id] !== undefined ? q.options[answers[q.id]] : "(no answer)",
        correctAnswer: q.options[q.correctIndex],
        correct: isCorrect(q.id),
        explanation: q.explanation,
      })),
      {
        question: "B1: Predict the shape of six expressions for x = torch.randn(2, 3, 4)",
        userAnswer: B1_ROWS.map((r) => `${r.expression}: ${b1Inputs[r.id]?.trim() || "-"}`).join(
          "; ",
        ),
        correctAnswer: B1_ROWS.map((r) => `${r.expression}: ${r.display}`).join("; "),
        correct: b1Values === B1_ROWS.length,
      },
      {
        question: "B2: Predict the six values of A @ B",
        userAnswer: b2Inputs.map((v) => v.trim() || "-").join(", "),
        correctAnswer: B2_EXPECTED.join(", "),
        correct: b2Values === B2_EXPECTED.length,
      },
      {
        question: "C1: Put the five training step operations in order",
        userAnswer: C1_STEPS.map((s) => `${s.code}: ${c1Order[s.id] || "-"}`).join("; "),
        correctAnswer: C1_STEPS.map((s) => `${s.code}: ${s.position}`).join("; "),
        correct: c1AllCorrect,
      },
      {
        question: "C2: Calculate one gradient descent step",
        userAnswer: C2_FIELDS.map((f) => `${f.label}: ${c2Inputs[f.id]?.trim() || "-"}`).join("; "),
        correctAnswer: C2_FIELDS.map((f) => `${f.label}: ${f.expected}`).join("; "),
        correct: c2Points === C2_FIELDS.length * C2_POINTS,
      },
    ];
    emitQuizResults(items);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [section]);

  useEffect(() => {
    if (section === "R" && passed && !passedSent.current) {
      passedSent.current = true;
      window.dispatchEvent(new CustomEvent("quiz-passed", { detail: { score: total } }));
    }
  }, [section, passed, total]);

  const start = () => {
    setStarted(true);
    // Rivet stays hidden while the assessment is in progress.
    window.dispatchEvent(new CustomEvent(QUIZ_STARTED_EVENT));
  };

  const reset = () => {
    setSection("A");
    setAnswers({});
    setB1Inputs({});
    setB1Checked(false);
    setB2Inputs(Array(6).fill(""));
    setB2Checked(false);
    setC1Order({});
    setC1Checked(false);
    setC2Inputs({});
    setC2Checked(false);
    passedSent.current = false;
    setAttempt((n) => n + 1);
    window.dispatchEvent(new CustomEvent(QUIZ_STARTED_EVENT));
  };

  const tabs: { id: SectionId; label: string }[] = [
    { id: "A", label: "A: Mini-quiz" },
    { id: "B", label: "B: Predictions" },
    { id: "C", label: "C: Training loop" },
    { id: "D", label: "D: Interview" },
    { id: "R", label: "Results" },
  ];

  if (!started) {
    return (
      <section className="space-y-6 rounded-2xl border border-hairline bg-surface/40 p-6 md:p-8">
        <header>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-mint">
            Final assessment
          </p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight">
            Foundations and prerequisites
          </h2>
          <p className="lesson-prose mt-1 text-muted-foreground">
            LLMs, Transformers, tensors, matrix operations, softmax and training a neural network.
          </p>
        </header>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-hairline bg-surface p-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              Total assessment
            </p>
            <p className="mt-1 text-2xl font-semibold">{POINTS.total} points</p>
          </div>
          <div className="rounded-xl border border-hairline bg-surface p-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              Passing score
            </p>
            <p className="mt-1 text-2xl font-semibold">
              {POINTS.passScore}/{POINTS.total}
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-hairline">
          <table className="lesson-supporting w-full">
            <thead className="bg-surface-2 text-left text-muted-foreground">
              <tr>
                <th className={TH}>Section</th>
                <th className={`${TH} text-right`}>Points</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["A: Mini-quiz (5 questions)", SECTION_MAX.A],
                ["B: Tensor and matrix predictions", SECTION_MAX.B],
                ["C: Training loop practice", SECTION_MAX.C],
                ["D: Interview questions (4 questions)", SECTION_MAX.D],
              ].map(([name, pts]) => (
                <tr key={name as string} className="border-b border-hairline/60">
                  <td className="px-3 py-2">{name}</td>
                  <td className="px-3 py-2 text-right font-mono">{pts}</td>
                </tr>
              ))}
              <tr>
                <td className="px-3 py-2 font-semibold">Total</td>
                <td className="px-3 py-2 text-right font-mono font-semibold">{POINTS.total}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="space-y-2">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            To pass
          </p>
          <p className="lesson-prose text-foreground/90">
            You must earn at least {POINTS.passScore} points, complete the training loop practice,
            and show no critical misconceptions about tensor shapes, matrix multiplication, softmax
            or the training loop.
          </p>
          <p className="lesson-supporting text-muted-foreground">
            Every question is scored automatically. Choose carefully: each multiple choice answer
            locks once you pick it.
          </p>
        </div>

        <button type="button" className={`${BTN_PRIMARY} px-5 py-2.5 text-sm`} onClick={start}>
          <Play className="size-4" /> Start assessment
        </button>
      </section>
    );
  }

  return (
    <div key={attempt} className="space-y-5">
      <div
        className="flex flex-wrap items-center gap-2"
        role="tablist"
        aria-label="Assessment sections"
      >
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={section === t.id}
            onClick={() => setSection(t.id)}
            className={`rounded-full border px-3 py-1 font-mono text-[11px] uppercase tracking-wider transition-colors ${
              section === t.id
                ? "border-mint/50 bg-mint/15 text-mint"
                : "border-hairline bg-surface text-muted-foreground hover:border-mint/40 hover:text-foreground"
            }`}
          >
            {t.label}
            {t.id !== "R" ? ` ${sectionScore[t.id]}/${SECTION_MAX[t.id]}` : ""}
          </button>
        ))}
        <span className="ml-auto font-mono text-[12px] text-muted-foreground">
          Total so far: {total} / {POINTS.total}
        </span>
      </div>

      {section === "A" ? (
        <Card title="Section A: Mini-quiz" subtitle="5 questions, 4 points each, 20 points total">
          <Stepper
            questions={SECTION_A}
            answers={answers}
            onAnswer={setAnswer}
            onDone={() => setSection("B")}
            doneLabel="Continue to Section B"
            renderCode={renderCode}
          />
        </Card>
      ) : null}

      {section === "B" ? (
        <div className="space-y-5">
          <Card
            title="Question B1: Tensor shapes"
            subtitle="Predict six results (6 points), then pick the explanation (4 points)"
          >
            <CodeBlock code={B1_CODE} caption="Setup" />
            <p className="lesson-supporting text-muted-foreground">
              Enter the shape of each expression, for example (2, 3). For numel(), enter a number.
            </p>
            <SmallTable headers={["Expression", "Your answer", "Check"]}>
              {B1_ROWS.map((row) => (
                <tr key={row.id} className="border-b border-hairline/60 last:border-b-0">
                  <td className="px-3 py-1.5 font-mono text-[12.5px]">{row.expression}</td>
                  <td className="px-3 py-1.5">
                    <input
                      aria-label={`Answer for ${row.expression}`}
                      className={`${INPUT} max-w-[10rem]`}
                      value={b1Inputs[row.id] ?? ""}
                      disabled={b1Checked}
                      onChange={(e) => setB1Inputs((v) => ({ ...v, [row.id]: e.target.value }))}
                    />
                  </td>
                  <td className="px-3 py-1.5 font-mono text-[12.5px]">
                    {b1Checked ? (
                      b1Correct(row.id) ? (
                        <span className="text-mint">Correct</span>
                      ) : (
                        <span className="text-amber">Expected {row.display}</span>
                      )
                    ) : null}
                  </td>
                </tr>
              ))}
            </SmallTable>
            {!b1Checked ? (
              <button type="button" className={BTN_PRIMARY} onClick={() => setB1Checked(true)}>
                Check my predictions
              </button>
            ) : (
              <p className="font-mono text-[12px] text-mint">Predictions: {b1Values} / 6 points</p>
            )}
            <ChoiceBlock
              question={B1_EXPLAIN}
              answer={answers[B1_EXPLAIN.id]}
              onAnswer={(i) => setAnswer(B1_EXPLAIN.id, i)}
              renderCode={renderCode}
            />
          </Card>

          <Card
            title="Question B2: Matrix multiplication"
            subtitle="Predict the six values (6 points), then pick the explanation (4 points)"
          >
            <p className="lesson-prose text-foreground">Predict the output of:</p>
            <CodeBlock code={B2_CODE} caption="Matrix multiplication" />
            <p className="lesson-supporting text-muted-foreground">
              The result has two rows and three columns. Enter its values row by row.
            </p>
            <div className="grid max-w-sm grid-cols-3 gap-2">
              {b2Inputs.map((value, i) => (
                <div key={i}>
                  <input
                    inputMode="numeric"
                    aria-label={`Row ${Math.floor(i / 3) + 1}, column ${(i % 3) + 1}`}
                    placeholder={`r${Math.floor(i / 3) + 1}c${(i % 3) + 1}`}
                    className={INPUT}
                    value={value}
                    disabled={b2Checked}
                    onChange={(e) =>
                      setB2Inputs((v) => v.map((x, j) => (j === i ? e.target.value : x)))
                    }
                  />
                  {b2Checked ? (
                    <p
                      className={`mt-0.5 font-mono text-[11px] ${b2Correct(i) ? "text-mint" : "text-amber"}`}
                    >
                      {b2Correct(i) ? "Correct" : `Expected ${B2_EXPECTED[i]}`}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
            {!b2Checked ? (
              <button type="button" className={BTN_PRIMARY} onClick={() => setB2Checked(true)}>
                Check my answer
              </button>
            ) : (
              <p className="font-mono text-[12px] text-mint">Values: {b2Values} / 6 points</p>
            )}
            <ChoiceBlock
              question={B2_EXPLAIN}
              answer={answers[B2_EXPLAIN.id]}
              onAnswer={(i) => setAnswer(B2_EXPLAIN.id, i)}
              renderCode={renderCode}
            />
          </Card>

          <button type="button" className={BTN_PRIMARY} onClick={() => setSection("C")}>
            Continue to Section C
          </button>
        </div>
      ) : null}

      {section === "C" ? (
        <div className="space-y-5">
          <Card
            title="Question C1: Order a training step"
            subtitle={`Number the operations 1 to 5, ${C1_POINTS} points each, ${C1_STEPS.length * C1_POINTS} points`}
          >
            <p className="lesson-prose text-foreground">
              Put these five operations in the order used in this module's training loop. Enter 1
              for the first operation and 5 for the last.
            </p>
            <SmallTable headers={["Operation", "Position", "Check"]}>
              {C1_STEPS.map((step) => (
                <tr key={step.id} className="border-b border-hairline/60 last:border-b-0">
                  <td className="px-3 py-1.5 font-mono text-[12.5px]">{step.code}</td>
                  <td className="px-3 py-1.5">
                    <select
                      aria-label={`Position of ${step.code}`}
                      className={`${INPUT} max-w-[6rem]`}
                      value={c1Order[step.id] ?? ""}
                      disabled={c1Checked}
                      onChange={(e) => setC1Order((v) => ({ ...v, [step.id]: e.target.value }))}
                    >
                      <option value="">-</option>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-3 py-1.5 font-mono text-[12.5px]">
                    {c1Checked ? (
                      c1Correct(step.id) ? (
                        <span className="text-mint">Correct</span>
                      ) : (
                        <span className="text-amber">Expected {step.position}</span>
                      )
                    ) : null}
                  </td>
                </tr>
              ))}
            </SmallTable>
            {!c1Checked ? (
              <button type="button" className={BTN_PRIMARY} onClick={() => setC1Checked(true)}>
                Check the order
              </button>
            ) : (
              <p className="font-mono text-[12px] text-mint">
                Order: {c1Points} / {C1_STEPS.length * C1_POINTS} points
              </p>
            )}
          </Card>

          <Card
            title="Question C2: One gradient descent step"
            subtitle={`4 values, ${C2_POINTS} points each, ${C2_FIELDS.length * C2_POINTS} points`}
          >
            <p className="lesson-prose text-foreground">
              A model predicts <strong className="font-semibold">ŷ = w × x</strong> and uses the
              squared error <strong className="font-semibold">L = (ŷ − y)²</strong>. Assume x ={" "}
              {C2_SETUP.x}, w = {C2_SETUP.w}, y = {C2_SETUP.y} and a learning rate of {C2_SETUP.lr}.
              The gradient is <strong className="font-semibold">∂L/∂w = 2(wx − y)x</strong>, and the
              update is <strong className="font-semibold">w_new = w − lr × ∂L/∂w</strong>.
            </p>
            <div className="grid max-w-md gap-2">
              {C2_FIELDS.map((f) => (
                <div key={f.id} className="grid grid-cols-[1fr_8rem_auto] items-center gap-2">
                  <label htmlFor={`c2-${f.id}`} className="lesson-supporting text-foreground/90">
                    {f.label}
                  </label>
                  <input
                    id={`c2-${f.id}`}
                    inputMode="decimal"
                    className={INPUT}
                    value={c2Inputs[f.id] ?? ""}
                    disabled={c2Checked}
                    onChange={(e) => setC2Inputs((v) => ({ ...v, [f.id]: e.target.value }))}
                  />
                  <span className="font-mono text-[12px]">
                    {c2Checked ? (
                      c2Correct(f.id) ? (
                        <span className="text-mint">Correct</span>
                      ) : (
                        <span className="text-amber">Expected {f.expected}</span>
                      )
                    ) : null}
                  </span>
                </div>
              ))}
            </div>
            {!c2Checked ? (
              <button type="button" className={BTN_PRIMARY} onClick={() => setC2Checked(true)}>
                Check my values
              </button>
            ) : (
              <p className="font-mono text-[12px] text-mint">
                Values: {c2Points} / {C2_FIELDS.length * C2_POINTS} points
              </p>
            )}
          </Card>

          <Card title="Question C3: Spot the problems" subtitle="2 questions, 9 points total">
            <Stepper
              questions={SECTION_C_CHOICE}
              answers={answers}
              onAnswer={setAnswer}
              onDone={() => setSection("D")}
              doneLabel="Continue to Section D"
              renderCode={renderCode}
            />
          </Card>
        </div>
      ) : null}

      {section === "D" ? (
        <Card
          title="Section D: Interview questions"
          subtitle="4 questions, 5 points each, 20 points total"
        >
          <Stepper
            questions={SECTION_D}
            answers={answers}
            onAnswer={setAnswer}
            onDone={() => setSection("R")}
            doneLabel="Finish and see my result"
            renderCode={renderCode}
          />
        </Card>
      ) : null}

      {section === "R" ? (
        <Card title="Your result" subtitle={`Passing score ${POINTS.passScore} / ${POINTS.total}`}>
          <div className="flex flex-wrap items-end gap-3">
            <span className="font-mono text-5xl text-mint">{total}</span>
            <span className="pb-1.5 font-mono text-lg text-muted-foreground">/ {POINTS.total}</span>
            <span
              className={`mb-1.5 rounded-full border px-3 py-1 font-mono text-[11px] uppercase tracking-wider ${
                passed
                  ? "border-mint/50 bg-mint/15 text-mint"
                  : "border-amber/50 bg-amber/10 text-amber"
              }`}
            >
              {passed ? "Passed" : "Not passed yet"}
            </span>
          </div>

          <SmallTable headers={["Section", "Points"]}>
            {(["A", "B", "C", "D"] as const).map((id) => (
              <tr key={id} className="border-b border-hairline/60">
                <td className="px-3 py-1.5">
                  {
                    {
                      A: "A: Mini-quiz",
                      B: "B: Tensor and matrix predictions",
                      C: "C: Training loop practice",
                      D: "D: Interview questions",
                    }[id]
                  }
                </td>
                <td className="px-3 py-1.5 font-mono">
                  {sectionScore[id]} / {SECTION_MAX[id]}
                </td>
              </tr>
            ))}
            <tr>
              <td className="px-3 py-1.5 font-semibold">Total</td>
              <td className="px-3 py-1.5 font-mono font-semibold">
                {total} / {POINTS.total}
              </td>
            </tr>
          </SmallTable>

          <div className="space-y-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              To pass you need all three
            </p>
            <ul className="space-y-1.5">
              {[
                {
                  ok: total >= POINTS.passScore,
                  text: `At least ${POINTS.passScore} points (you have ${total})`,
                },
                { ok: practicalDone, text: "Training loop practice completed (C1 and C2 checked)" },
                {
                  ok: criticalOk,
                  text: "No critical misconceptions about tensor shapes, matrix multiplication, softmax or the training loop",
                },
              ].map((c) => (
                <li
                  key={c.text}
                  className="lesson-supporting flex items-start gap-2 text-foreground/90"
                >
                  {c.ok ? (
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-mint" />
                  ) : (
                    <XCircle className="mt-0.5 size-4 shrink-0 text-rose-400" />
                  )}
                  {c.text}
                </li>
              ))}
            </ul>
            <ul className="space-y-1 pl-6">
              {critical.map((c) => (
                <li
                  key={c.id}
                  className={`lesson-supporting ${c.ok ? "text-foreground/80" : "text-amber"}`}
                >
                  {c.ok ? "Shown: " : "Review: "}
                  {c.text}
                </li>
              ))}
            </ul>
          </div>

          {passed ? (
            <p className="lesson-supporting font-semibold text-mint">
              You passed. This lesson is now marked complete.
            </p>
          ) : (
            <p className="lesson-supporting text-foreground/90">
              Go back to any section to review, or start again.
            </p>
          )}
          <button type="button" className={BTN} onClick={reset}>
            <RotateCcw className="size-3.5" /> Retake the assessment
          </button>
        </Card>
      ) : null}
    </div>
  );
}
