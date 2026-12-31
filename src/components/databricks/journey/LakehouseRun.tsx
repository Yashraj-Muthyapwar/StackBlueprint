import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Box,
  ChevronsDown,
  Layers,
  List,
  RefreshCcw,
  RotateCcw,
  X,
} from "lucide-react";
import { TrackIndexLayout } from "@/components/learning-paths/TrackIndexLayout";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";
import type { RoadmapCategory } from "@/lessons/roadmap";
import { LevelMedal, SURFACE, levelState } from "@/components/journey/ui";
import { nextLesson } from "@/components/journey/useJourney";
import { GateNote, hasGateNote } from "./GateNote";
import { MachinePanel } from "./MachinePanel";
import { RunDock } from "./RunDock";
import { ZoneBadge } from "./ZoneBadge";
import { DATABRICKS_JOURNEY, demoPhase, machineFor } from "./theme";
import { continueLabel, useDatabricksJourney } from "./useDatabricksJourney";
import { PACE, settleNear } from "@/components/journey/world/scroll";
import type { RunWorld } from "./world/World";

const VIEW_KEY = "stackblueprint-databricks-view";
const SEEN_KEY = `stackblueprint-journey-${DATABRICKS_JOURNEY.id}`;
const HEADER = 48;
const CORE = DATABRICKS_JOURNEY.destination;

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function store(key: string, value?: string) {
  try {
    if (value === undefined) return localStorage.getItem(key);
    localStorage.setItem(key, value);
  } catch {
    // Private browsing can block storage. The journey still works without it.
  }
  return null;
}

export function LakehouseRun({ category }: { category: RoadmapCategory }) {
  const [view, setView] = useState<"run" | "list">("run");
  const [unsupported, setUnsupported] = useState(false);
  useIsomorphicLayoutEffect(() => {
    if (store(VIEW_KEY) === "list") setView("list");
  }, []);
  const fail = useCallback(() => {
    setUnsupported(true);
    setView("list");
  }, []);

  const toggle = (
    <ToggleGroup
      type="single"
      value={view}
      onValueChange={(next) => {
        if (next !== "run" && next !== "list") return;
        setView(next);
        store(VIEW_KEY, next);
        window.scrollTo({ top: 0, behavior: "instant" });
      }}
      aria-label="Roadmap view"
      className={cn(SURFACE, "pointer-events-auto gap-0.5 rounded-xl p-1")}
    >
      <ToggleGroupItem
        value="run"
        size="sm"
        className="cursor-pointer gap-1.5"
        disabled={unsupported}
      >
        <Box /> 3D
      </ToggleGroupItem>
      <ToggleGroupItem value="list" size="sm" className="cursor-pointer gap-1.5">
        <List /> List
      </ToggleGroupItem>
    </ToggleGroup>
  );

  if (view === "list") {
    return (
      <div className="relative">
        <div className="absolute right-3 top-3 z-10 flex flex-col items-end gap-2 sm:right-5 sm:top-5">
          {toggle}
          {unsupported && (
            <p role="status" className="text-xs text-muted-foreground">
              The 3D view is not available in this browser.
            </p>
          )}
        </div>
        <TrackIndexLayout
          title={category.title}
          blurb={category.blurb}
          icon={Layers}
          iconColor={category.iconColor}
          sections={category.sections}
          basePath="/databricks"
        />
      </div>
    );
  }
  return <Refinery category={category} toggle={toggle} onUnsupported={fail} />;
}

function Refinery({
  category,
  toggle,
  onUnsupported,
}: {
  category: RoadmapCategory;
  toggle: ReactNode;
  onUnsupported: () => void;
}) {
  const journey = useDatabricksJourney();
  const { levels, regions, position, place, lessonsLeft, quarantine, loaded } = journey;
  const count = levels.length;
  /** Scroll position that shows the learner's data. */
  const home = place + 1;
  const held = !!quarantine;

  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const markers = useRef<(HTMLButtonElement | null)[]>([]);
  const steps = useRef<(HTMLSpanElement | null)[]>([]);
  const intro = useRef<HTMLDivElement>(null);
  const wash = useRef<HTMLDivElement>(null);
  const world = useRef<RunWorld | null>(null);
  const bar = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const following = useRef(false);

  const [ready, setReady] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [phase, setPhase] = useState("");
  const [demo, setDemo] = useState<{ level: number; run: number } | null>(null);
  const [view, setView] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [wide, setWide] = useState(true);

  const latest = useRef({ levels, selected });
  latest.current = { levels, selected };

  const travel = useCallback((to: number, behavior: ScrollBehavior = "instant") => {
    const el = track.current;
    const height = stage.current?.clientHeight;
    if (!el || !height) return;
    const top = el.getBoundingClientRect().top + window.scrollY - HEADER;
    window.scrollTo({ top: Math.round(top + to * height * PACE), behavior });
  }, []);
  const open = useCallback(
    (index: number) => {
      following.current = false;
      setDemo(null);
      setSelected(index);
      travel(index + 1);
    },
    [travel],
  );
  const close = useCallback(() => {
    const index = latest.current.selected;
    setSelected(null);
    setDemo(null);
    if (index !== null) {
      stage.current
        ?.querySelector<HTMLElement>(`[data-level="${index}"]`)
        ?.focus({ preventScroll: true });
    }
  }, []);

  // The world is downloaded separately, so the rest of the site never pays for it.
  useEffect(() => {
    let cancelled = false;
    const node = canvas.current!;
    const box = stage.current!;
    const cleanup: (() => void)[] = [];

    import("./world/World")
      .then(({ createRunWorld }) => {
        if (cancelled) return;
        const small = window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;
        const created = createRunWorld(node, {
          levels: latest.current.levels,
          dark: document.documentElement.classList.contains("dark"),
          reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          light: small || (navigator.hardwareConcurrency ?? 8) <= 4,
          onPick: open,
          onHover: setHovered,
          onReady: () => setReady(true),
          onLost: onUnsupported,
          onCycle: (level, at) => {
            // Names the step the machine is on. Written directly, so React does not render per frame.
            const el = steps.current[level];
            const step = demoPhase(latest.current.levels[level]!.slug, at);
            if (el && el.textContent !== step) el.textContent = step;
          },
          onFrame: (labels) => {
            for (let i = 0; i <= count; i++) {
              const el = markers.current[i];
              if (!el) continue;
              const raw = labels[i * 3]!;
              const y = labels[i * 3 + 1]!;
              const near = labels[i * 3 + 2]!;
              const top = near > 0.5 || near < -0.5 ? 60 : 96;
              const shown =
                progress.current > 0.55 &&
                raw > (box.clientWidth >= 780 ? 84 : 0) &&
                raw < box.clientWidth &&
                y > top &&
                Math.abs(near) < 1.35;
              el.style.visibility = shown ? "visible" : "hidden";
              if (!shown) continue;
              // Only the machine in front shows its title. Its neighbours show a number.
              const titled = Math.abs(near) < 0.5;
              const half = titled ? el.offsetWidth / 2 + 8 : 24;
              const x = Math.min(box.clientWidth - half, Math.max(half, raw));
              el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%) scale(${titled ? 1 : 0.85})`;
              el.dataset.near = String(titled);
            }
          },
        });
        world.current = created;

        const read = () => {
          const height = box.clientHeight;
          const top = track.current!.getBoundingClientRect().top - HEADER;
          const at = Math.min(count + 1, Math.max(0, -top / (height * PACE)));
          progress.current = at;
          created.setScroll(at);
          setView(Math.round(at));
          if (wash.current) wash.current.style.opacity = String(1 - Math.min(1, at * 1.8));
          if (intro.current) {
            const fade = Math.min(1, at * 2.4);
            intro.current.style.opacity = String(1 - fade);
            intro.current.style.transform = `translateY(${-fade * 36}px)`;
            intro.current.style.visibility = fade === 1 ? "hidden" : "visible";
          }
          const chosen = latest.current.selected;
          if (chosen !== null && Math.abs(at - chosen - 1) > 0.6) {
            setSelected(null);
            setDemo(null);
          }
        };
        let height = 0;
        const sizes = new ResizeObserver(() => {
          created.resize(box.clientWidth, box.clientHeight);
          setWide(window.matchMedia("(min-width: 1024px)").matches);
          // Keep the same level in view when the window changes height.
          if (height && height !== box.clientHeight && progress.current > 0)
            travel(progress.current);
          height = box.clientHeight;
          read();
        });
        sizes.observe(box);
        const sight = new IntersectionObserver(([entry]) =>
          created.setRunning(entry!.isIntersecting),
        );
        sight.observe(box);
        const mode = new MutationObserver(() =>
          created.setDark(document.documentElement.classList.contains("dark")),
        );
        mode.observe(document.documentElement, { attributeFilter: ["class"] });
        const stop = () => (following.current = false);
        window.addEventListener("scroll", read, { passive: true });
        const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
        const unsettle = settleNear(
          () => progress.current,
          (level) => travel(level, calm.matches ? "instant" : "smooth"),
          () => following.current || latest.current.selected !== null,
        );
        window.addEventListener("wheel", stop, { passive: true });
        window.addEventListener("touchstart", stop, { passive: true });
        window.addEventListener("keydown", stop);

        cleanup.push(() => {
          sizes.disconnect();
          sight.disconnect();
          mode.disconnect();
          window.removeEventListener("scroll", read);
          unsettle();
          window.removeEventListener("wheel", stop);
          window.removeEventListener("touchstart", stop);
          window.removeEventListener("keydown", stop);
          created.dispose();
          world.current = null;
        });
      })
      .catch((error) => {
        console.error("The 3D refinery could not start", error);
        if (!cancelled) onUnsupported();
      });

    return () => {
      cancelled = true;
      cleanup.forEach((fn) => fn());
    };
    // The world is built once. Level changes reach it through the effects below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => world.current?.setLevels(levels), [levels, ready]);
  useEffect(() => world.current?.highlight(hovered), [hovered]);

  const watching = demo !== null;
  useEffect(() => {
    const box = stage.current;
    if (!box) return;
    const space =
      selected === null
        ? { right: 0, bottom: 0 }
        : wide
          ? { right: 400, bottom: 0 }
          : { right: 0, bottom: watching ? 178 : box.clientHeight * 0.56 };
    world.current?.select(selected, space);
  }, [selected, wide, watching]);
  useEffect(() => {
    if (selected === null) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, close]);

  const demoLevel = demo?.level;
  const demoRun = demo?.run;
  useEffect(() => {
    if (demoLevel === undefined) return;
    const slug = latest.current.levels[demoLevel]!.slug;
    setPhase(demoPhase(slug, 0));
    if (bar.current) bar.current.style.transform = "scaleX(0)";
    world.current?.play(
      demoLevel,
      (at) => {
        if (bar.current) bar.current.style.transform = `scaleX(${at})`;
        setPhase(demoPhase(slug, at));
      },
      () => void (bar.current && (bar.current.style.transform = "scaleX(1)")),
    );
    return () => world.current?.stop();
  }, [demoLevel, demoRun]);

  // Learned something since the last visit? The data travels the distance it earned.
  useEffect(() => {
    if (!ready || !loaded) return;
    const hold = held ? position : null;
    const done = levels.filter((l) => l.status === "completed").map((l) => l.slug);
    let seen: { at: number; done: string[] } | null = null;
    try {
      seen = JSON.parse(store(SEEN_KEY) ?? "null");
    } catch {
      seen = null;
    }
    store(SEEN_KEY, JSON.stringify({ at: place, done }));

    if (!seen || !Array.isArray(seen.done) || place <= seen.at) {
      world.current?.place(place, hold);
      return;
    }
    const before = seen;
    const cleared = levels
      .filter((l) => l.status === "completed" && !before.done.includes(l.slug))
      .at(-1);
    world.current?.place(before.at, null);
    if (cleared) world.current?.openGate(cleared.number - 1);
    travel(before.at + 1);
    following.current = true;
    setNotice(
      position === count
        ? `Every gate is open. Your data powers the ${CORE.name}.`
        : cleared
          ? `All checks passed. The gate to level ${cleared.number + 1} is open.`
          : lessonsLeft === 0
            ? "Every published lesson here is done. Your data is at the gate."
            : `Lesson complete. Part of your data is repaired, with ${lessonsLeft} to go.`,
    );
    const timers = [
      window.setTimeout(
        () =>
          world.current?.travel(
            place,
            hold,
            (at) => following.current && travel(at + 1),
            () => {
              if (following.current) travel(home);
              following.current = false;
              if (position === count) world.current?.transform();
            },
          ),
        cleared ? 2600 : 500,
      ),
      window.setTimeout(() => setNotice(null), cleared ? 8000 : 4500),
    ];
    if (cleared) timers.push(window.setTimeout(() => world.current?.transform(), 1700));
    return () => timers.forEach(window.clearTimeout);
  }, [ready, loaded, levels, position, place, home, held, lessonsLeft, count, travel]);

  const current = levels[position];
  const label = current && continueLabel(current);
  const upNext = current && nextLesson(current);
  const opens = position + 1 < count ? `level ${position + 2}` : `the ${CORE.name}`;
  const refresh = levels.find((l) => l.refreshDue && l.quiz);
  const atEnd = view === count + 1;
  const zoneInView = levels[Math.min(count, Math.max(1, view)) - 1]?.region ?? 0;
  const region = regions[zoneInView]!;
  const noteShown =
    current &&
    hasGateNote({ level: current, quarantine, lessonsLeft }) &&
    selected === null &&
    !notice &&
    view > 0 &&
    view === Math.round(home);
  const machine = demo && machineFor(levels[demo.level]!.slug);

  return (
    <div
      ref={track}
      className="relative"
      style={{ height: `calc((100svh - ${HEADER}px) * ${1 + PACE * (count + 1)})` }}
    >
      <div
        ref={stage}
        className="sticky isolate overflow-hidden bg-[#f0d8bf] dark:bg-[#2a1810]"
        style={{ top: HEADER, height: `calc(100svh - ${HEADER}px)` } as CSSProperties}
      >
        <canvas
          ref={canvas}
          aria-hidden
          className={cn(
            "absolute inset-0 size-full transition-opacity duration-1000 motion-reduce:transition-none",
            ready ? "opacity-100" : "opacity-0",
          )}
        />
        {/* A soft wash keeps the opening text readable over the refinery. */}
        <div
          ref={wash}
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_95%_at_0%_30%,rgba(255,246,235,.96),rgba(255,246,235,.78)_45%,transparent_78%)] dark:bg-[radial-gradient(ellipse_80%_95%_at_0%_30%,rgba(18,10,7,.92),rgba(18,10,7,.68)_45%,transparent_78%)] max-lg:bg-[linear-gradient(to_bottom,rgba(255,246,235,.95)_38%,transparent_68%)] max-lg:dark:bg-[linear-gradient(to_bottom,rgba(18,10,7,.9)_38%,transparent_68%)]"
        />

        {/* Labels follow the machines. The lift offers the same levels to the keyboard. */}
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          {levels.map((level, i) => (
            <button
              key={level.slug}
              ref={(el) => void (markers.current[i] = el)}
              type="button"
              tabIndex={-1}
              data-level={i}
              onClick={() => open(i)}
              onPointerEnter={() => setHovered(i)}
              onPointerLeave={() => setHovered(null)}
              style={{ visibility: "hidden" }}
              className={cn(
                "group pointer-events-auto absolute left-0 top-0 flex origin-bottom cursor-pointer flex-col items-center gap-1.5",
                selected !== null && "invisible! opacity-0",
              )}
            >
              <LevelMedal
                level={level}
                className="size-10 text-[15px] shadow-md shadow-black/25 group-data-[near=true]:hidden"
              />
              <span
                className={cn(
                  SURFACE,
                  "flex w-max max-w-[270px] items-center gap-2.5 rounded-xl py-1.5 pl-1.5 pr-3.5 text-left group-data-[near=false]:hidden",
                  hovered === i && "border-foreground/40",
                )}
              >
                <LevelMedal level={level} className="size-9 text-sm" />
                <span className="min-w-0">
                  <span className="block text-sm font-semibold leading-snug text-foreground">
                    {level.title}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {machineFor(level.slug).name}, {levelState(level).toLowerCase()}
                  </span>
                  <span
                    ref={(el) => void (steps.current[i] = el)}
                    className="mt-0.5 block text-xs font-semibold text-[#c23a17] empty:hidden dark:text-[#ff9a7d]"
                  />
                </span>
              </span>
            </button>
          ))}
        </div>

        <div
          ref={intro}
          className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-col items-start px-5 pt-[72px] sm:px-10 lg:pl-28 lg:pt-[15vh]"
        >
          <div className="flex items-center gap-3.5 sm:gap-5">
            <Layers className="size-12 text-[#ff3621] sm:size-[72px]" strokeWidth={1.7} />
            <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-7xl">
              {category.title}
            </h1>
          </div>
          <p className="mt-4 max-w-md text-pretty text-base font-medium leading-relaxed text-foreground sm:text-lg">
            You are the data. Start as a messy raw batch, and leave each level a little cleaner,
            until you power the whole lakehouse.
          </p>
          <div className="pointer-events-auto mt-6 flex max-w-full flex-wrap items-center gap-3">
            {upNext ? (
              <Button asChild size="lg" className="h-11 max-w-full px-6 text-[15px]">
                <Link to={upNext.path}>
                  <span className="truncate">{label}</span> <ArrowRight />
                </Link>
              </Button>
            ) : (
              <Button
                size="lg"
                className="h-11 px-6 text-[15px]"
                onClick={() => (current ? open(position) : travel(count + 1))}
              >
                {current
                  ? `See what is planned in level ${current.number}`
                  : `Visit the ${CORE.name}`}{" "}
                <ArrowRight />
              </Button>
            )}
            <Button
              variant="outline"
              size="lg"
              className="h-11 px-5 text-[15px]"
              onClick={() => travel(1)}
            >
              Enter the refinery <ChevronsDown />
            </Button>
          </div>
          <p className="mt-4 text-sm font-medium text-foreground">
            {count} levels, {journey.completedLessons} of {journey.totalLessons} lessons complete
          </p>
          {refresh && (
            <Link
              to={refresh.quiz!.path}
              className="pointer-events-auto mt-3 inline-flex items-center gap-2 text-sm font-semibold text-foreground underline underline-offset-4"
            >
              <RefreshCcw className="size-4" /> Refresh level {refresh.number}: last score{" "}
              {refresh.quiz!.lastScore}%
            </Link>
          )}
        </div>

        <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex items-start justify-between gap-3 sm:inset-x-4 sm:top-4">
          <div
            key={atEnd ? "end" : region.place}
            className={cn(
              SURFACE,
              "flex min-w-0 items-center gap-3 rounded-xl py-1.5 pl-1.5 pr-4 transition-opacity duration-300 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-left-4",
              view === 0 && "opacity-0",
            )}
          >
            <ZoneBadge
              zone={atEnd ? 2 : zoneInView}
              place={atEnd ? CORE.name : region.place}
              earned={atEnd ? position === count : region.completed}
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold leading-tight text-foreground">
                {atEnd ? CORE.name : region.place}
              </p>
              <p className="truncate text-xs leading-snug text-muted-foreground">
                {atEnd ? "The end of the pipeline" : region.title.replace(/\s+—\s+/, ": ")}
              </p>
            </div>
          </div>
          <div
            className={cn("shrink-0", selected !== null && "lg:pointer-events-none lg:invisible")}
          >
            {toggle}
          </div>
        </div>

        {(selected === null || wide) && (
          <RunDock
            levels={levels}
            regions={regions}
            destination={CORE.name}
            view={view}
            home={home}
            onLevel={open}
            onTravel={travel}
            onHover={setHovered}
          />
        )}

        {noteShown && (
          <section
            className={cn(
              SURFACE,
              "absolute inset-x-3 bottom-[4.5rem] z-20 rounded-2xl bg-card/97 p-4 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-4 sm:inset-x-auto sm:left-4 sm:w-[340px] lg:bottom-5 lg:left-24",
            )}
          >
            <GateNote
              level={current}
              quarantine={quarantine}
              lessonsLeft={lessonsLeft}
              opens={opens}
            />
          </section>
        )}

        {atEnd && selected === null && (
          <section
            className={cn(
              SURFACE,
              "absolute inset-x-3 bottom-[4.5rem] z-20 mx-auto max-w-md rounded-2xl p-4 text-center motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-4 lg:bottom-5",
            )}
          >
            <h2 className="text-lg font-bold text-foreground">
              {position === count
                ? "Your data powers the lakehouse"
                : `${count - journey.completedLevels} ${count - journey.completedLevels === 1 ? "gate" : "gates"} to go`}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              {position === count
                ? "You passed every final quiz. Dashboards, reports and AI models now run on the data you refined."
                : CORE.blurb}
            </p>
          </section>
        )}

        {selected !== null && levels[selected] && (
          <MachinePanel
            level={levels[selected]}
            region={regions[levels[selected].region]!}
            levelCount={count}
            hidden={demo !== null}
            onPlay={() => setDemo((d) => ({ level: selected, run: (d?.run ?? 0) + 1 }))}
            onStep={(direction) => open(selected + direction)}
            onClose={close}
          />
        )}

        {demo && machine && (
          <div className="pointer-events-none absolute inset-x-3 bottom-3 z-30 flex justify-center lg:bottom-5 lg:left-24 lg:right-[416px]">
            <section
              aria-live="polite"
              className={cn(
                SURFACE,
                "pointer-events-auto w-full max-w-xl overflow-hidden rounded-2xl bg-card/97",
              )}
            >
              <div className="h-1 bg-surface-2">
                <div
                  ref={bar}
                  style={{ transform: "scaleX(0)" }}
                  className="h-full origin-left bg-[#ff5a36]"
                />
              </div>
              <div className="flex items-start gap-3 p-4">
                <div className="min-w-0 flex-1">
                  <p className="mb-1 text-xs font-semibold text-muted-foreground">{phase}</p>
                  <p className="text-sm leading-relaxed text-foreground sm:text-[15px]">
                    <strong className="font-semibold">{machine.name}.</strong> {machine.how}
                  </p>
                </div>
                <div className="flex shrink-0">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Play again"
                    title="Play again"
                    onClick={() => setDemo((d) => d && { ...d, run: d.run + 1 })}
                  >
                    <RotateCcw />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Back to level details"
                    title="Back to level details"
                    onClick={() => setDemo(null)}
                  >
                    <X />
                  </Button>
                </div>
              </div>
            </section>
          </div>
        )}

        <div
          aria-live="polite"
          className="pointer-events-none absolute inset-x-3 top-[72px] z-20 flex justify-center"
        >
          {notice && (
            <p className="rounded-xl bg-[#0b6b4c] px-5 py-3 text-center text-base font-bold text-white shadow-xl shadow-black/20 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-90">
              {notice}
            </p>
          )}
        </div>

        {!ready && (
          <p
            role="status"
            className="absolute inset-x-0 bottom-24 text-center text-sm font-medium text-foreground/80"
          >
            Building the refinery
          </p>
        )}
      </div>
    </div>
  );
}
