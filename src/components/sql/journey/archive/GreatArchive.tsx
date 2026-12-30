import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Box,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Map,
  Search,
  Circle,
  Compass,
  DoorClosed,
  DoorOpen,
  List,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Progress } from "@/components/ui/progress";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { LevelMedal, SURFACE } from "@/components/journey/ui";
import { FindRecord } from "./FindRecord";
import { nextLesson } from "@/components/journey/useJourney";
import { SqlTrackList } from "../SqlTrackList";
import { gateRule, useSqlJourney } from "../useSqlJourney";
import { chapters, commitExample, finalQuery } from "./chapters";
import { StepSql } from "./StepSql";
import { stepAt, stepsFor } from "./steps";
import type { State, mount } from "./world";
import "./archive.css";

const key = "stackblueprint-sql-view";
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The 3D code is separate, so the rest of the site never pays for it. */
let code: Promise<typeof import("./world")> | undefined;
function loadWorld() {
  code ??= import("./world").catch((error) => {
    code = undefined;
    throw error;
  });
  return code;
}
// Fetch it while the page is still starting, not after the saved progress is read.
if (typeof window !== "undefined") {
  let list = false;
  try {
    list = localStorage.getItem(key) === "list";
  } catch {
    /* Browsing privately */
  }
  if (!list) loadWorld().catch(() => {});
}

export function GreatArchive() {
  const [list, setList] = useState(false);
  const [unsupported, setUnsupported] = useState(false);
  useEffect(() => {
    try {
      setList(localStorage.getItem(key) === "list");
    } catch {
      /* Optional preference */
    }
  }, []);
  function switchView(v: string) {
    if (!v) return;
    setList(v === "list");
    try {
      localStorage.setItem(key, v);
    } catch {
      /* Private browsing */
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  const toggle = (
    <ToggleGroup
      type="single"
      value={list ? "list" : "archive"}
      onValueChange={switchView}
      aria-label="Roadmap view"
      className={SURFACE + " gap-0.5 rounded-xl p-1"}
    >
      <ToggleGroupItem
        size="sm"
        className="cursor-pointer gap-1.5"
        value="archive"
        disabled={unsupported}
      >
        <Box />
        3D
      </ToggleGroupItem>
      <ToggleGroupItem size="sm" className="cursor-pointer gap-1.5" value="list">
        <List />
        List
      </ToggleGroupItem>
    </ToggleGroup>
  );
  if (list)
    return (
      <div className="relative">
        <div className="absolute top-2 right-3 z-10 sm:top-5 sm:right-5">{toggle}</div>
        {unsupported && (
          <p role="status" className="px-4 pt-16 text-center text-sm">
            3D needs WebGL. Your lessons and progress are still available here.
          </p>
        )}
        <SqlTrackList />
      </div>
    );
  return (
    <Harbor
      toggle={toggle}
      unavailable={() => {
        setUnsupported(true);
        setList(true);
      }}
    />
  );
}

function Harbor({ toggle, unavailable }: { toggle: React.ReactNode; unavailable: () => void }) {
  const { levels, loaded, rollback, rollbacks, position, readyLessons, completedLessons, regions } =
    useSqlJourney();
  const [index, select] = useState(0);
  const [commit, seal] = useState(false);
  const [search, find] = useState(false);
  const [execution, report] = useState<"pending" | "verified" | "live">("pending");
  const summit = index === levels.length;
  const chapter = index === 11 && commit ? commitExample : chapters[index]!;
  const level = levels[Math.min(index, levels.length - 1)]!;
  const district = regions[level.region]!.place;
  const done = level.steps.length - level.stepsLeft;
  const passed = level.status === "completed";
  const failed = summit ? null : rollbacks[index];
  const next =
    (!summit && !passed && nextLesson(level)) ||
    (levels[position] && nextLesson(levels[position]!)) ||
    levels[0]!.steps[0]!;
  const [panel, setPanel] = useState(false);
  const reviewShown = useRef(false);
  useEffect(() => {
    if (loaded && failed && position === index && !reviewShown.current) {
      reviewShown.current = true;
      setPanel(true);
    }
  }, [loaded, failed, position, index]);
  const [demo, play] = useState(0);
  const steps = stepsFor(index, commit);
  const [now, setNow] = useState({ step: 0, playing: false, done: false });
  const pauseButton = useRef<HTMLButtonElement>(null);
  const playButton = useRef<HTMLButtonElement>(null);
  const [dark, setDark] = useState(false);
  const [shown, setShown] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const control = useRef<ReturnType<typeof mount> | null>(null);
  const state = useRef<State>({
    progress: 0,
    gates: [],
    home: 0,
    commit: false,
    arrival: -1,
    failed: false,
    scroll: 0,
    demo: 0,
    time: 0,
    until: 1,
    playing: false,
    delivered: false,
  });
  const initial = useRef(false);
  const settled = useRef(0);
  const jump = useCallback(
    (i: number) => {
      const root = stage.current!,
        y = root.getBoundingClientRect().top + window.scrollY - 48;
      const stride = (root.offsetHeight - canvas.current!.clientHeight) / levels.length;
      window.scrollTo({ top: y + stride * i, behavior: "instant" });
      if (i !== state.current.home) state.current.arrival = -1;
      settled.current = i;
      state.current.scroll = i;
      select(i);
      play(0);
      control.current?.wake();
    },
    [levels.length],
  );

  const openButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const theme = () => setDark(document.documentElement.classList.contains("dark"));
    theme();
    const observer = new MutationObserver(theme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!loaded) return;
    if (!initial.current) {
      state.current.home = position;
      initial.current = true;
      try {
        const saved = sessionStorage.getItem("sql-archive-stop");
        if (saved !== null && Number(saved) === position - 1 && position > 0)
          state.current.arrival = position - 1;
        sessionStorage.setItem("sql-archive-stop", String(position));
      } catch {
        /* Browsing privately */
      }
      jump(position);
    }
    Object.assign(state.current, {
      progress: levels[position]?.steps.length
        ? 1 - levels[position]!.stepsLeft / levels[position]!.steps.length
        : 0,
      home: position,
      gates: levels.map((l) => l.status === "completed" || l.waiting),
      failed: !!rollback,
      demo,
      commit,
      delivered: execution !== "pending",
    });
    control.current?.wake();
  }, [loaded, levels, position, rollback, demo, commit, execution, jump]);
  useEffect(() => {
    if (!loaded) return;
    const root = stage.current!;
    function keyboard(event: KeyboardEvent) {
      if (
        panel ||
        demo ||
        event.ctrlKey ||
        event.altKey ||
        event.metaKey ||
        event.shiftKey ||
        event.target instanceof HTMLSelectElement ||
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement
      )
        return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        jump(Math.min(levels.length, Math.max(0, index + (event.key === "ArrowLeft" ? -1 : 1))));
      }
    }
    window.addEventListener("keydown", keyboard);
    function scroll() {
      const { top, height } = root.getBoundingClientRect();
      const amount = Math.min(
        levels.length,
        Math.max(0, (levels.length * (48 - top)) / (height - canvas.current!.clientHeight)),
      );
      if (Math.abs(amount - state.current.scroll) > 0.002) {
        if (demo) play(0);
        state.current.arrival = -1;
        state.current.scroll = amount;
        select(Math.round(amount));
        control.current?.wake();
      }
    }
    // Settle on a facade when a touch gesture or wheel scroll ends.
    function settle() {
      const at = state.current.scroll;
      const nearest = Math.round(at);
      if (demo) return;
      const distance = at - settled.current;
      // A single wheel notch should be enough to leave a stop.
      if (nearest === settled.current && Math.abs(distance) > 0.08)
        jump(nearest + Math.sign(distance));
      else if (Math.abs(at - nearest) > 0.002) jump(nearest);
      else settled.current = nearest;
    }
    window.addEventListener("scrollend", settle);
    let width = window.innerWidth;
    const resize = () => {
      if (!demo && window.innerWidth !== width) jump(index);
      width = window.innerWidth;
    };
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("keydown", keyboard);
      window.removeEventListener("scrollend", settle);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", resize);
    };
  }, [loaded, demo, index, jump, levels.length, panel]);
  useEffect(() => {
    if (!demo || !summit) return;
    let stopped = false;
    import("../../sandbox/pg-sandbox")
      .then(async ({ pgSandbox }) => {
        if (stopped) return;
        const { rows, error } = await pgSandbox.run(finalQuery);
        if (!stopped)
          report(
            !error &&
              JSON.stringify(rows.map((r) => [String(r.name), String(r.total)])) ===
                JSON.stringify(chapter.rows)
              ? "live"
              : "verified",
          );
      })
      .catch(() => {
        if (!stopped) report("verified");
      });
    return () => {
      stopped = true;
    };
  }, [summit, demo, chapter]);
  useEffect(() => {
    if (!loaded) return;
    let disposed = false;
    const fail = () => {
      if (!disposed) unavailable();
    };
    loadWorld()
      .then(({ mount }) => {
        if (!disposed)
          control.current = mount(
            canvas.current!,
            state.current,
            dark,
            () => {
              play(0);
              setPanel(true);
            },
            fail,
            (time, playing) => moved.current(time, playing),
            window.matchMedia("(max-width: 767px), (pointer: coarse)").matches ||
              (navigator.hardwareConcurrency ?? 8) <= 4,
            () => setShown(true),
          );
      })
      .catch(fail);
    return () => {
      disposed = true;
      setShown(false);
      control.current?.dispose();
      control.current = null;
    };
  }, [loaded, dark, unavailable]);
  const moved = useRef((_time: number, _playing: boolean) => {});
  moved.current = (time, playing) => {
    const step = stepAt(steps, time);
    const done = time >= 1;
    if (step !== now.step || playing !== now.playing || done !== now.done)
      setNow({ step, playing, done });
  };
  const playFrom = useCallback((step: number, time: number, until: number) => {
    Object.assign(state.current, { time, until, playing: true });
    setNow({ step, playing: true, done: false });
    control.current?.wake();
  }, []);
  /** Play one step and stop at its end. */
  const showStep = useCallback(
    (step: number) => {
      if (steps[step]) playFrom(step, steps[step][0], steps[step + 1]?.[0] ?? 1);
    },
    [steps, playFrom],
  );
  function togglePlay() {
    if (now.done) run();
    else if (now.playing) {
      state.current.playing = false;
      setNow({ ...now, playing: false });
    } else if (calm()) showStep(now.step + 1);
    else {
      Object.assign(state.current, { until: 1, playing: true });
      setNow({ ...now, playing: true });
      control.current?.wake();
    }
  }
  const restorePlayFocus = useRef(false);
  function run() {
    if (summit) report("pending");
    state.current.arrival = -1;
    if (!demo) jump(index);
    restorePlayFocus.current = true;
    setPanel(false);
    // With reduced motion each step appears at once, so wait for the reader after the first.
    playFrom(0, 0, calm() ? steps[1]![0] : 1);
    play((n) => n + 1);
  }
  useEffect(() => {
    if (!demo) {
      if (restorePlayFocus.current && !panel) playButton.current?.focus({ preventScroll: true });
      restorePlayFocus.current = false;
      return;
    }
    pauseButton.current?.focus({ preventScroll: true });
    function close(e: KeyboardEvent) {
      if (e.key === "Escape") play(0);
    }
    window.addEventListener("keydown", close);
    return () => {
      window.removeEventListener("keydown", close);
    };
  }, [demo, panel]);
  useEffect(() => {
    if (!demo || panel) return;
    function arrows(e: KeyboardEvent) {
      if (e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return;
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      showStep(now.step + (e.key === "ArrowLeft" ? -1 : 1));
    }
    window.addEventListener("keydown", arrows);
    return () => window.removeEventListener("keydown", arrows);
  }, [demo, panel, now.step, showStep]);
  const action = (
    <Button
      asChild
      className="h-auto min-h-11 max-w-full rounded-xl px-5 py-3 text-center whitespace-normal shadow-md"
    >
      <Link to={next.path}>
        {position === levels.length ? "Review" : completedLessons ? "Continue" : "Start"} ·{" "}
        {next.title}
        <ArrowRight />
      </Link>
    </Button>
  );
  const [, words, ...active] = steps[now.step] ?? steps[0]!;
  const Gate = passed ? DoorOpen : DoorClosed;
  const gateCard = !level.quiz ? (
    <p className="my-4 rounded-xl bg-muted p-4 text-sm">
      {passed ? "All published lessons are complete. The gate is open." : gateRule(level)}
    </p>
  ) : (
    <section className="mt-5 space-y-3 rounded-xl border bg-muted/40 p-4 text-sm">
      <h3 className="flex items-center gap-2 font-semibold">
        <Gate size={18} />
        Commit Gate
      </h3>
      {failed ? (
        <>
          <p>
            Score {failed.score}%. {failed.need} Your lesson progress is safe.
          </p>
          {failed.review.map((l) => (
            <Link key={l.slug} className="block text-primary underline" to={l.path}>
              Review {l.title}
            </Link>
          ))}
        </>
      ) : (
        <p>{passed ? "You passed. The gate is open." : gateRule(level)}</p>
      )}
      {passed && (level.refreshDue || (level.quiz.lastScore ?? 100) < 90) && (
        <p>A short refresher can help you remember this material.</p>
      )}
      <Button asChild variant="outline">
        <Link to={level.quiz.path}>
          {failed ? "Try again" : passed ? "Retake final quiz" : "Take final quiz"}
        </Link>
      </Button>
    </section>
  );
  return (
    <div ref={stage} className="archive-road">
      <div className="archive-stage">
        <canvas
          ref={canvas}
          data-shown={shown}
          aria-label={"An archive cart at " + chapter.name + " in " + district}
        />
        <div className="archive-light" />
        {!shown && (
          <p role="status" className="archive-loading">
            Opening the archive
          </p>
        )}
        <div className="absolute top-3 right-3 z-10 sm:top-5 sm:right-5">{toggle}</div>
        {!demo && (
          <header className="archive-intro">
            <span className="archive-kicker">
              <Compass size={20} /> {index ? district : "SQL Mastery"}
            </span>
            <h1>{index ? chapter.name : "The Great Archive"}</h1>
            <p>
              {index
                ? chapter.sentence
                : "Which orders belong to Ada? Follow the record cards from the harbor to the summit."}
            </p>
            {summit && position === 16 ? (
              <Button onClick={run}>
                Run the final query <Play />
              </Button>
            ) : (
              action
            )}
            <div className="archive-count">
              {level.waiting ? (
                "Lessons coming soon"
              ) : !index || summit ? (
                <>
                  16 levels <span>·</span> {completedLessons} of {readyLessons} lessons complete
                </>
              ) : (
                <>
                  {level.title} <span>·</span> {done}/{level.steps.length}
                </>
              )}
              <div className="mt-3 flex items-center gap-4">
                <button
                  className="inline-flex cursor-pointer items-center gap-1 hover:underline"
                  onClick={() => {
                    find(true);
                    setPanel(true);
                  }}
                >
                  <Search size={15} /> Find one record
                </button>
                {index === position && <span className="archive-scroll">Scroll to explore ↓</span>}
                {index !== position && (
                  <button className="cursor-pointer underline" onClick={() => jump(position)}>
                    My cart
                  </button>
                )}
              </div>
            </div>
          </header>
        )}
        {!demo && (
          <div className={"archive-dock " + SURFACE}>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Previous landmark"
              disabled={!index}
              onClick={() => jump(index - 1)}
            >
              <ChevronLeft />
            </Button>
            <button
              ref={openButton}
              onClick={() => setPanel(true)}
              className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-2 text-left hover:bg-muted"
            >
              {summit ? <Compass /> : <LevelMedal level={level} className="size-9 text-sm" />}
              <span>
                <span className="block text-[11px] font-medium text-muted-foreground">
                  {district}
                </span>
                <strong className="text-sm">{chapter.name}</strong>
              </span>
              <ChevronRight size={16} />
            </button>
            <Button
              ref={playButton}
              variant="ghost"
              className="min-h-11 text-primary"
              onClick={run}
              aria-label="See how it works"
            >
              <Play />
              <span>See how it works</span>
            </Button>
            <label className="relative grid size-10 shrink-0 place-items-center rounded-lg hover:bg-muted focus-within:ring-2">
              <Map size={18} />
              <select
                aria-label="Choose a landmark"
                className="absolute inset-0 w-full cursor-pointer opacity-0"
                value={index}
                onChange={(e) => jump(Number(e.target.value))}
              >
                {chapters.map((c, i) => (
                  <option key={c.name} value={i}>
                    {i < 16 ? i + 1 + " · " + levels[i]!.title : c.name}
                  </option>
                ))}
              </select>
            </label>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Next landmark"
              disabled={summit}
              onClick={() => jump(index + 1)}
            >
              <ChevronRight />
            </Button>
          </div>
        )}
        {!!demo && (
          <section
            className={"archive-demo " + SURFACE}
            aria-label={chapter.name + " demonstration"}
          >
            <div className="flex items-center gap-2">
              <strong className="mr-auto">{chapter.name}</strong>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Close animation"
                onClick={() => play(0)}
              >
                <X />
              </Button>
            </div>
            <div className="archive-steps">
              <Button
                variant="outline"
                size="icon"
                aria-label="Previous step"
                aria-disabled={!now.step}
                onClick={() => showStep(now.step - 1)}
              >
                <SkipBack />
              </Button>
              <Button
                ref={pauseButton}
                size="icon"
                aria-label={
                  now.done ? "Replay animation" : now.playing ? "Pause animation" : "Play animation"
                }
                onClick={togglePlay}
              >
                {now.done ? <RotateCcw /> : now.playing ? <Pause /> : <Play />}
              </Button>
              <Button
                variant="outline"
                size="icon"
                aria-label="Next step"
                aria-disabled={now.step === steps.length - 1}
                onClick={() => showStep(now.step + 1)}
              >
                <SkipForward />
              </Button>
              <span className="ml-1 text-xs font-medium text-muted-foreground">
                Step {now.step + 1} of {steps.length}
              </span>
            </div>
            <p aria-live="polite" className="archive-words">
              {words}
            </p>
            {index === 11 && (
              <Button
                size="sm"
                variant="outline"
                className="mt-2"
                onClick={() => {
                  seal(!commit);
                  run();
                }}
              >
                Show {commit ? "ROLLBACK" : "COMMIT"}
              </Button>
            )}
            {index === 13 && <p className="mt-1 font-semibold">Row number · Rank · Dense rank</p>}
            {summit && (
              <p>
                {execution === "live"
                  ? "Query checked in PostgreSQL"
                  : execution === "pending"
                    ? "Running the query…"
                    : "Sandbox unavailable. Showing verified rows."}
              </p>
            )}
            <StepSql sql={chapter.sql} active={active} />
            {now.done && (!summit || execution !== "pending") && (
              <div
                aria-live="polite"
                className="mt-2 flex flex-wrap gap-x-4 font-semibold text-primary"
              >
                {chapter.rows.map((row, i) => (
                  <span key={i}>{row.join(" · ")}</span>
                ))}
              </div>
            )}
          </section>
        )}
        <Sheet
          open={panel}
          onOpenChange={(open) => {
            setPanel(open);
            if (!open) find(false);
          }}
        >
          <SheetContent
            className="w-full overflow-auto sm:max-w-md"
            onCloseAutoFocus={(e) => {
              e.preventDefault();
              (pauseButton.current ?? openButton.current)?.focus({ preventScroll: true });
            }}
          >
            <SheetHeader className="text-left">
              <span className="text-sm font-semibold text-primary">
                {summit ? "Summit" : index + 1 + " / 16"} · {district}
              </span>
              <SheetTitle className="text-2xl">
                {search ? "The card catalog" : summit ? chapter.name : level.title}
              </SheetTitle>
              <SheetDescription>
                {search
                  ? "A shelf holds a page of rows. An index can tell you which pages to read."
                  : !index
                    ? "A building stores a table. Each shelf holds a page. Each card is a row, and its fields are columns. Ada’s key connects her to two orders."
                    : chapter.sentence}
              </SheetDescription>
            </SheetHeader>
            {search ? (
              <FindRecord />
            ) : summit ? (
              <div className="space-y-4 py-5">
                <p>
                  The master archivist is the query planner. It chooses how to fill your request
                  slip. The delivery desk receives the result.
                </p>
                <Button onClick={run}>
                  Run the final query <Play />
                </Button>
                <Progress value={(100 * completedLessons) / readyLessons} />
                {completedLessons} of {readyLessons} lessons complete
              </div>
            ) : (
              <>
                {failed && gateCard}
                <div className="my-5 space-y-3">
                  <div className="flex justify-between text-sm font-medium">
                    <span>
                      {done} of {level.steps.length} lessons
                    </span>
                    <span>
                      {level.waiting ? "Coming soon" : passed ? "Gate open" : "Commit Gate closed"}
                    </span>
                  </div>
                  <Progress
                    aria-label="Lesson progress"
                    value={(100 * done) / Math.max(1, level.steps.length)}
                  />
                  {failed ? null : passed ? (
                    <Button asChild>
                      <Link to={level.href}>Review {level.title}</Link>
                    </Button>
                  ) : (
                    action
                  )}
                  <Button className="flex" variant="outline" onClick={run}>
                    <Play />
                    See how it works
                  </Button>
                </div>
                <h3 className="font-bold">What you’ll learn</h3>
                <ul className="my-3 list-disc space-y-2 pl-5 text-sm text-muted-foreground">
                  {level.objectives.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <Link
                  to={level.href}
                  className="mt-6 flex items-center gap-1 font-bold hover:underline"
                >
                  Lessons <ChevronRight size={16} />
                </Link>
                {level.steps.map((l) => (
                  <Link
                    key={l.slug}
                    to={l.path}
                    className="flex min-h-11 items-center gap-3 border-b py-2 text-sm hover:text-primary"
                  >
                    {l.completed ? (
                      <CheckCircle2
                        className="size-4 shrink-0 text-primary"
                        aria-label="Completed"
                      />
                    ) : (
                      <Circle
                        className="size-4 shrink-0 text-muted-foreground"
                        aria-label="Incomplete"
                      />
                    )}
                    {l.title}
                  </Link>
                ))}
                {!failed && gateCard}
              </>
            )}
          </SheetContent>
        </Sheet>
      </div>
    </div>
  );
}
