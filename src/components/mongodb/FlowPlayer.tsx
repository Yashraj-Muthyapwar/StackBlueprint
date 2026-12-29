import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";

import { highlight, TAGS } from "./highlight";

/*
 * A step-by-step player in the style of the Python OOP lessons: code on one side,
 * the database on the other, and values that fly between them.
 *
 * Code lines mark the tokens a value can fly to or from as ⟦id:text⟧.
 */

export type Kind = "mint" | "amber" | "violet" | "sky" | "rose" | "plain";
export type Item = { id: string; text: string; kind: Kind };
export type Panel = {
  id: string;
  title: string;
  /** Columns taken out of 6. */
  span?: 2 | 3 | 6;
  items: Item[];
  empty?: string;
  /** Lay items side by side instead of stacked. */
  row?: boolean;
};
/** `from` and `to` name a code marker, an item, a panel or a console line ("out0"). */
export type Fly = { from: string; to: string; text: string; kind: Kind; at?: number };
export type Step = {
  label: string;
  note: string;
  active?: number[];
  panels: Panel[];
  flights?: Fly[];
  out?: string[];
  /** A step can bring its own editor, for scenes that compare query languages. */
  editor?: { tag: string; title: string; language: string; code: string[] };
  /** How long autoplay stays on this step. */
  ms?: number;
};
export type Scene = {
  eyebrow: string;
  title: string;
  file?: string;
  /** Title of the right-hand panel. */
  board?: string;
  code?: string[];
  steps: Step[];
  /** Draws the step as a picture, in place of the code and panels. */
  render?: (at: number, state: StageState) => ReactNode;
};
/** `still`: show the end state. `live`: the player is on screen. */
export type StageState = { still: boolean; live: boolean; wide: boolean; pause?: () => void };

type Reg = (id: string) => (el: HTMLElement | null) => void;
type Point = { x: number; y: number };
type Flight = Fly & { delay: number; x0: number; y0: number; x1: number; y1: number };

const FLY = 0.85;
const CHIP_H = 20;
const noReg: Reg = () => () => {};

const delayOf = (f: Fly, i: number) => f.at ?? 0.2 + i * 0.14;

function landOf(step: Step, id: string) {
  const hits = (step.flights ?? [])
    .map((f, i) => (f.to === id ? delayOf(f, i) : -1))
    .filter((d) => d >= 0);
  return hits.length ? Math.max(...hits) + FLY - 0.08 : 0.15;
}

const stepMs = (step: Step) => {
  if (step.ms) return step.ms;
  const last = Math.max(0, ...(step.flights ?? []).map(delayOf));
  return Math.max(3200, (last + FLY) * 1000 + 2200);
};

const chipBase =
  "inline-flex h-5 items-center whitespace-nowrap rounded-md border px-1.5 font-mono text-[11px] leading-none";

const chipClass: Record<Kind, string> = {
  mint: "border-emerald-400/40 bg-emerald-400/15 text-emerald-300",
  amber: "border-amber-400/40 bg-amber-400/15 text-amber-300",
  violet: "border-violet-400/40 bg-violet-400/15 text-violet-300",
  sky: "border-sky-400/40 bg-sky-400/15 text-sky-300",
  rose: "border-rose-400/50 bg-rose-400/15 text-rose-300",
  plain: "border-white/25 bg-white/10 text-slate-100",
};

const controlBtn =
  "rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-surface hover:text-foreground";

const KEYWORDS = new Set(["db", "true", "false", "null"]);

function tokenize(text: string): ReactNode[] {
  const parts = text.match(/"[^"]*"|%\w+|\s+|[A-Za-z_]\w*|\d+|./g) ?? [];
  return parts.map((tok, i) => {
    let cls = "text-slate-200";
    if (tok.startsWith('"')) cls = "text-amber-200";
    else if (tok.startsWith("%")) cls = "text-fuchsia-300";
    else if (KEYWORDS.has(tok)) cls = "text-fuchsia-300";
    else if (/^\d/.test(tok)) cls = "text-orange-300";
    else if (/^[A-Za-z_]/.test(tok) && parts[i + 1] === "(") cls = "text-pink-300";
    else if (/^[^\w\s]$/.test(tok)) cls = "text-slate-400";
    return (
      <span key={i} className={cls}>
        {tok}
      </span>
    );
  });
}

function CodeLine({
  line,
  index,
  active,
  reg,
  language,
}: {
  line: string;
  index: number;
  active: boolean;
  reg: Reg;
  language?: string;
}) {
  // split() with capture groups yields [text, id, marked, text, id, marked, ...]
  const parts = line.split(/⟦(\w+):([^⟧]*)⟧/);
  const nodes: ReactNode[] = [];
  for (let i = 0; i < parts.length; i += 3) {
    nodes.push(<span key={i}>{tokenize(parts[i])}</span>);
    if (parts[i + 1]) {
      nodes.push(
        <span key={parts[i + 1]} ref={reg(parts[i + 1])}>
          {tokenize(parts[i + 2])}
        </span>,
      );
    }
  }
  return (
    <div
      className={`relative flex min-h-6 items-center rounded px-1.5 transition-colors duration-300 ${active ? "bg-emerald-400/10" : ""}`}
    >
      {active ? <span className="absolute inset-y-1 left-0 w-0.5 rounded bg-emerald-400" /> : null}
      <span className="mr-3 w-4 shrink-0 select-none text-right text-[10px] text-slate-600">
        {index + 1}
      </span>
      <span className="whitespace-pre">{language ? highlight(line, language) : nodes}</span>
    </div>
  );
}

function Window({
  title,
  dots,
  tag,
  children,
}: {
  title: string;
  dots?: boolean;
  tag?: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0 overflow-hidden rounded-xl border border-white/10 bg-slate-950 shadow-lg">
      <div className="flex items-center gap-3 border-b border-white/10 bg-slate-900 px-3 py-1.5">
        {dots ? (
          <span className="flex gap-1.5" aria-hidden="true">
            <span className="size-2 rounded-full bg-rose-400/70" />
            <span className="size-2 rounded-full bg-amber-400/70" />
            <span className="size-2 rounded-full bg-emerald-400/70" />
          </span>
        ) : null}
        {tag ? (
          // The window is always dark, so the tag takes its dark colours.
          <span className="dark">
            <span className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${TAGS[tag]}`}>
              {tag}
            </span>
          </span>
        ) : null}
        <span className="font-mono text-[10px] tracking-[0.16em] text-slate-300">{title}</span>
      </div>
      {children}
    </div>
  );
}

const SPAN = { 2: "col-span-2", 3: "col-span-3", 6: "col-span-6" } as const;

function Board({ step, prev, reg, still }: { step: Step; prev?: Step; reg: Reg; still: boolean }) {
  const before = new Map(prev?.panels.flatMap((p) => p.items).map((i) => [i.id, i.text]));
  return (
    <div className="grid grid-cols-6 items-stretch gap-2">
      {step.panels.map((panel) => (
        <div
          key={panel.id}
          ref={reg(panel.id)}
          className={`min-w-0 rounded-lg border border-white/10 bg-slate-900/60 p-2 ${SPAN[panel.span ?? 6]}`}
        >
          <p className="mb-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-slate-400">
            {panel.title}
          </p>
          <div
            className={`flex gap-1 ${panel.row ? "flex-row flex-wrap" : "flex-col items-start"}`}
          >
            {panel.items.length === 0 ? (
              <span className="flex h-5 items-center font-mono text-[10px] text-slate-600">
                {panel.empty ?? "empty"}
              </span>
            ) : (
              panel.items.map((item) => {
                const fresh = !still && before.get(item.id) !== item.text;
                return (
                  <motion.span
                    key={`${item.id}:${item.text}`}
                    ref={reg(item.id)}
                    initial={fresh ? { opacity: 0 } : false}
                    animate={{ opacity: 1 }}
                    transition={{ delay: fresh ? landOf(step, item.id) : 0, duration: 0.25 }}
                    className={`${chipBase} ${chipClass[item.kind]} max-w-full overflow-hidden`}
                  >
                    {item.text}
                  </motion.span>
                );
              })
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function Typed({ text, delay, instant }: { text: string; delay: number; instant: boolean }) {
  const [count, setCount] = useState(instant ? text.length : 0);
  useEffect(() => {
    if (instant) {
      setCount(text.length);
      return;
    }
    setCount(0);
    let timer: number | undefined;
    const start = window.setTimeout(() => {
      let i = 0;
      timer = window.setInterval(() => {
        i += 1;
        setCount(i);
        if (i >= text.length) window.clearInterval(timer);
      }, 25);
    }, delay * 1000);
    return () => {
      window.clearTimeout(start);
      window.clearInterval(timer);
    };
  }, [text, delay, instant]);
  return <>{text.slice(0, count)}</>;
}

function Stage({
  scene,
  at,
  reg,
  wide,
  still,
  live = false,
  pause,
}: {
  scene: Scene;
  at: number;
  reg: Reg;
  wide: boolean;
  still: boolean;
  live?: boolean;
  pause?: () => void;
}) {
  const step = scene.steps[at];
  const prev = scene.steps[at - 1];
  const hasOutput = scene.steps.some((s) => s.out?.length);
  const note = (
    <div className="min-h-[60px] rounded-xl border border-hairline bg-surface/60 px-3.5 py-2.5">
      <p className="text-[13px] leading-5 text-muted-foreground">
        <span className="mr-2 font-mono text-[10px] tracking-[0.16em] text-mint">
          Step {at + 1}
        </span>
        {step.note}
      </p>
    </div>
  );
  if (scene.render) {
    return (
      <div className="space-y-3">
        {note}
        {scene.render(at, { still, live, wide, pause })}
      </div>
    );
  }
  const board = (
    <Window title={scene.board ?? "mongodb"}>
      <div className="p-2">
        <Board step={step} prev={prev} reg={reg} still={still} />
      </div>
    </Window>
  );
  const code = step.editor?.code ?? scene.code;
  if (!code) {
    return (
      <div className="space-y-3">
        {note}
        {board}
      </div>
    );
  }
  const editor = (
    <Window
      title={step.editor?.title ?? scene.file ?? "mongosh"}
      tag={step.editor?.tag}
      dots={!step.editor}
    >
      <div className={`overflow-x-auto p-2 font-mono text-[11px] ${step.editor ? "dark" : ""}`}>
        <div className="min-w-max">
          {code.map((line, i) => (
            <CodeLine
              key={i}
              line={line}
              index={i}
              active={!!step.active?.includes(i)}
              reg={reg}
              language={step.editor?.language}
            />
          ))}
        </div>
      </div>
    </Window>
  );
  const output = hasOutput ? (
    <Window title="output">
      <div className="min-h-[84px] p-2.5 font-mono text-[12px] leading-5 text-slate-100">
        {(step.out ?? []).map((line, i) => (
          <div key={i} ref={reg(`out${i}`)} className="min-h-5 whitespace-pre">
            <Typed
              text={line}
              delay={landOf(step, `out${i}`)}
              instant={still || prev?.out?.[i] === line}
            />
          </div>
        ))}
      </div>
    </Window>
  ) : null;

  return wide ? (
    <div
      className="grid items-start gap-3"
      style={{ gridTemplateColumns: "minmax(0, 1.15fr) minmax(0, 1fr)" }}
    >
      <div className="min-w-0 space-y-3">
        {editor}
        {note}
        {output}
      </div>
      {board}
    </div>
  ) : (
    <div className="space-y-3">
      {note}
      {editor}
      {board}
      {output}
    </div>
  );
}

export function FlowPlayer({ scene, caption }: { scene: Scene; caption: string }) {
  const reduce = !!useReducedMotion();
  const [at, setAt] = useState(0);
  const [run, setRun] = useState(0);
  const [paused, setPaused] = useState(false);
  const [width, setWidth] = useState(0);
  const [flights, setFlights] = useState<Flight[]>([]);
  const rootRef = useRef<HTMLDivElement>(null);
  const anchors = useRef<Record<string, HTMLElement | null>>({});
  // Where each anchor was last seen, so a value can leave a spot that no longer exists.
  const seen = useRef<Record<string, Point>>({});
  const inView = useInView(rootRef, { amount: 0.35 });
  const playing = !paused && !reduce && inView;
  const last = scene.steps.length - 1;
  const step = scene.steps[at];
  const wide = width >= 620;

  const reg = useCallback<Reg>(
    (id) => (el) => {
      anchors.current[id] = el;
    },
    [],
  );

  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const read = () => setWidth(el.clientWidth);
    read();
    const observer = new ResizeObserver(read);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(
      () => {
        if (at < last) setAt(at + 1);
        else {
          setAt(0);
          setRun((r) => r + 1);
        }
      },
      at < last ? stepMs(step) : stepMs(step) + 2500,
    );
    return () => window.clearTimeout(timer);
  }, [playing, at, last, step]);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const origin = root.getBoundingClientRect();
    const now: Record<string, Point> = {};
    for (const [id, el] of Object.entries(anchors.current)) {
      if (!el) continue;
      const box = el.getBoundingClientRect();
      now[id] = {
        x: box.left - origin.left + Math.min(4, box.width / 2),
        y: box.top - origin.top + Math.min(box.height, 24) / 2 - CHIP_H / 2,
      };
    }
    const next: Flight[] = [];
    if (!reduce && inView) {
      (step.flights ?? []).forEach((f, i) => {
        const a = now[f.from] ?? seen.current[f.from];
        const b = now[f.to];
        if (a && b) next.push({ ...f, delay: delayOf(f, i), x0: a.x, y0: a.y, x1: b.x, y1: b.y });
      });
    }
    seen.current = { ...seen.current, ...now };
    setFlights(next);
  }, [at, run, wide, reduce, inView, step]);

  const go = (target: number) => {
    setPaused(true);
    setAt((target + scene.steps.length) % scene.steps.length);
  };

  // Every step is drawn invisibly in the same cell, so the height never changes.
  const ghosts = useMemo(
    () =>
      scene.steps.map((_, i) => (
        <div key={i} className="invisible [grid-area:1/1]" aria-hidden="true">
          <Stage scene={scene} at={i} reg={noReg} wide={wide} still />
        </div>
      )),
    [scene, wide],
  );

  return (
    <figure className="overflow-hidden rounded-xl border border-hairline bg-slate-50 shadow-sm dark:bg-surface">
      <div ref={rootRef} className="relative overflow-hidden px-3 py-4 sm:px-4">
        <div className="text-center">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-violet">
            {scene.eyebrow}
          </p>
          <h4 className="mt-1 text-lg font-light text-foreground">{scene.title}</h4>
        </div>
        <div className="mb-3 mt-2.5 flex flex-wrap items-center justify-center gap-1.5">
          {scene.steps.map((s, i) => (
            <button
              key={s.label}
              type="button"
              onClick={() => go(i)}
              aria-current={i === at ? "step" : undefined}
              className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] tracking-[0.1em] transition-colors ${
                i === at
                  ? "border-mint/50 bg-mint/15 text-mint"
                  : "border-hairline text-muted-foreground hover:text-foreground"
              }`}
            >
              {i + 1}. {s.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1">
          {ghosts}
          {/* Fades only, no movement, so the measured flight positions stay exact. */}
          <div key={run} className="min-w-0 [grid-area:1/1]">
            <Stage
              scene={scene}
              at={at}
              reg={reg}
              wide={wide}
              still={reduce}
              live={inView}
              pause={() => setPaused(true)}
            />
          </div>
        </div>

        <div className="pointer-events-none absolute inset-0 z-30" aria-hidden="true">
          <AnimatePresence>
            {flights.map((f) => (
              <motion.div
                key={`${run}-${at}-${f.from}-${f.to}-${f.delay}`}
                className="absolute left-0 top-0 rounded-md bg-slate-900 shadow-[0_0_18px_rgba(52,211,153,0.4)]"
                initial={{ x: f.x0, y: f.y0, opacity: 0 }}
                animate={{
                  x: [f.x0, f.x1],
                  y: [f.y0, Math.min(f.y0, f.y1) - 24, f.y1],
                  opacity: [0, 1, 1, 0],
                  scale: [0.9, 1.1, 1.1, 1],
                }}
                transition={{
                  duration: FLY,
                  delay: f.delay,
                  ease: "easeInOut",
                  opacity: { duration: FLY, delay: f.delay, times: [0, 0.1, 0.86, 1] },
                }}
              >
                <span className={`${chipBase} ${chipClass[f.kind]}`}>{f.text}</span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      <div className="relative flex items-center justify-between border-t border-hairline bg-surface-2/40 px-4 py-2">
        <div
          className="absolute left-0 top-0 h-0.5 bg-mint/70 transition-[width] duration-500"
          style={{ width: `${((at + 1) / scene.steps.length) * 100}%` }}
        />
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Replay from the start"
            className={controlBtn}
            onClick={() => {
              setAt(0);
              setRun((r) => r + 1);
              setPaused(false);
            }}
          >
            <RotateCcw className="size-3.5" />
          </button>
          <button
            type="button"
            aria-label="Previous step"
            className={controlBtn}
            onClick={() => go(at - 1)}
          >
            <ChevronLeft className="size-3.5" />
          </button>
          <button
            type="button"
            aria-label={playing ? "Pause" : "Play"}
            className={controlBtn}
            onClick={() => setPaused((p) => !p)}
          >
            {paused || reduce ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
          </button>
          <button
            type="button"
            aria-label="Next step"
            className={controlBtn}
            onClick={() => go(at + 1)}
          >
            <ChevronRight className="size-3.5" />
          </button>
        </div>
        <span className="font-mono text-xs text-muted-foreground">
          {at + 1} / {scene.steps.length}
        </span>
      </div>
      <figcaption className="border-t border-hairline px-4 py-2 text-center text-xs text-muted-foreground">
        {caption}
      </figcaption>
    </figure>
  );
}
