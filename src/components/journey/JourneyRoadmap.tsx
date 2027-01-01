import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { ArrowRight, ChevronsDown, List, Map as MapIcon, RefreshCcw } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { RoadmapCategory } from "@/lessons/roadmap";
import { cn } from "@/lib/utils";
import { JourneyDock } from "./JourneyDock";
import { LevelPanel } from "./LevelPanel";
import type { JourneyTheme } from "./types";
import { nextLesson, useJourney } from "./useJourney";
import { PASS_MARK } from "./rules";
import { LevelMedal, RegionCrest, SURFACE, levelState } from "./ui";
import { PACE, settleNear } from "./world/scroll";
import type { World } from "./world/World";

type Props = {
  category: RoadmapCategory;
  theme: JourneyTheme;
  logoSrc: string;
  isLessonReady: (moduleSlug: string, lessonSlug: string) => boolean;
  /** The plain roadmap. Offered as the list view, and used when 3D is unavailable. */
  list: ReactNode;
};

const VIEW_KEY = "stackblueprint-roadmap-view";
const HEADER = 48;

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

export function JourneyRoadmap({ list, ...props }: Props) {
  const [view, setView] = useState<"map" | "list">("map");
  const [unsupported, setUnsupported] = useState(false);
  useIsomorphicLayoutEffect(() => {
    if (store(VIEW_KEY) === "list") setView("list");
  }, []);

  const change = (next: string) => {
    if (next !== "map" && next !== "list") return;
    setView(next);
    store(VIEW_KEY, next);
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const fail = useCallback(() => {
    setUnsupported(true);
    setView("list");
  }, []);

  const toggle = (
    <ToggleGroup
      type="single"
      value={view}
      onValueChange={change}
      aria-label="Roadmap view"
      className={cn(SURFACE, "pointer-events-auto gap-0.5 rounded-xl p-1")}
    >
      <ToggleGroupItem
        value="map"
        size="sm"
        className="cursor-pointer gap-1.5"
        disabled={unsupported}
      >
        <MapIcon /> Map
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
              The 3D map is not available in this browser.
            </p>
          )}
        </div>
        {list}
      </div>
    );
  }
  return <JourneyMap {...props} toggle={toggle} onUnsupported={fail} />;
}

function JourneyMap({
  category,
  theme,
  logoSrc,
  isLessonReady,
  toggle,
  onUnsupported,
}: Omit<Props, "list"> & { toggle: ReactNode; onUnsupported: () => void }) {
  const journey = useJourney(category, theme, isLessonReady);
  const { levels, regions, position, place, lessonsLeft, loaded } = journey;
  const count = levels.length;
  /** Scroll position that shows the explorer. */
  const home = place + 1;

  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const markers = useRef<(HTMLButtonElement | null)[]>([]);
  const bubble = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLDivElement>(null);
  const wash = useRef<HTMLDivElement>(null);
  const world = useRef<World | null>(null);
  const progress = useRef(0);
  const following = useRef(false);

  const [ready, setReady] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [view, setView] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);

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
      setSelected(index);
      travel(index + 1);
    },
    [travel],
  );
  const close = useCallback(() => {
    const index = latest.current.selected;
    setSelected(null);
    if (index !== null) {
      stage.current
        ?.querySelector<HTMLElement>(`nav [aria-label^="Level ${index + 1}:"]`)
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
      .then(({ createWorld }) => {
        if (cancelled) return;
        const small = window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;
        const created = createWorld(node, {
          levels: latest.current.levels,
          biomes: regions.map((r) => r.biome),
          dark: document.documentElement.classList.contains("dark"),
          reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          light: small || (navigator.hardwareConcurrency ?? 8) <= 4,
          onPick: open,
          onHover: setHovered,
          onReady: () => setReady(true),
          onLost: onUnsupported,
          onFrame: (labels) => {
            const speech = bubble.current;
            if (speech) {
              const at = (count + 1) * 3;
              const shown =
                labels[at]! > 0 && Math.abs(labels[at + 2]!) < 0.75 && progress.current > 0.45;
              speech.style.visibility = shown ? "visible" : "hidden";
              const half = speech.offsetWidth / 2 + 10;
              const x = Math.min(box.clientWidth - half, Math.max(half, labels[at]!));
              const y = Math.max(speech.offsetHeight + 72, labels[at + 1]!);
              speech.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`;
            }
            for (let i = 0; i <= count; i++) {
              const el = markers.current[i];
              if (!el) continue;
              const raw = labels[i * 3]!;
              const near = labels[i * 3 + 2]!;
              const shown =
                raw > -60 &&
                raw < box.clientWidth + 60 &&
                near > -0.75 &&
                near < (i === count ? 1.6 : 2.7);
              el.style.visibility = shown ? "visible" : "hidden";
              if (!shown) continue;
              // Titles stay inside the stage; badges ride along with them.
              // A title that would slide under the region badge folds away to its number.
              const covered = raw < 340 && labels[i * 3 + 1]! < 170;
              const intro = hero.current;
              const underIntro =
                !!intro &&
                progress.current < 0.45 &&
                raw < intro.offsetLeft + intro.offsetWidth &&
                labels[i * 3 + 1]! - 100 < intro.offsetTop + intro.offsetHeight;
              const titled = near < 1.45 && !covered && !underIntro;
              const half = titled ? el.offsetWidth / 2 + 8 : 24;
              const x = Math.min(box.clientWidth - half, Math.max(half, raw));
              const scale = Math.min(1.05, Math.max(0.7, 1.05 - near * 0.13));
              el.style.transform = `translate3d(${x.toFixed(1)}px, ${labels[i * 3 + 1]!.toFixed(1)}px, 0) translate(-50%, -100%) scale(${scale.toFixed(3)})`;
              el.style.zIndex = String(20 - Math.round(near * 4));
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
          if (hero.current) {
            const fade = Math.min(1, at * 2.4);
            hero.current.style.opacity = String(1 - fade);
            hero.current.style.transform = `translateY(${-fade * 36}px)`;
            hero.current.style.visibility = fade === 1 ? "hidden" : "visible";
          }
          const chosen = latest.current.selected;
          if (chosen !== null && Math.abs(at - chosen - 1) > 0.6) setSelected(null);
        };
        let height = 0;
        const sizes = new ResizeObserver(() => {
          created.resize(box.clientWidth, box.clientHeight);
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
        console.error("The 3D roadmap could not start", error);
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

  useEffect(() => {
    const box = stage.current;
    if (!box) return;
    const wide = window.matchMedia("(min-width: 1024px)").matches;
    const space =
      selected === null
        ? { right: 0, bottom: 0 }
        : wide
          ? { right: 400, bottom: 0 }
          : { right: 0, bottom: box.clientHeight * 0.55 };
    world.current?.select(selected, space);
    if (selected === null) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, close]);

  // Learned something since the last visit? Walk the distance it earned. Clearing a level also
  // opens its gate, with a bigger celebration.
  const current = levels[position];
  useEffect(() => {
    if (!ready || !loaded) return;
    const key = `stackblueprint-journey-${theme.id}`;
    const done = levels.filter((l) => l.status === "completed").map((l) => l.slug);
    let seen: { at: number; done: string[] } | null = null;
    try {
      seen = JSON.parse(store(key) ?? "null");
    } catch {
      seen = null;
    }
    store(key, JSON.stringify({ at: place, done }));

    if (!seen || place <= seen.at) {
      world.current?.placeExplorer(place);
      return;
    }
    const cleared = levels
      .filter((l) => l.status === "completed" && !seen.done.includes(l.slug))
      .at(-1);
    world.current?.placeExplorer(seen.at);
    travel(seen.at + 1);
    following.current = true;
    setNotice(
      position === count
        ? `Every level is clear. Welcome to the ${theme.destination.name}.`
        : cleared
          ? `Level ${cleared.number} clear. The gate to level ${cleared.number + 1} is open.`
          : lessonsLeft === 0
            ? "All lessons done. The gate is just ahead."
            : `Lesson complete. ${lessonsLeft} more to reach the gate.`,
    );
    const walk = () =>
      world.current?.walkExplorer(
        place,
        (at) => following.current && travel(at),
        () => {
          if (following.current) travel(home);
          following.current = false;
          if (position === count) world.current?.celebrate(count);
        },
      );
    const timers = [
      window.setTimeout(walk, cleared ? 1700 : 500),
      window.setTimeout(() => setNotice(null), cleared ? 7500 : 4000),
    ];
    if (cleared) {
      timers.push(window.setTimeout(() => world.current?.celebrate(cleared.number - 1), 700));
    }
    return () => timers.forEach(window.clearTimeout);
  }, [ready, loaded, levels, position, place, home, lessonsLeft, count, theme, travel]);

  const quiz = current?.quiz;
  const failed = !!quiz && !quiz.passed && quiz.lastScore !== undefined;
  const atGate = !!quiz && !quiz.passed && (lessonsLeft === 0 || failed);
  const beyondGate =
    position + 1 < count ? `level ${position + 2}` : `the ${theme.destination.name}`;

  const regionInView = regions[levels[Math.min(count, Math.max(1, view)) - 1]?.region ?? 0]!;
  const upNext = current && nextLesson(current);
  const quizNext = !!upNext && upNext.slug === quiz?.slug;
  const refresh = levels.find((l) => l.refreshDue && l.quiz);
  const started = journey.completedLessons > 0;
  const atEnd = view === count + 1;

  return (
    <div
      ref={track}
      className="relative"
      style={{ height: `calc((100svh - ${HEADER}px) * ${1 + PACE * (count + 1)})` }}
    >
      <div
        ref={stage}
        className="sticky isolate overflow-hidden bg-[#cfeaf6] dark:bg-[#1b3157]"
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

        {/* A soft wash keeps the opening text readable over the scenery. */}
        <div
          ref={wash}
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_95%_85%_at_0%_10%,rgba(240,249,253,.94),rgba(240,249,253,.72)_38%,transparent_72%)] dark:bg-[radial-gradient(ellipse_95%_85%_at_0%_10%,rgba(9,18,42,.88),rgba(9,18,42,.62)_38%,transparent_72%)]"
        />

        {/* Labels follow the 3D platforms. The dock offers the same levels to the keyboard. */}
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          {levels.map((level, i) => (
            <button
              key={level.slug}
              ref={(el) => void (markers.current[i] = el)}
              type="button"
              tabIndex={-1}
              onClick={() => open(i)}
              onPointerEnter={() => setHovered(i)}
              onPointerLeave={() => setHovered(null)}
              style={{ visibility: "hidden" }}
              className="group pointer-events-auto absolute left-0 top-0 flex origin-bottom cursor-pointer flex-col items-center gap-1.5"
            >
              <span
                className={cn(
                  SURFACE,
                  "max-w-[190px] rounded-xl px-3 py-1.5 text-center text-sm font-semibold leading-snug text-foreground transition-opacity duration-300 group-data-[near=false]:opacity-0 sm:max-w-[230px]",
                  hovered === i && "border-foreground/40",
                  selected === i && "opacity-0",
                )}
              >
                {level.title}
                {(level.refreshDue || level.readyCount === 0) && (
                  <span className="block text-xs font-medium text-muted-foreground">
                    {levelState(level)}
                  </span>
                )}
              </span>
              <LevelMedal
                level={level}
                className={cn(
                  "size-10 text-[15px] shadow-md shadow-black/25 transition-transform duration-200",
                  (hovered === i || selected === i) && "scale-115",
                )}
              />
            </button>
          ))}
        </div>

        {atGate && selected === null && !notice && (
          <div
            ref={bubble}
            style={{ visibility: "hidden" }}
            className="absolute left-0 top-0 z-20 w-[280px] rounded-2xl border border-hairline bg-card p-4 shadow-xl shadow-black/20 after:absolute after:left-1/2 after:top-full after:size-4 after:-translate-x-1/2 after:-translate-y-1/2 after:rotate-45 after:border-b after:border-r after:border-hairline after:bg-card"
          >
            <p className="text-[15px] font-bold leading-snug text-foreground">
              {failed
                ? `${quiz.lastScore}% last time. You can do this.`
                : "You are ready for the final quiz."}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              {`Score ${PASS_MARK}% or more to open the gate to ${beyondGate}.`}
            </p>
            <Button asChild className="mt-3 w-full">
              <Link to={quiz.path}>
                {failed ? "Try again" : "Take the final quiz"} <ArrowRight />
              </Link>
            </Button>
          </div>
        )}

        <div
          ref={hero}
          className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-col items-start px-5 pt-16 sm:px-10 sm:pt-[9vh] xl:px-16"
        >
          <div className="flex items-center gap-4 sm:gap-5">
            <img src={logoSrc} alt="" className="h-14 w-auto sm:h-20 dark:brightness-[2.4]" />
            <h1 className="text-5xl font-extrabold tracking-tight text-foreground sm:text-7xl">
              {category.title}
            </h1>
          </div>
          <p className="mt-4 max-w-md text-pretty text-base font-medium leading-relaxed text-foreground sm:text-lg">
            {category.blurb}
          </p>
          <div className="pointer-events-auto mt-6 flex flex-wrap items-center gap-3">
            {upNext ? (
              <Button asChild size="lg" className="h-11 max-w-full px-6 text-[15px]">
                <Link to={upNext.path}>
                  <span className="truncate">
                    {quizNext
                      ? `${failed ? "Retake" : "Take"} the level ${position + 1} final quiz`
                      : `${started ? "Continue" : "Start"}: ${upNext.title}`}
                  </span>
                  <ArrowRight />
                </Link>
              </Button>
            ) : (
              <Button
                size="lg"
                className="h-11 px-6 text-[15px]"
                onClick={() => (current ? open(position) : travel(count + 1))}
              >
                {current ? `Go to level ${current.number}` : `Visit the ${theme.destination.name}`}{" "}
                <ArrowRight />
              </Button>
            )}
            <Button
              variant="outline"
              size="lg"
              className="h-11 px-5 text-[15px]"
              onClick={() => travel(1)}
            >
              Explore the map <ChevronsDown />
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
              <RefreshCcw className="size-4" /> Refresh level {refresh.number}: retake its final
              quiz
            </Link>
          )}
        </div>

        <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex items-start justify-between gap-3 sm:inset-x-5 sm:top-5">
          <div
            key={atEnd ? "end" : regionInView.place}
            className={cn(
              SURFACE,
              "flex items-center gap-3 rounded-xl py-1.5 pl-1.5 pr-4 transition-opacity duration-300 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-left-4",
              view === 0 && "opacity-0",
            )}
          >
            <RegionCrest
              biome={atEnd ? "citadel" : regionInView.biome}
              place={atEnd ? theme.destination.name : regionInView.place}
              earned={atEnd ? position === count : regionInView.completed}
            />
            <div className="min-w-0">
              <p className="text-sm font-bold leading-tight text-foreground">
                {atEnd ? theme.destination.name : regionInView.place}
              </p>
              <p className="text-xs leading-snug text-muted-foreground">
                {atEnd ? "Journey's end" : regionInView.title}
              </p>
            </div>
          </div>
          <div
            className={cn(
              "transition-opacity",
              selected !== null && "lg:pointer-events-none lg:opacity-0",
            )}
          >
            {toggle}
          </div>
        </div>

        {atEnd && (
          <section
            className={cn(
              SURFACE,
              "absolute inset-x-3 bottom-20 z-20 mx-auto max-w-md rounded-2xl p-5 text-center motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-4 motion-safe:duration-500",
            )}
          >
            <h2 className="text-lg font-bold text-foreground">
              {position === count
                ? `You mastered ${category.title}`
                : `${count - journey.completedLevels} levels to go`}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              {position === count
                ? "You passed every final quiz. Every crest is yours."
                : theme.destination.blurb}
            </p>
            <ul className="mt-4 flex justify-center gap-2.5">
              {regions.map((region) => (
                <li key={region.title}>
                  <RegionCrest
                    biome={region.biome}
                    place={region.place}
                    earned={region.completed}
                    className="size-11"
                  />
                </li>
              ))}
              <li>
                <RegionCrest
                  biome="citadel"
                  place={theme.destination.name}
                  earned={position === count}
                  className="size-11"
                />
              </li>
            </ul>
          </section>
        )}

        <div
          className={cn(
            "pointer-events-none absolute inset-x-3 bottom-3 z-20 flex justify-center transition-[padding,opacity] duration-300 sm:bottom-5",
            selected !== null && "max-lg:opacity-0 lg:pr-[400px] max-lg:invisible",
          )}
        >
          <JourneyDock
            levels={levels}
            regions={regions}
            destination={theme.destination.name}
            view={view}
            home={home}
            onLevel={open}
            onTravel={travel}
            onHover={setHovered}
          />
        </div>

        {selected !== null && levels[selected] && (
          <LevelPanel
            level={levels[selected]}
            region={regions[levels[selected].region]!}
            levelCount={count}
            onStep={(direction) => open(selected + direction)}
            onClose={close}
          />
        )}

        <div
          aria-live="polite"
          className="pointer-events-none absolute inset-x-3 top-20 z-20 flex justify-center"
        >
          {notice && (
            <p className="rounded-xl bg-[#0b6b4d] px-5 py-3 text-center text-base font-bold text-white shadow-xl shadow-black/20 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-90 motion-safe:duration-500">
              {notice}
            </p>
          )}
        </div>

        {!ready && (
          <p
            role="status"
            className="absolute inset-x-0 bottom-24 text-center text-sm font-medium text-foreground/80"
          >
            Building the world
          </p>
        )}
      </div>
    </div>
  );
}
