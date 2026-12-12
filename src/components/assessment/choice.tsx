import { useState, type ReactNode } from "react";
import type { ChoiceQuestion } from "@/lessons/choice-question";

// Building blocks shared by the module assessments of every track (SQL, Transformers, ...).
// Code in questions is drawn by `renderCode`, so each track can highlight its own language.

/** Points for a multiple choice question that does not set its own. */
export const DEFAULT_CHOICE_POINTS = 4;

export const BTN =
  "inline-flex items-center gap-1.5 rounded-md border border-hairline bg-surface px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-mint/40 disabled:cursor-not-allowed disabled:opacity-50";
export const BTN_PRIMARY = `${BTN} border-mint/50 bg-mint/15 text-mint`;
export const INPUT =
  "w-full rounded-md border border-hairline bg-surface px-2.5 py-1.5 font-mono text-[13px] text-foreground focus:border-mint focus:outline-none focus:ring-1 focus:ring-mint disabled:opacity-60";
export const TH =
  "border-b border-hairline px-3 py-2 font-mono text-[11px] uppercase tracking-[0.12em]";

export const pointsOf = (q: ChoiceQuestion) => q.points ?? DEFAULT_CHOICE_POINTS;

/** Inline `code` and **bold** in short strings. */
export function inline(text: string): ReactNode[] {
  return text.split(/(\*\*.*?\*\*|`.*?`)/g).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={i}
          className="rounded bg-mint/10 px-1.5 py-0.5 font-mono text-[0.85em] font-medium text-mint"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

function PlainCode({ code }: { code: string }) {
  return (
    <pre className="lesson-code overflow-x-auto rounded-lg border border-hairline bg-surface-2/50 px-4 py-3 font-mono">
      <code>{code}</code>
    </pre>
  );
}

export function Card({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-4 rounded-2xl border border-hairline bg-surface/40 p-5">
      <header>
        <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
        {subtitle ? (
          <p className="mt-0.5 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            {subtitle}
          </p>
        ) : null}
      </header>
      {children}
    </section>
  );
}

export function ChoiceBlock({
  question,
  answer,
  onAnswer,
  renderCode,
}: {
  question: ChoiceQuestion;
  answer: number | undefined;
  onAnswer: (index: number) => void;
  /** Draws `question.code`. Defaults to the SQL block; other tracks pass their own. */
  renderCode?: (code: string) => ReactNode;
}) {
  const answered = answer !== undefined;
  const correct = answer === question.correctIndex;
  const pts = pointsOf(question);

  return (
    <div className="space-y-3">
      <p className="lesson-prose text-foreground">{question.prompt}</p>
      {question.code ? (
        renderCode ? (
          renderCode(question.code)
        ) : (
          <PlainCode code={question.code} />
        )
      ) : null}
      <div className="space-y-2" role="radiogroup" aria-label={question.prompt}>
        {question.options.map((option, i) => {
          const picked = answer === i;
          const isCorrect = i === question.correctIndex;
          const show = answered && (isCorrect || picked);
          return (
            <button
              key={i}
              type="button"
              role="radio"
              aria-checked={picked}
              disabled={answered}
              onClick={() => onAnswer(i)}
              className={`flex w-full items-start gap-3 rounded-lg border px-4 py-3 text-left transition-colors ${
                show && isCorrect
                  ? "border-mint/60 bg-mint/10"
                  : show && picked
                    ? "border-rose-500/50 bg-rose-500/10"
                    : "border-hairline bg-surface hover:border-mint/40"
              } ${answered && !show ? "opacity-60" : ""}`}
            >
              <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border border-hairline font-mono text-[11px]">
                {question.options.length > 2 ? String.fromCharCode(65 + i) : i === 0 ? "T" : "F"}
              </span>
              <span className="lesson-supporting text-foreground/90">{option}</span>
            </button>
          );
        })}
      </div>
      {answered ? (
        <div
          className={`lesson-supporting rounded-lg border p-3 ${
            correct ? "border-mint/40 bg-mint/10" : "border-amber/40 bg-amber/10"
          }`}
        >
          <p className="font-semibold">
            {correct ? `Correct (${pts} points)` : "Not quite (0 points)"}
          </p>
          <p className="mt-1 text-foreground/90">{question.explanation}</p>
        </div>
      ) : null}
    </div>
  );
}

/** One question at a time with numbered dots. */
export function Stepper({
  questions,
  answers,
  onAnswer,
  onDone,
  doneLabel,
  renderCode,
}: {
  questions: ChoiceQuestion[];
  answers: Record<string, number>;
  onAnswer: (id: string, index: number) => void;
  onDone: () => void;
  doneLabel: string;
  renderCode?: (code: string) => ReactNode;
}) {
  const [index, setIndex] = useState(0);
  const q = questions[index];
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
          Question {index + 1} of {questions.length}
        </p>
        <div className="flex gap-1.5">
          {questions.map((x, i) => (
            <button
              key={x.id}
              type="button"
              aria-label={`Question ${i + 1}`}
              onClick={() => setIndex(i)}
              className={`size-6 rounded-full border font-mono text-[10px] ${
                i === index
                  ? "border-mint bg-mint/20 text-mint"
                  : answers[x.id] !== undefined
                    ? "border-violet/50 bg-violet/10 text-violet"
                    : "border-hairline text-muted-foreground"
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>
      <ChoiceBlock
        key={q.id}
        question={q}
        answer={answers[q.id]}
        onAnswer={(i) => onAnswer(q.id, i)}
        renderCode={renderCode}
      />
      <div className="flex gap-2">
        <button
          type="button"
          className={BTN}
          disabled={index === 0}
          onClick={() => setIndex((i) => i - 1)}
        >
          Previous
        </button>
        {index < questions.length - 1 ? (
          <button type="button" className={BTN_PRIMARY} onClick={() => setIndex((i) => i + 1)}>
            Next question
          </button>
        ) : (
          <button type="button" className={BTN_PRIMARY} onClick={onDone}>
            {doneLabel}
          </button>
        )}
      </div>
    </div>
  );
}
