import React, { useState, useEffect } from "react";
import {
  CheckCircle2,
  XCircle,
  ArrowRight,
  RefreshCcw,
  Sparkles,
  Terminal,
  Loader2,
  Lightbulb,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { InteractivePythonBlock } from "./InteractivePythonBlock";
import { emitQuizResults, QUIZ_STARTED_EVENT, type QuizReviewItem } from "@/lib/rivet/quiz";
import { runPython, stoppedMessage } from "@/lib/python-sandbox";

/** Runs answer code in the isolated sandbox and returns its combined output. Throws on errors. */
async function runGradedPython(
  code: string,
  packages: string[] | undefined,
  signal: AbortSignal,
): Promise<string> {
  let out = "";
  const r = await runPython({
    code,
    packages,
    signal,
    timeoutMs: 30_000,
    onStdout: (t) => (out += t),
    onStderr: (t) => (out += t),
  });
  if (r.stopped) throw new Error(stoppedMessage(r, 30_000));
  if (!r.ok) throw new Error(r.error ?? "Python failed to run.");
  return out.trim();
}

export type QuizQuestion = {
  id: string;
  question: string;
  options?: string[];
  correctIndex?: number;
  commandAnswer?: string | string[];
  explanation?: string;
  interactiveCode?: boolean;
  initialCode?: string;
  testCode?: string;
  expectedOutput?: string;
  packages?: string[];
  requiredCodePatterns?: string[];
  validationMessage?: string;
  forbiddenCodePatterns?: { pattern: string; message: string }[];
  gradeLastLine?: boolean;
};

function renderInlineCode(text: string) {
  return text.split(/(`[^`]+`)/g).map((part, index) => {
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={index}
          className="mx-0.5 inline whitespace-nowrap rounded-md border border-mint/20 bg-mint/10 px-1.5 py-0.5 font-mono text-[0.82em] font-medium text-mint"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

function validateRequiredCodePatterns(question: QuizQuestion, code: string): string | null {
  // Comments do not count as a solution. This catches output-only shortcuts while
  // allowing normal whitespace differences in a learner's code.
  const executableCode = code.replace(/#.*/g, "");

  const forbidden = question.forbiddenCodePatterns?.find(({ pattern }) =>
    new RegExp(pattern, "m").test(executableCode),
  );
  if (forbidden) return forbidden.message;

  if (!question.requiredCodePatterns?.length) return null;

  const matchesAllPatterns = question.requiredCodePatterns.every((pattern) =>
    new RegExp(pattern, "m").test(executableCode),
  );

  return matchesAllPatterns
    ? null
    : question.validationMessage || "Your code needs to use the required variables and operations.";
}

/**
 * Pass rule: 75% for a four-question quiz, 80% otherwise, and every coding
 * question must pass regardless of the overall score.
 */
function getQuizPassResult(total: number, score: number, codingResults: boolean[]) {
  const required = total === 4 ? 75 : 80;
  const percentage = total ? Math.round((score / total) * 100) : 0;
  const codingPassed = codingResults.every(Boolean);
  return { percentage, required, codingPassed, passed: percentage >= required && codingPassed };
}

function PassStatus({ result }: { result: ReturnType<typeof getQuizPassResult> }) {
  return (
    <p
      className={cn(
        "mx-auto mt-3 max-w-md text-sm font-medium",
        result.passed ? "text-mint" : "text-rose",
      )}
    >
      {result.passed
        ? "Passed. This lesson is now marked complete."
        : !result.codingPassed && result.percentage >= result.required
          ? "Not passed yet. The coding question must pass to complete this lesson."
          : `Not passed yet. You need ${result.required}%${result.codingPassed ? "" : " and a passing coding answer"} to complete this lesson.`}
    </p>
  );
}

/** Compares graded output, optionally only the last line so learner prints cannot affect it. */
function isExpectedOutput(question: QuizQuestion, actualOutput: string): boolean {
  const expected = (question.expectedOutput || "").trim();
  if (!question.gradeLastLine) return actualOutput === expected;
  const lines = actualOutput.trim().split("\n");
  return lines[lines.length - 1].trim() === expected;
}

function parsePythonError(errorText: string): { coreIssue: string; hint: string } | null {
  if (!errorText) return null;

  if (
    errorText.includes("TypeError") &&
    (errorText.includes("takes no arguments") || errorText.match(/takes \d+ positional arguments/))
  ) {
    return {
      coreIssue:
        "Your class was initialized incorrectly because Python couldn't find a valid __init__ method with the right parameters.",
      hint: "Check your __init__ spelling (e.g. not __int__) and make sure it accepts 'self' along with any required parameters.",
    };
  }

  if (
    errorText.includes("TypeError") &&
    errorText.includes("missing") &&
    errorText.includes("required positional argument")
  ) {
    return {
      coreIssue: "Python expected an instance reference or parameter but didn't get one.",
      hint: "Did you forget to add 'self' as the first parameter in __init__(self, ...), or did you miss a required attribute?",
    };
  }

  if (errorText.includes("AttributeError")) {
    const attrMatch = errorText.match(/has no attribute '([^']+)'/);
    if (attrMatch) {
      const attrName = attrMatch[1];
      return {
        coreIssue: `The '${attrName}' attribute was never attached to the object instance.`,
        hint: `Make sure you are assigning the parameter using self.${attrName} = ${attrName} inside __init__.`,
      };
    }
  }

  if (errorText.includes("SyntaxError")) {
    const execMatch = errorText.match(/File "<exec>", line (\d+)/);
    const lineStr = execMatch ? ` on line ${execMatch[1]}` : "";
    return {
      coreIssue: "We found a syntax error in your code.",
      hint: `Check your syntax${lineStr}. Make sure you aren't missing any colons (:) or parentheses.`,
    };
  }

  if (errorText.includes("IndentationError")) {
    return {
      coreIssue: "Your code has inconsistent spacing.",
      hint: "Make sure everything inside your class and methods is indented correctly (usually 4 spaces).",
    };
  }

  return null;
}

export type QuizData = {
  questions: QuizQuestion[];
  isFinalQuiz?: boolean;
  compact?: boolean;
};

/**
 * Final quizzes render on the server and hydrate in the browser. A random
 * shuffle would produce different option orders in those two renders, so use
 * the question ID to create one stable ordering instead.
 */
function stableOptionShuffle(question: QuizQuestion) {
  const options = (question.options ?? []).map((text, idx) => ({
    text,
    isCorrect: idx === question.correctIndex,
    originalIndex: idx,
  }));

  let seed = Array.from(question.id).reduce(
    (hash, char) => (hash * 31 + char.charCodeAt(0)) >>> 0,
    0,
  );
  const next = () => {
    seed = (seed + 0x6d2b79f5) >>> 0;
    let value = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };

  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  return options;
}

function NormalQuiz({
  data,
  onActiveChange,
}: {
  data: QuizData;
  onActiveChange?: (active: boolean) => void;
}) {
  const [isStarted, setIsStarted] = useState(data.isFinalQuiz ? true : false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [quizAttempt, setQuizAttempt] = useState(0);
  const [commandInput, setCommandInput] = useState("");
  const [isCommandCorrect, setIsCommandCorrect] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluationOutput, setEvaluationOutput] = useState("");
  const [codingResults, setCodingResults] = useState<boolean[]>([]);
  const reviewRef = React.useRef<QuizReviewItem[]>([]);
  const evaluationRef = React.useRef<AbortController | null>(null);
  const cardRef = React.useRef<HTMLDivElement>(null);
  const feedbackRef = React.useRef<HTMLDivElement>(null);
  const nextButtonRef = React.useRef<HTMLButtonElement>(null);

  // After an answer: focus "Next Question" (it is sticky, so it is already on screen) so Enter
  // continues, and once the feedback has expanded, bring the explanation into view if needed.
  useEffect(() => {
    if (isAnswered) nextButtonRef.current?.focus({ preventScroll: true });
  }, [isAnswered]);

  const revealFeedback = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    feedbackRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" });
  };

  // On Start Quiz (and Retake), the card expands from the start panel, so bring its top to
  // the top of the screen instead of leaving the first question low on the page.
  useEffect(() => {
    if (quizAttempt === 0) return;
    const card = cardRef.current;
    if (!card) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    card.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }, [quizAttempt]);

  // On the next question, scroll back up only if the top of the card has left the screen.
  useEffect(() => {
    if (!isStarted || currentIndex === 0) return;
    const card = cardRef.current;
    if (!card || card.getBoundingClientRect().top >= 72) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    card.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }, [currentIndex, isStarted]);

  useEffect(
    () => () => {
      evaluationRef.current?.abort();
      evaluationRef.current = null;
    },
    [data],
  );

  useEffect(() => {
    onActiveChange?.(isStarted && !isFinished);
  }, [isStarted, isFinished, onActiveChange]);

  const currentQuestion = data.questions[currentIndex];

  const shuffledOptions = React.useMemo(() => {
    if (!currentQuestion || !currentQuestion.options) return [];
    const options = currentQuestion.options.map((opt, idx) => ({
      text: opt,
      isCorrect: idx === currentQuestion.correctIndex,
      originalIndex: idx,
    }));
    // Re-shuffle for each new attempt as well as each new question.
    void quizAttempt;
    // Fisher-Yates shuffle
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }
    return options;
  }, [currentQuestion, quizAttempt]);

  useEffect(() => {
    if (isFinished) {
      emitQuizResults(reviewRef.current);
      const result = getQuizPassResult(data.questions.length, score, codingResults);
      if (result.passed) {
        window.dispatchEvent(
          new CustomEvent("quiz-passed", { detail: { score: result.percentage } }),
        );
      }
    }
  }, [isFinished, score, data.questions.length, codingResults]);

  const handleStart = () => {
    evaluationRef.current?.abort();
    evaluationRef.current = null;
    setIsEvaluating(false);
    setIsStarted(true);
    setCurrentIndex(0);
    setScore(0);
    setCodingResults([]);
    setIsFinished(false);
    setSelectedOption(null);
    setCommandInput("");
    setIsCommandCorrect(false);
    setIsAnswered(false);
    setEvaluationOutput("");
    reviewRef.current = [];
    setQuizAttempt((prev) => prev + 1);

    // Dispatch a custom event so other components (like animations) know the quiz started
    window.dispatchEvent(new CustomEvent("quiz-started"));
  };

  const handleSelectOption = (index: number) => {
    if (isAnswered) return;
    setSelectedOption(index);
    setIsAnswered(true);
    const picked = shuffledOptions[index];
    reviewRef.current.push({
      question: currentQuestion.question,
      userAnswer: picked.text,
      correctAnswer: shuffledOptions.find((o) => o.isCorrect)?.text ?? "",
      correct: picked.isCorrect,
      explanation: currentQuestion.explanation,
    });
    if (picked.isCorrect) {
      setScore((s) => s + 1);
    }
  };

  const handleCommandSubmit = async () => {
    if (
      (!currentQuestion.commandAnswer && !currentQuestion.interactiveCode) ||
      isAnswered ||
      isEvaluating ||
      evaluationRef.current
    )
      return;

    setIsEvaluating(true);
    const controller = new AbortController();
    evaluationRef.current = controller;
    let correct = false;
    let actualOutput = "";

    if (currentQuestion.interactiveCode) {
      try {
        const validationError = validateRequiredCodePatterns(currentQuestion, commandInput);
        if (validationError) {
          actualOutput = validationError;
          throw new Error(validationError);
        }
        const fullCode = commandInput + "\n\n" + (currentQuestion.testCode || "");
        actualOutput = await runGradedPython(fullCode, currentQuestion.packages, controller.signal);
        correct = isExpectedOutput(currentQuestion, actualOutput);
      } catch (e: unknown) {
        actualOutput = String(e);
        correct = false;
      }
      if (controller.signal.aborted || evaluationRef.current !== controller) return;
      setEvaluationOutput(actualOutput);
    } else {
      const normalize = (str: string) => str.trim().replace(/\s+/g, " ");
      const answers = Array.isArray(currentQuestion.commandAnswer)
        ? currentQuestion.commandAnswer
        : [currentQuestion.commandAnswer];
      correct = answers.some((ans) => normalize(commandInput) === normalize(ans!));
    }

    setIsCommandCorrect(correct);
    if (currentQuestion.interactiveCode) setCodingResults((results) => [...results, correct]);
    reviewRef.current.push({
      question: currentQuestion.question,
      userAnswer: commandInput,
      correctAnswer: currentQuestion.interactiveCode
        ? `Expected output: ${currentQuestion.expectedOutput ?? ""}`
        : [currentQuestion.commandAnswer].flat().join(" or "),
      correct,
      explanation: currentQuestion.interactiveCode
        ? [currentQuestion.explanation, actualOutput && `Your output: ${actualOutput}`]
            .filter(Boolean)
            .join(" ")
        : currentQuestion.explanation,
    });
    if (correct) {
      setScore((s) => s + 1);
    }

    evaluationRef.current = null;
    setIsEvaluating(false);
    setIsAnswered(true);
  };

  const handleNext = () => {
    if (currentIndex < data.questions.length - 1) {
      // Clamp so a fast double click cannot step past the last question.
      setCurrentIndex((i) => Math.min(i + 1, data.questions.length - 1));
      setSelectedOption(null);
      setCommandInput("");
      setIsCommandCorrect(false);
      setIsAnswered(false);
      setEvaluationOutput("");
    } else {
      setIsFinished(true);
    }
  };

  if (!isStarted) {
    return (
      <div className="mt-8 rounded-xl border border-mint/30 bg-mint/5 p-6 text-center shadow-sm">
        <div className="mx-auto grid size-12 place-items-center rounded-full bg-mint/20 text-mint mb-4">
          <Sparkles className="size-6" />
        </div>
        <h3 className="text-lg font-semibold text-foreground">Ready to test your knowledge?</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Take a quick {data.questions.length}-question quiz to solidify what you just learned.
        </p>
        <button
          onClick={handleStart}
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground transition-all hover:bg-primary/90 hover:scale-105 active:scale-95"
        >
          Start Quiz
          <ArrowRight className="size-4" />
        </button>
      </div>
    );
  }

  if (isFinished) {
    const percentage = Math.round((score / data.questions.length) * 100);
    let feedback = "";
    if (percentage === 100) feedback = "Perfect! You nailed every concept.";
    else if (percentage >= 80) feedback = "Great job! You have a solid grasp of the material.";
    else if (percentage >= 60)
      feedback = "Good effort! A quick review might help you master the rest.";
    else feedback = "Keep learning! Review the lesson and try again when you're ready.";

    return (
      <div className="mt-8 rounded-xl border border-hairline bg-surface p-8 text-center shadow-md">
        <div className="text-5xl font-bold tracking-tight text-mint mb-2">
          {score} <span className="text-2xl text-muted-foreground">/ {data.questions.length}</span>
        </div>
        <h3 className="text-xl font-semibold text-foreground mt-4">{percentage}% Score</h3>
        <p className="mt-2 text-muted-foreground">{feedback}</p>
        <PassStatus result={getQuizPassResult(data.questions.length, score, codingResults)} />

        <button
          onClick={handleStart}
          className="mt-8 inline-flex items-center gap-2 rounded-full border border-hairline bg-surface-2 px-6 py-2.5 text-sm font-medium transition-colors hover:bg-surface-3"
        >
          <RefreshCcw className="size-4" />
          Retake Quiz
        </button>
      </div>
    );
  }

  return (
    <div
      ref={cardRef}
      className={cn(
        "scroll-mt-24",
        data.isFinalQuiz
          ? "mt-12 relative overflow-clip rounded-3xl border border-white/5 bg-gradient-to-br from-surface to-surface-2 p-8 shadow-2xl md:p-12"
          : "mt-8 rounded-xl border border-hairline bg-surface p-6 shadow-sm overflow-clip",
      )}
    >
      {data.isFinalQuiz && (
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-mint/5 blur-[100px]" />
      )}

      <div className="relative z-10 mb-6 flex items-center justify-between">
        <div
          className={cn(
            "font-mono uppercase tracking-wider text-muted-foreground",
            data.isFinalQuiz ? "text-sm font-medium tracking-[0.2em]" : "text-xs",
          )}
        >
          Question {currentIndex + 1} of {data.questions.length}
        </div>
        <div className={cn("font-medium text-mint", data.isFinalQuiz ? "text-sm" : "text-xs")}>
          Score: {score}
        </div>
      </div>

      <div
        className={cn(
          "w-full rounded-full",
          data.isFinalQuiz ? "mb-10 h-1.5 bg-surface-3/50" : "mb-6 h-1 bg-surface-2",
        )}
      >
        <motion.div
          className="h-full rounded-full bg-mint"
          initial={{ width: `${(currentIndex / data.questions.length) * 100}%` }}
          animate={{ width: `${((currentIndex + 1) / data.questions.length) * 100}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      <h3
        className={cn(
          "relative z-10 leading-relaxed text-foreground",
          data.isFinalQuiz
            ? "mb-10 text-2xl font-medium tracking-tight md:text-3xl"
            : "mb-6 text-lg font-medium",
        )}
      >
        {renderInlineCode(currentQuestion.question)}
      </h3>

      {currentQuestion.interactiveCode ? (
        <InteractivePythonBlock
          initialCode={currentQuestion.initialCode || ""}
          onChange={(code) => setCommandInput(code)}
          hideRunButton={true}
          hideOutput={true}
          className="my-0 border-hairline/60"
          customFooterAction={
            !isAnswered && (
              <div className="flex items-center gap-2">
                {isEvaluating && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      evaluationRef.current?.abort();
                      evaluationRef.current = null;
                      setIsEvaluating(false);
                    }}
                  >
                    Stop
                  </Button>
                )}
                <button
                  onClick={handleCommandSubmit}
                  disabled={!commandInput.trim() || isEvaluating}
                  className="h-7 px-3 text-xs inline-flex items-center gap-1.5 rounded bg-mint hover:bg-mint/90 font-bold text-slate-900 shadow-[0_0_12px_rgba(110,231,183,0.3)] transition-all disabled:pointer-events-none disabled:opacity-50"
                >
                  {isEvaluating ? <Loader2 className="size-3.5 animate-spin" /> : "Submit"}
                  {!isEvaluating && <ArrowRight className="size-3.5" />}
                </button>
              </div>
            )
          }
        />
      ) : currentQuestion.commandAnswer ? (
        <div className="flex flex-col gap-4">
          <div className="relative">
            {(() => {
              const ansStr = Array.isArray(currentQuestion.commandAnswer)
                ? currentQuestion.commandAnswer[0]
                : currentQuestion.commandAnswer;
              const isMultiline = ansStr && ansStr.includes("\n");

              if (isMultiline) {
                return (
                  <textarea
                    value={commandInput}
                    onChange={(e) => setCommandInput(e.target.value)}
                    disabled={isAnswered}
                    placeholder="Type your code here (Ctrl+Enter to submit)..."
                    rows={6}
                    className="w-full rounded-lg border border-hairline bg-surface-2 py-3 px-4 text-sm font-mono text-foreground placeholder:text-muted-foreground focus:border-mint focus:outline-none focus:ring-1 focus:ring-mint disabled:opacity-50 resize-y"
                    onKeyDown={(e) => {
                      if (
                        e.key === "Enter" &&
                        (e.metaKey || e.ctrlKey) &&
                        !isAnswered &&
                        commandInput.trim()
                      ) {
                        handleCommandSubmit();
                      }
                    }}
                  />
                );
              }

              return (
                <>
                  <Terminal className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="text"
                    value={commandInput}
                    onChange={(e) => setCommandInput(e.target.value)}
                    disabled={isAnswered}
                    placeholder="Type your command here..."
                    className="w-full rounded-lg border border-hairline bg-surface-2 py-3 pl-10 pr-4 text-sm font-mono text-foreground placeholder:text-muted-foreground focus:border-mint focus:outline-none focus:ring-1 focus:ring-mint disabled:opacity-50"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !isAnswered && commandInput.trim()) {
                        handleCommandSubmit();
                      }
                    }}
                  />
                </>
              );
            })()}
          </div>
          {!isAnswered && (
            <button
              onClick={handleCommandSubmit}
              disabled={!commandInput.trim()}
              className="inline-flex w-fit items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-all hover:bg-primary/90 hover:scale-105 active:scale-95 disabled:pointer-events-none disabled:opacity-50"
            >
              Submit Command
              <ArrowRight className="size-4" />
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {shuffledOptions.map((opt, i) => {
            const isSelected = selectedOption === i;
            const isCorrect = opt.isCorrect;

            let btnClass = "border-hairline bg-surface-2 hover:border-mint/50 hover:bg-surface-3";

            if (data.isFinalQuiz && !isAnswered) {
              btnClass =
                "border-hairline/40 bg-surface/30 hover:border-mint/30 hover:bg-surface hover:shadow-md";
            }

            if (isAnswered) {
              if (isCorrect) {
                btnClass = data.isFinalQuiz
                  ? "border-mint/50 bg-mint/10 text-mint shadow-sm"
                  : "border-mint bg-mint/10 text-mint";
              } else if (isSelected) {
                btnClass = data.isFinalQuiz
                  ? "border-rose-500/50 bg-rose-500/10 text-rose-500 shadow-sm"
                  : "border-rose-500/50 bg-rose-500/10 text-rose-500";
              } else {
                btnClass = "border-hairline bg-surface/50 opacity-50";
              }
            }

            return (
              <button
                key={i}
                onClick={() => handleSelectOption(i)}
                disabled={isAnswered}
                className={cn(
                  "relative z-10 flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition-all duration-300",
                  btnClass,
                  data.isFinalQuiz ? "md:px-6 md:py-5" : "text-sm",
                )}
              >
                <div className="flex items-center gap-4">
                  {data.isFinalQuiz && (
                    <div
                      className={cn(
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-sm font-medium transition-colors",
                        isAnswered && isCorrect
                          ? "border-primary bg-primary text-primary-foreground"
                          : isAnswered && isSelected && !isCorrect
                            ? "border-rose-500 bg-rose-500 text-white"
                            : "border-hairline bg-surface text-muted-foreground",
                      )}
                    >
                      {String.fromCharCode(65 + i)}
                    </div>
                  )}
                  <span
                    className={cn(
                      isAnswered && isCorrect ? "font-medium" : "",
                      data.isFinalQuiz ? "text-base md:text-lg" : "",
                    )}
                  >
                    {renderInlineCode(opt.text)}
                  </span>
                </div>
                {isAnswered && isCorrect && (
                  <CheckCircle2
                    className={cn("shrink-0 text-mint", data.isFinalQuiz ? "size-6" : "size-4")}
                  />
                )}
                {isAnswered && isSelected && !isCorrect && (
                  <XCircle
                    className={cn("shrink-0 text-rose-500", data.isFinalQuiz ? "size-6" : "size-4")}
                  />
                )}
              </button>
            );
          })}
        </div>
      )}

      <AnimatePresence>
        {isAnswered && (
          <motion.div
            initial={{ opacity: 0, height: 0, marginTop: 0 }}
            animate={{ opacity: 1, height: "auto", marginTop: 24 }}
            exit={{ opacity: 0, height: 0, marginTop: 0 }}
            ref={feedbackRef}
            onAnimationComplete={(definition) => {
              // Fires for both enter and exit; only the enter animation expands to "auto".
              if ((definition as { height?: unknown }).height === "auto") revealFeedback();
            }}
            className="overflow-hidden"
          >
            <div
              className={`rounded-lg border p-4 ${
                (
                  currentQuestion.commandAnswer || currentQuestion.interactiveCode
                    ? isCommandCorrect
                    : selectedOption !== null && shuffledOptions[selectedOption].isCorrect
                )
                  ? "border-mint/30 bg-mint/5 text-mint"
                  : currentQuestion.interactiveCode
                    ? "border-amber-500/30 bg-amber-500/5 text-amber-500"
                    : "border-rose-500/30 bg-rose-500/5 text-rose-500"
              }`}
            >
              <p className="text-sm font-medium mb-1">
                {(
                  currentQuestion.commandAnswer || currentQuestion.interactiveCode
                    ? isCommandCorrect
                    : selectedOption !== null && shuffledOptions[selectedOption].isCorrect
                )
                  ? currentQuestion.interactiveCode
                    ? "Code executed successfully!"
                    : currentQuestion.commandAnswer
                      ? "Command successful!"
                      : "Correct!"
                  : currentQuestion.interactiveCode
                    ? "Needs Revision"
                    : "Incorrect."}
              </p>

              {currentQuestion.commandAnswer && !isCommandCorrect && (
                <p className="mb-2 text-sm font-mono text-rose-500">
                  Expected:{" "}
                  {Array.isArray(currentQuestion.commandAnswer)
                    ? currentQuestion.commandAnswer[0]
                    : currentQuestion.commandAnswer}
                </p>
              )}
              {currentQuestion.interactiveCode && !isCommandCorrect
                ? (() => {
                    const friendlyError = parsePythonError(evaluationOutput);
                    return (
                      <div className="mt-2 space-y-4">
                        {friendlyError ? (
                          <>
                            <p className="text-sm text-rose-700 dark:text-rose-400 font-medium leading-relaxed">
                              {friendlyError.coreIssue}
                            </p>
                            <div className="flex items-start gap-3 rounded-lg bg-amber-500/10 border border-amber-500/20 p-3 text-amber-700 dark:text-amber-400">
                              <Lightbulb className="size-5 shrink-0 mt-0.5" />
                              <p className="text-sm leading-relaxed">{friendlyError.hint}</p>
                            </div>
                          </>
                        ) : (
                          <>
                            <p className="mb-2 text-sm font-mono text-rose-500 whitespace-pre-wrap">
                              <span className="font-bold">Expected output:</span>
                              <br />
                              {currentQuestion.expectedOutput || "None"}
                            </p>
                            <p className="mb-2 text-sm font-mono text-rose-500 whitespace-pre-wrap">
                              <span className="font-bold">Your code produced:</span>
                              <br />
                              {evaluationOutput || "No output"}
                            </p>
                          </>
                        )}
                      </div>
                    );
                  })()
                : currentQuestion.explanation && (
                    <p className="text-sm opacity-90 leading-relaxed mt-2">
                      {renderInlineCode(currentQuestion.explanation)}
                    </p>
                  )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sticky, so it is reachable without scrolling even when the feedback runs below the screen. */}
      {isAnswered && (
        <div className="sticky bottom-4 z-10 mt-6 flex justify-end">
          <button
            ref={nextButtonRef}
            onClick={handleNext}
            className="inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2 text-sm font-medium text-background shadow-lg transition-transform hover:scale-105 active:scale-95"
          >
            {currentIndex < data.questions.length - 1 ? "Next Question" : "See Results"}
            <ArrowRight className="size-4" />
          </button>
        </div>
      )}
    </div>
  );
}

function FinalQuiz({
  data,
  onActiveChange,
}: {
  data: QuizData;
  onActiveChange?: (active: boolean) => void;
}) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [commandAnswers, setCommandAnswers] = useState<Record<number, string>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [passResult, setPassResult] = useState<ReturnType<typeof getQuizPassResult> | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluationOutputs, setEvaluationOutputs] = useState<Record<number, string>>({});
  const evaluationRef = React.useRef<AbortController | null>(null);
  useEffect(
    () => () => {
      evaluationRef.current?.abort();
      evaluationRef.current = null;
    },
    [data],
  );

  const [shuffledQuestions] = useState(() => {
    return data.questions.map((q) => {
      return { ...q, shuffledOptions: stableOptionShuffle(q) };
    });
  });

  useEffect(() => {
    onActiveChange?.(false);
    return () => onActiveChange?.(false);
  }, [onActiveChange]);

  // Final quizzes have no Start button, so the first answer is what tells Rivet a quiz has begun.
  const announcedStart = React.useRef(false);
  const announceStart = () => {
    if (announcedStart.current) return;
    announcedStart.current = true;
    window.dispatchEvent(new CustomEvent(QUIZ_STARTED_EVENT));
  };

  const handleSelectOption = (questionIndex: number, optionIndex: number) => {
    if (isSubmitted) return;
    announceStart();
    setSelectedAnswers((prev) => ({ ...prev, [questionIndex]: optionIndex }));
  };

  const handleCommandChange = (questionIndex: number, value: string) => {
    if (isSubmitted) return;
    if (value.trim()) announceStart();
    setCommandAnswers((prev) => ({ ...prev, [questionIndex]: value }));
  };

  const isCommandCorrect = (q: QuizQuestion, val: string) => {
    if (!q.commandAnswer) return false;
    const normalize = (str: string) => str.trim().replace(/\s+/g, " ");
    const answers = Array.isArray(q.commandAnswer) ? q.commandAnswer : [q.commandAnswer];
    return answers.some((ans: string) => normalize(val || "") === normalize(ans));
  };

  const handleSubmit = async () => {
    if (evaluationRef.current || isSubmitted) return;
    const controller = new AbortController();
    evaluationRef.current = controller;
    setIsEvaluating(true);
    let calculatedScore = 0;
    const codingOutcomes: boolean[] = [];
    const newOutputs: Record<number, string> = {};
    const review: QuizReviewItem[] = [];

    for (let idx = 0; idx < shuffledQuestions.length; idx++) {
      if (controller.signal.aborted) return;
      const q = shuffledQuestions[idx];
      if (q.interactiveCode) {
        try {
          const validationError = validateRequiredCodePatterns(q, commandAnswers[idx] || "");
          if (validationError) {
            codingOutcomes.push(false);
            newOutputs[idx] = validationError;
            review.push({
              question: q.question,
              userAnswer: commandAnswers[idx] || "",
              correctAnswer: `Expected output: ${q.expectedOutput ?? ""}`,
              correct: false,
              explanation: [q.explanation, validationError].filter(Boolean).join(" "),
            });
            continue;
          }
          const fullCode =
            (commandAnswers[idx] || q.initialCode || "") + "\n\n" + (q.testCode || "");
          const actualOutput = await runGradedPython(fullCode, q.packages, controller.signal);
          newOutputs[idx] = actualOutput;
          const ok = isExpectedOutput(q, actualOutput);
          codingOutcomes.push(ok);
          if (ok) calculatedScore++;
          review.push({
            question: q.question,
            userAnswer: commandAnswers[idx] || "",
            correctAnswer: `Expected output: ${q.expectedOutput ?? ""}`,
            correct: ok,
            explanation: [q.explanation, !ok && `Your output: ${actualOutput}`]
              .filter(Boolean)
              .join(" "),
          });
        } catch (e: unknown) {
          codingOutcomes.push(false);
          newOutputs[idx] = String(e);
          review.push({
            question: q.question,
            userAnswer: commandAnswers[idx] || "",
            correctAnswer: `Expected output: ${q.expectedOutput ?? ""}`,
            correct: false,
            explanation: [q.explanation, `Error: ${String(e)}`].filter(Boolean).join(" "),
          });
        }
      } else if (q.commandAnswer) {
        const ok = isCommandCorrect(q, commandAnswers[idx]);
        if (ok) calculatedScore++;
        review.push({
          question: q.question,
          userAnswer: commandAnswers[idx] || "",
          correctAnswer: [q.commandAnswer].flat().join(" or "),
          correct: ok,
          explanation: q.explanation,
        });
      } else {
        const selected = selectedAnswers[idx];
        const ok = selected !== undefined && Boolean(q.shuffledOptions[selected]?.isCorrect);
        if (ok) calculatedScore++;
        review.push({
          question: q.question,
          userAnswer:
            selected !== undefined ? (q.shuffledOptions[selected]?.text ?? "") : "(no answer)",
          correctAnswer: q.shuffledOptions.find((o) => o.isCorrect)?.text ?? "",
          correct: ok,
          explanation: q.explanation,
        });
      }
    }

    if (controller.signal.aborted || evaluationRef.current !== controller) return;
    evaluationRef.current = null;
    setEvaluationOutputs(newOutputs);
    setScore(calculatedScore);
    setIsEvaluating(false);
    setIsSubmitted(true);
    if (data.compact)
      setCurrentQuestion(
        Math.max(
          0,
          review.findIndex((item) => !item.correct),
        ),
      );
    window.scrollTo({ top: 0, behavior: "smooth" });
    emitQuizResults(review);

    const result = getQuizPassResult(data.questions.length, calculatedScore, codingOutcomes);
    setPassResult(result);
    if (result.passed) {
      window.dispatchEvent(
        new CustomEvent("quiz-passed", { detail: { score: result.percentage } }),
      );
    }
  };

  const answeredCount = shuffledQuestions.filter((q, i) => {
    if (q.interactiveCode || q.commandAnswer) {
      return Boolean(commandAnswers[i]?.trim());
    }
    return selectedAnswers[i] !== undefined;
  }).length;
  const allAnswered = answeredCount === shuffledQuestions.length;
  const compact = Boolean(data.compact);
  const displayedQuestions = shuffledQuestions
    .map((q, qIndex) => ({ q, qIndex }))
    .filter(({ qIndex }) => !compact || qIndex === currentQuestion);

  return (
    <div className="mt-8 w-full max-w-3xl mx-auto">
      {isSubmitted && (
        <div className="mb-16 rounded-xl border border-hairline bg-surface p-8 text-center">
          <div className="text-5xl font-bold tracking-tight text-mint mb-2">
            {score}{" "}
            <span className="text-3xl text-muted-foreground">/ {data.questions.length}</span>
          </div>
          <h2 className="text-xl font-medium text-foreground mt-4">
            {Math.round((score / data.questions.length) * 100)}% Final Score
          </h2>
          {passResult ? <PassStatus result={passResult} /> : null}
        </div>
      )}

      {compact && (
        <div className="mb-6 space-y-3 rounded-xl border border-hairline bg-surface p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-medium">
            <span>
              {isSubmitted
                ? "Review answers"
                : `Question ${currentQuestion + 1} of ${shuffledQuestions.length}`}
            </span>
            <span className="text-muted-foreground">
              {isSubmitted
                ? `${score} correct · ${shuffledQuestions.length - score} incorrect`
                : `${answeredCount}/${shuffledQuestions.length} answered`}
            </span>
          </div>
          <Progress
            value={(100 * (isSubmitted ? score : answeredCount)) / shuffledQuestions.length}
            aria-label={isSubmitted ? "Final score" : "Questions answered"}
          />
          <nav aria-label="Question navigation" className="flex flex-wrap gap-1.5">
            {shuffledQuestions.map((q, i) => {
              const answered =
                selectedAnswers[i] !== undefined || Boolean(commandAnswers[i]?.trim());
              const correct = q.shuffledOptions[selectedAnswers[i]]?.isCorrect;
              return (
                <Button
                  key={q.id}
                  type="button"
                  size="sm"
                  variant={currentQuestion === i ? "default" : "outline"}
                  aria-current={currentQuestion === i ? "step" : undefined}
                  aria-label={`Question ${i + 1}, ${isSubmitted ? (correct ? "correct" : "incorrect") : answered ? "answered" : "unanswered"}`}
                  onClick={() => setCurrentQuestion(i)}
                  className={cn(
                    "size-9 p-0 tabular-nums",
                    currentQuestion !== i &&
                      (isSubmitted
                        ? correct
                          ? "border-mint text-mint"
                          : "border-rose-500 text-rose-500"
                        : answered && "border-mint/50 bg-mint/10 text-mint"),
                  )}
                >
                  {i + 1}
                </Button>
              );
            })}
          </nav>
        </div>
      )}
      <div
        className={
          compact ? "space-y-5 [&_code]:whitespace-normal [&_code]:break-words" : "space-y-16"
        }
      >
        {displayedQuestions.map(({ q, qIndex }) => (
          <div
            key={qIndex}
            className={cn(
              "relative border-b border-hairline/70 last:border-b-0",
              compact ? "pb-4" : "pb-16",
            )}
          >
            <div className="flex items-start gap-4 md:gap-6">
              <span className="mt-1 shrink-0 font-mono text-sm font-medium text-muted-foreground md:text-base">
                {qIndex + 1}.
              </span>

              <div className="min-w-0 flex-1">
                {q.interactiveCode && (
                  <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-mint/25 bg-mint/5 px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-mint">
                    <Terminal className="size-3.5" />
                    Coding challenge
                  </div>
                )}
                <h3
                  className={cn(
                    "max-w-4xl font-medium leading-[1.55] tracking-tight text-foreground",
                    compact ? "mb-4 text-lg" : "mb-7 text-xl md:text-2xl",
                  )}
                >
                  {renderInlineCode(q.question)}
                </h3>

                {q.interactiveCode ? (
                  <InteractivePythonBlock
                    initialCode={q.initialCode || ""}
                    onChange={(code) => handleCommandChange(qIndex, code)}
                    className="my-0 border-hairline/60"
                  />
                ) : q.commandAnswer ? (
                  <div className="flex flex-col gap-4">
                    <div className="relative">
                      {(() => {
                        const ansStr = Array.isArray(q.commandAnswer)
                          ? q.commandAnswer[0]
                          : q.commandAnswer;
                        const isMultiline = ansStr && ansStr.includes("\n");

                        if (isMultiline) {
                          return (
                            <textarea
                              value={commandAnswers[qIndex] || ""}
                              onChange={(e) => handleCommandChange(qIndex, e.target.value)}
                              disabled={isSubmitted}
                              placeholder="Type your code here..."
                              rows={6}
                              className="w-full rounded-lg border border-hairline bg-transparent py-3 px-4 text-base font-mono text-foreground placeholder:text-muted-foreground focus:border-mint focus:outline-none focus:ring-1 focus:ring-mint disabled:opacity-50 resize-y"
                            />
                          );
                        }

                        return (
                          <>
                            <Terminal className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
                            <input
                              type="text"
                              value={commandAnswers[qIndex] || ""}
                              onChange={(e) => handleCommandChange(qIndex, e.target.value)}
                              disabled={isSubmitted}
                              placeholder="Type your command here..."
                              className="w-full rounded-lg border border-hairline bg-transparent py-3 pl-12 pr-6 text-base font-mono text-foreground placeholder:text-muted-foreground focus:border-mint focus:outline-none focus:ring-1 focus:ring-mint disabled:opacity-50"
                            />
                          </>
                        );
                      })()}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3 mt-4">
                    {q.shuffledOptions.map((opt, oIndex: number) => {
                      const isSelected = selectedAnswers[qIndex] === oIndex;
                      const isCorrect = opt.isCorrect;

                      let rowClass =
                        "border border-hairline bg-surface hover:border-mint/40 hover:bg-surface-2/50 text-foreground/90 shadow-sm";
                      let indicatorClass = "border-hairline bg-surface-2 text-muted-foreground";

                      if (isSelected) {
                        rowClass =
                          "border-mint bg-mint/5 text-foreground shadow-md ring-1 ring-mint/50";
                        indicatorClass = "border-primary bg-primary text-primary-foreground";
                      }

                      if (isSubmitted) {
                        if (isCorrect) {
                          rowClass = "border-mint bg-mint/10 text-foreground ring-1 ring-mint";
                          indicatorClass = "border-primary bg-primary text-primary-foreground";
                        } else if (isSelected) {
                          rowClass =
                            "border-rose-500 bg-rose-500/10 text-foreground ring-1 ring-rose-500";
                          indicatorClass = "border-rose-500 bg-rose-500 text-white";
                        } else {
                          rowClass = "border-hairline bg-surface/40 opacity-40";
                        }
                      }

                      return (
                        <button
                          key={oIndex}
                          onClick={() => handleSelectOption(qIndex, oIndex)}
                          disabled={isSubmitted}
                          aria-pressed={isSelected}
                          className={cn(
                            "group flex w-full items-start rounded-xl text-left transition-all duration-200",
                            compact ? "gap-3 px-3 py-3" : "gap-5 px-5 py-4",
                            rowClass,
                          )}
                        >
                          <div
                            className={cn(
                              "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-sm font-semibold transition-colors shadow-sm",
                              indicatorClass,
                            )}
                          >
                            {String.fromCharCode(65 + oIndex)}
                          </div>
                          <span className="mt-1 flex-1 text-base leading-relaxed">
                            {renderInlineCode(opt.text)}
                          </span>

                          {isSubmitted && isCorrect && (
                            <CheckCircle2 className="ml-auto size-6 shrink-0 text-mint" />
                          )}
                          {isSubmitted && isSelected && !isCorrect && (
                            <XCircle className="ml-auto size-6 shrink-0 text-rose-500" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}

                <AnimatePresence>
                  {isSubmitted && (
                    <motion.div
                      initial={{ opacity: 0, height: 0, marginTop: 0 }}
                      animate={{ opacity: 1, height: "auto", marginTop: 24 }}
                      exit={{ opacity: 0, height: 0, marginTop: 0 }}
                      className="overflow-hidden"
                    >
                      <div
                        className={cn(
                          "rounded-lg border p-5",
                          (
                            q.interactiveCode
                              ? evaluationOutputs[qIndex] === (q.expectedOutput || "").trim()
                              : q.commandAnswer
                                ? isCommandCorrect(q, commandAnswers[qIndex] || "")
                                : selectedAnswers[qIndex] !== undefined &&
                                  q.shuffledOptions[selectedAnswers[qIndex]].isCorrect
                          )
                            ? "border-mint/20 bg-mint/5"
                            : q.interactiveCode
                              ? "border-amber-500/20 bg-amber-500/5"
                              : "border-rose-500/20 bg-rose-500/5",
                        )}
                      >
                        <p
                          className={cn(
                            "text-base font-medium mb-2",
                            (
                              q.interactiveCode
                                ? evaluationOutputs[qIndex] === (q.expectedOutput || "").trim()
                                : q.commandAnswer
                                  ? isCommandCorrect(q, commandAnswers[qIndex] || "")
                                  : selectedAnswers[qIndex] !== undefined &&
                                    q.shuffledOptions[selectedAnswers[qIndex]].isCorrect
                            )
                              ? "text-mint"
                              : q.interactiveCode
                                ? "text-amber-500"
                                : "text-rose-500",
                          )}
                        >
                          {(
                            q.interactiveCode
                              ? evaluationOutputs[qIndex] === (q.expectedOutput || "").trim()
                              : q.commandAnswer
                                ? isCommandCorrect(q, commandAnswers[qIndex] || "")
                                : selectedAnswers[qIndex] !== undefined &&
                                  q.shuffledOptions[selectedAnswers[qIndex]].isCorrect
                          )
                            ? q.interactiveCode
                              ? "Code executed successfully!"
                              : q.commandAnswer
                                ? "Command successful!"
                                : "Correct!"
                            : q.interactiveCode
                              ? "Needs Revision"
                              : "Incorrect."}
                        </p>

                        {q.commandAnswer && !isCommandCorrect(q, commandAnswers[qIndex] || "") && (
                          <p className="mb-4 text-sm font-mono text-rose-500">
                            Expected:{" "}
                            {Array.isArray(q.commandAnswer) ? q.commandAnswer[0] : q.commandAnswer}
                          </p>
                        )}
                        {q.interactiveCode &&
                        evaluationOutputs[qIndex] !== undefined &&
                        evaluationOutputs[qIndex] !== (q.expectedOutput || "").trim()
                          ? (() => {
                              const friendlyError = parsePythonError(evaluationOutputs[qIndex]);
                              return (
                                <div className="mt-2 space-y-4">
                                  {friendlyError ? (
                                    <>
                                      <p className="text-sm text-rose-700 dark:text-rose-400 font-medium leading-relaxed">
                                        {friendlyError.coreIssue}
                                      </p>
                                      <div className="flex items-start gap-3 rounded-lg bg-amber-500/10 border border-amber-500/20 p-3 text-amber-700 dark:text-amber-400">
                                        <Lightbulb className="size-5 shrink-0 mt-0.5" />
                                        <p className="text-sm leading-relaxed">
                                          {friendlyError.hint}
                                        </p>
                                      </div>
                                    </>
                                  ) : (
                                    <>
                                      <p className="mb-2 text-sm font-mono text-rose-500 whitespace-pre-wrap">
                                        <span className="font-bold">Expected output:</span>
                                        <br />
                                        {q.expectedOutput || "None"}
                                      </p>
                                      <p className="mb-2 text-sm font-mono text-rose-500 whitespace-pre-wrap">
                                        <span className="font-bold">Your code produced:</span>
                                        <br />
                                        {evaluationOutputs[qIndex] || "No output"}
                                      </p>
                                    </>
                                  )}
                                </div>
                              );
                            })()
                          : q.explanation && (
                              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                                {renderInlineCode(q.explanation)}
                              </p>
                            )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        ))}
      </div>

      {compact && (
        <div className="mt-4 flex flex-wrap justify-between gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={currentQuestion === 0}
            onClick={() => setCurrentQuestion((i) => i - 1)}
          >
            Previous question
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={currentQuestion === shuffledQuestions.length - 1}
            onClick={() => setCurrentQuestion((i) => i + 1)}
          >
            Next question <ArrowRight />
          </Button>
        </div>
      )}

      {!isSubmitted && (
        <div
          className={cn(
            "flex flex-wrap items-center justify-center gap-3 pt-8",
            compact ? "mt-4" : "mt-16",
          )}
        >
          {isEvaluating && (
            <Button
              variant="outline"
              onClick={() => {
                evaluationRef.current?.abort();
                evaluationRef.current = null;
                setIsEvaluating(false);
              }}
            >
              Stop evaluation
            </Button>
          )}
          {compact && !allAnswered && (
            <p className="w-full text-center text-sm text-muted-foreground">
              Answer every question to submit.
            </p>
          )}
          <button
            onClick={handleSubmit}
            disabled={!allAnswered || isEvaluating}
            className="inline-flex items-center gap-3 rounded-full bg-primary px-10 py-4 text-lg font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:bg-primary/90 hover:scale-105 active:scale-95 disabled:pointer-events-none disabled:opacity-50"
          >
            {isEvaluating ? "Evaluating..." : "Submit Exam"}
            <ArrowRight className="size-5" />
          </button>
        </div>
      )}

      {isSubmitted && (
        <div className="mt-20 flex justify-center border-t border-hairline pt-10">
          <button
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 rounded-lg border border-hairline bg-surface px-6 py-3 text-sm font-medium transition-colors hover:bg-surface-2"
          >
            <RefreshCcw className="size-4" />
            Retake Exam
          </button>
        </div>
      )}
    </div>
  );
}

export function Quiz({
  data,
  onActiveChange,
}: {
  data: QuizData;
  onActiveChange?: (active: boolean) => void;
}) {
  if (data.isFinalQuiz) {
    return <FinalQuiz data={data} onActiveChange={onActiveChange} />;
  }
  return <NormalQuiz data={data} onActiveChange={onActiveChange} />;
}
