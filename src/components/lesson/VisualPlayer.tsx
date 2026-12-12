import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";
import { ClientOnly } from "@/components/lesson/ClientOnly";

export type VisualStep = { label: string; note: string };
export type VisualControls = {
  step: number;
  playing: boolean;
  selectStep: (step: number) => void;
  togglePlay: () => void;
  restart: () => void;
};

const BTN =
  "rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-surface hover:text-foreground";

function Player({
  steps,
  renderStep,
  renderControls,
  compact = false,
}: {
  steps: readonly VisualStep[];
  renderStep: (step: number) => ReactNode;
  renderControls?: (controls: VisualControls) => ReactNode;
  compact?: boolean;
}) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  const count = steps.length;

  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => setStep((s) => (s + 1) % count), 3200);
    return () => window.clearTimeout(id);
  }, [playing, step, count]);

  useEffect(() => {
    const stop = () => setPlaying(false);
    window.addEventListener("quiz-started", stop);
    return () => window.removeEventListener("quiz-started", stop);
  }, []);

  const go = useCallback(
    (delta: number) => {
      setPlaying(false);
      setStep((s) => (s + delta + count) % count);
    },
    [count],
  );

  const measureRefs = useRef(new Map<number, HTMLDivElement>());
  const [reserved, setReserved] = useState(0);

  const measure = useCallback(() => {
    const tallest = Math.ceil(
      Math.max(
        0,
        ...Array.from(measureRefs.current.values()).map((el) => el.getBoundingClientRect().height),
      ),
    );
    // Only ever grow, so the canvas never shrinks and nothing below it moves.
    if (tallest > 0) setReserved((current) => (compact ? tallest : Math.max(current, tallest)));
  }, [compact]);

  useLayoutEffect(() => {
    const observer = new ResizeObserver(measure);
    measureRefs.current.forEach((el) => observer.observe(el));
    measure();
    return () => observer.disconnect();
  }, [measure, count]);

  const content = (index: number) => (
    <>
      <div className={`${compact ? "mb-2" : "mb-4"} flex flex-wrap items-center gap-2`}>
        <span className="rounded-full border border-mint/40 bg-mint/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-mint">
          {steps[index].label}
        </span>
      </div>
      {renderStep(index)}
      <p
        className={
          compact
            ? "mt-2 text-xs leading-relaxed text-foreground/85"
            : "lesson-supporting mt-4 text-foreground/85"
        }
      >
        {steps[index].note}
      </p>
    </>
  );

  return (
    <div className="flex flex-col">
      <div className="relative">
        <div
          className={compact ? "p-3 sm:p-4" : "px-5 py-6 lg:px-7 lg:py-8"}
          style={reserved ? { minHeight: reserved } : undefined}
        >
          {content(step)}
        </div>
        {/* Every step is drawn off-screen once, so the canvas reserves the tallest one. */}
        <div aria-hidden="true" className="pointer-events-none invisible absolute inset-x-0 top-0">
          {steps.map((_, i) => (
            <div
              key={i}
              ref={(el) => {
                if (el) measureRefs.current.set(i, el);
                else measureRefs.current.delete(i);
              }}
              className={compact ? "p-3 sm:p-4" : "px-5 py-6 lg:px-7 lg:py-8"}
            >
              {content(i)}
            </div>
          ))}
        </div>
      </div>
      {renderControls ? (
        renderControls({
          step,
          playing,
          selectStep: (next) => {
            setPlaying(false);
            setStep(next);
          },
          togglePlay: () => setPlaying((p) => !p),
          restart: () => {
            setPlaying(false);
            setStep(0);
          },
        })
      ) : (
        <div className="flex items-center justify-between border-t border-hairline bg-surface-2/40 px-4 py-2.5">
          <div className="flex items-center gap-1">
            <button
              type="button"
              className={BTN}
              aria-label="Restart"
              onClick={() => {
                setPlaying(false);
                setStep(0);
              }}
            >
              <RotateCcw className="size-3.5" />
            </button>
            <button type="button" className={BTN} aria-label="Previous step" onClick={() => go(-1)}>
              <ChevronLeft className="size-3.5" />
            </button>
            <button
              type="button"
              className={BTN}
              aria-label={playing ? "Pause" : "Play"}
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
            </button>
            <button type="button" className={BTN} aria-label="Next step" onClick={() => go(1)}>
              <ChevronRight className="size-3.5" />
            </button>
          </div>
          <div className="flex items-center gap-1.5">
            {steps.map((_, i) => (
              <span
                key={i}
                className={`h-1 rounded-full transition-all ${i === step ? "w-6 bg-mint" : i < step ? "w-2 bg-mint" : "w-2 bg-hairline"}`}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Shared frame for the small intuition animations in every track's lessons: caption bar,
 * step chip, a body drawn by `renderStep`, the step note, and the same
 * play / back / next / restart control bar as the SQL animations.
 */
export function VisualPlayer({
  caption,
  steps,
  renderStep,
  placeholderHeight = 430,
  renderControls,
  compact = false,
}: {
  caption?: string;
  steps: readonly VisualStep[];
  renderStep: (step: number) => ReactNode;
  placeholderHeight?: number;
  renderControls?: (controls: VisualControls) => ReactNode;
  compact?: boolean;
}) {
  return (
    <figure className="relative overflow-hidden rounded-xl border border-hairline bg-slate-50 dark:bg-surface shadow-sm">
      {caption ? (
        <figcaption className="relative z-10 border-b border-hairline bg-surface/50 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground backdrop-blur">
          {caption}
        </figcaption>
      ) : null}
      <ClientOnly
        fallback={
          <div style={{ height: placeholderHeight }} className="animate-pulse bg-surface-2/40" />
        }
      >
        <Player
          steps={steps}
          renderStep={renderStep}
          renderControls={renderControls}
          compact={compact}
        />
      </ClientOnly>
    </figure>
  );
}
