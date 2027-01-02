import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Eye,
  GitCommitHorizontal,
  Lightbulb,
  RotateCcw,
  TriangleAlert,
  Undo2,
} from "lucide-react";

import { LIMITS, run, tooLarge, type Repo } from "./engine";
import { MISSIONS, start, type Mission } from "./missions";
import { narrate } from "./narrate";
import { CommitTrain, Places, versionsOf } from "./Places";

/** `hidden`: the learner cleared the screen after it. The step still counts. */
type Entry = {
  hidden?: boolean;
  line: string;
  out: string[];
  ok: boolean;
  repo: Repo;
  note: string;
  edit?: boolean;
};
/** The work on one mission. Each mission keeps its own, so the learner can switch between them. */
type Work = { entries: Entry[]; hints: number; solution: boolean; undone: boolean };
const NEW: Work = { entries: [], hints: 0, solution: false, undone: false };

const STORE = "git-lab.solved";
const readSolved = (): string[] => {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(STORE) ?? "[]");
    return Array.isArray(value) ? value.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
};

const button =
  "inline-flex items-center gap-1.5 rounded-md border border-hairline bg-surface px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-mint/40 disabled:opacity-50";

/** Shows `code` in a sentence as a chip. */
function Text({ children }: { children: string }) {
  return children.split("`").map((part, i) =>
    i % 2 ? (
      <code key={i} className="rounded bg-mint/10 px-1 py-0.5 font-mono text-[0.88em] text-mint">
        {part}
      </code>
    ) : (
      part
    ),
  );
}

export function GitLab({ missions: ids }: { missions: readonly string[] }) {
  const missions = useMemo(() => MISSIONS.filter((m) => ids.includes(m.id)), [ids]);
  const [at, setAt] = useState(0);
  const [all, setAll] = useState<Record<string, Work>>({});
  const [solved, setSolved] = useState<string[]>([]);
  useEffect(() => setSolved(readSolved()), []);

  const mission = missions[at];
  const from = useMemo(() => start(mission), [mission]);
  const work = all[mission.id] ?? NEW;
  const { entries } = work;
  const repo = entries.at(-1)?.repo ?? from;
  const versions = useMemo(
    () => versionsOf([from, ...entries.map((e) => e.repo)]),
    [from, entries],
  );
  const steps = entries.filter((e) => e.ok && !e.edit);
  const goals = mission.goals.map((g) => g.done(repo, from, steps));
  const warning = mission.coach(repo, from);
  const passed = !warning && goals.every(Boolean);
  const update = (change: Partial<Work>) =>
    setAll((old) => ({ ...old, [mission.id]: { ...(old[mission.id] ?? NEW), ...change } }));

  useEffect(() => {
    if (!passed || solved.includes(mission.id)) return;
    const next = [...new Set([...readSolved(), mission.id])];
    setSolved(next);
    try {
      localStorage.setItem(STORE, JSON.stringify(next));
    } catch {
      // Storage is not available. The mission still shows as solved on this page.
    }
  }, [passed, mission.id, solved]);

  const submit = (lines: string[]) => {
    let list = entries;
    for (const line of lines.map((l) => l.trim()).filter(Boolean)) {
      const before = list.at(-1)?.repo ?? from;
      const result = run(before, line);
      const note = result.repo === before ? "" : narrate(before, result.repo);
      // `clear` empties the screen only. The steps stay, so Undo still works.
      const shown = result.clear ? list.map((e) => ({ ...e, hidden: true })) : list;
      list = result.clear
        ? shown
        : [...shown, { line, out: result.out, ok: result.ok, repo: result.repo, note }];
    }
    update({ entries: list, undone: false });
  };

  // The newest message is at the end of the text. This scrolls the text only, never the page.
  const words = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (words.current) words.current.scrollTop = words.current.scrollHeight;
  }, [entries, work.hints, work.solution]);

  const save = (file: string, content: string) => {
    if (repo.work[file] === content) return;
    const next = { ...repo, work: { ...repo.work, [file]: content } };
    if (tooLarge(next.work)) return;
    const entry = { line: `edited ${file}`, out: [], ok: true, repo: next, edit: true };
    update({ entries: [...entries, { ...entry, note: narrate(repo, next) }], undone: false });
  };

  // The last step that changed something, and everything after it.
  const lastChange = entries
    .map((e, i) => e.repo !== (entries[i - 1]?.repo ?? from))
    .lastIndexOf(true);
  const undo = () => update({ entries: entries.slice(0, lastChange), undone: true });

  const latest = entries.at(-1);
  const note = work.undone
    ? "The last change is taken back."
    : !latest
      ? "A version number marks the content of a copy. Two copies with the same number are the same."
      : !latest.ok
        ? "The command did not run to the end. Read the message in the terminal."
        : latest.note || "Nothing moved. This command only shows information.";

  return (
    <section
      aria-label="Git practice lab"
      className="@container/lab overflow-hidden rounded-2xl border border-mint/30 bg-mint/5"
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-mint/20 px-4 py-2.5 sm:px-5">
        <div className="flex items-center gap-2">
          <GitCommitHorizontal className="size-4 text-mint" />
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-mint">
            Git lab
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {missions.map((m, i) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={i === at}
              onClick={() => setAt(i)}
              className={`${button} ${i === at ? "border-mint/50 bg-mint/15 text-mint" : ""}`}
            >
              {solved.includes(m.id) ? (
                <CheckCircle2 className="size-3.5" aria-label="Solved" />
              ) : (
                <span>{i + 1}</span>
              )}
              {m.name}
            </button>
          ))}
        </div>
        <span className="ml-auto text-xs text-muted-foreground">
          {missions.filter((m) => solved.includes(m.id)).length} of {missions.length} solved
        </span>
      </div>

      {/* A wide lab is a workspace with one fixed size for every lesson. The work is on the left and
          the picture on the right, the terminal and the files take the height that is left, and a
          panel that gets too full scrolls inside. A narrow lab has no columns (`contents`), and
          `order` stacks the parts. */}
      <div className="flex flex-col gap-4 p-4 sm:p-5 @min-[820px]/lab:grid @min-[820px]/lab:h-[clamp(30rem,calc(100dvh-9.5rem),39rem)] @min-[820px]/lab:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] @min-[820px]/lab:grid-rows-[minmax(0,1fr)] @min-[820px]/lab:gap-6">
        <div className="contents @min-[820px]/lab:flex @min-[820px]/lab:flex-col @min-[820px]/lab:gap-3">
          <div
            ref={words}
            className="contents @min-[820px]/lab:flex @min-[820px]/lab:min-h-0 @min-[820px]/lab:flex-col @min-[820px]/lab:gap-3 @min-[820px]/lab:overflow-y-auto"
          >
            <div className="order-1">
              <h3 className="text-lg font-semibold tracking-tight">{mission.name}</h3>
              <p className="lesson-supporting mt-1 @min-[820px]/lab:text-sm/[1.4rem] text-muted-foreground">
                <Text>{mission.story}</Text>
              </p>
              <ul className="lesson-supporting mt-2 @min-[820px]/lab:text-sm/[1.4rem] space-y-1">
                {mission.goals.map((goal, i) => (
                  <li key={goal.text} className="flex items-start gap-2 text-foreground/90">
                    {goals[i] ? (
                      <CheckCircle2
                        className="mt-[3px] size-4 shrink-0 text-mint"
                        aria-label="Done"
                      />
                    ) : (
                      <Circle
                        className="mt-[3px] size-4 shrink-0 text-muted-foreground"
                        aria-label="Not done"
                      />
                    )}
                    <span>
                      <Text>{goal.text}</Text>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="order-3 flex flex-col gap-3">
              {warning ? (
                <Message
                  tone="warn"
                  title="Not the result you want"
                  action={
                    <button type="button" className={button} onClick={undo}>
                      <Undo2 className="size-3.5" /> Undo
                    </button>
                  }
                >
                  <p>
                    <Text>{warning}</Text>
                  </p>
                </Message>
              ) : passed ? (
                <Message
                  tone="good"
                  title="Solved"
                  action={
                    at < missions.length - 1 ? (
                      <button type="button" className={button} onClick={() => setAt(at + 1)}>
                        Next mission <ArrowRight className="size-3.5" />
                      </button>
                    ) : null
                  }
                >
                  <p>
                    <Text>{mission.success}</Text>
                  </p>
                </Message>
              ) : (
                <p
                  aria-live="polite"
                  className="lesson-supporting @min-[820px]/lab:text-sm/[1.4rem] min-h-[3.25rem] rounded-lg border border-hairline bg-surface px-3 py-2 text-foreground/90"
                >
                  <Text>{note}</Text>
                </p>
              )}
              <Help mission={mission} work={work} />
            </div>
          </div>
          <div className="order-3 flex flex-col gap-3 @min-[820px]/lab:min-h-0 @min-[820px]/lab:flex-[1_0_11rem]">
            <Terminal
              key={`terminal-${mission.id}`}
              branch={!repo.plain}
              entries={entries}
              onSubmit={submit}
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className={button}
                disabled={lastChange < 0}
                title="Undo belongs to this lab. Git has other ways to take a change back."
                onClick={undo}
              >
                <Undo2 className="size-3.5" /> Undo
              </button>
              <button type="button" className={button} onClick={() => update(NEW)}>
                <RotateCcw className="size-3.5" /> Reset
              </button>
              <button
                type="button"
                className={button}
                disabled={work.hints >= mission.hints.length}
                onClick={() => update({ hints: work.hints + 1, solution: false })}
              >
                <Lightbulb className="size-3.5" />
                {work.hints === 0
                  ? "Hint"
                  : work.hints < mission.hints.length
                    ? "Next hint"
                    : "No more hints"}
              </button>
              <button
                type="button"
                className={button}
                disabled={!entries.length}
                aria-expanded={work.solution}
                title={entries.length ? undefined : "Run a command to unlock the solution"}
                onClick={() => update({ solution: !work.solution })}
              >
                <Eye className="size-3.5" /> Solution
              </button>
            </div>
          </div>
        </div>

        <div className="contents @min-[820px]/lab:flex @min-[820px]/lab:flex-col @min-[820px]/lab:gap-3">
          <div className="order-2 @min-[820px]/lab:min-h-0 @min-[820px]/lab:flex-1">
            <Places
              key={mission.id}
              repo={repo}
              versions={versions}
              animate={entries.length > 0 && !work.undone}
              onSave={save}
            />
          </div>
          <div className="@container order-4">
            <CommitTrain key={`train-${mission.id}`} repo={repo} versions={versions} />
          </div>
        </div>
      </div>
    </section>
  );
}

/** The newest hint, or the solution while it is open. One box, so the terminal keeps its place. */
function Help({ mission, work }: { mission: Mission; work: Work }) {
  if (!work.solution && !work.hints) return null;
  return (
    <div className="lesson-supporting rounded-lg border border-hairline bg-surface-2/50 px-3 py-2 text-foreground/85 @min-[820px]/lab:text-sm/[1.4rem]">
      <p className="text-xs font-semibold text-muted-foreground">
        {work.solution ? "Solution" : `Hint ${work.hints} of ${mission.hints.length}`}
      </p>
      {work.solution ? (
        <pre className="mt-1 whitespace-pre-wrap break-words font-mono text-[12px] leading-5">
          {mission.solution.join("\n")}
        </pre>
      ) : (
        <Text>{mission.hints[work.hints - 1]}</Text>
      )}
    </div>
  );
}

function Message({
  tone,
  title,
  action,
  children,
}: {
  tone: "good" | "warn";
  title: string;
  action: React.ReactNode;
  children: React.ReactNode;
}) {
  const good = tone === "good";
  const Icon = good ? CheckCircle2 : TriangleAlert;
  return (
    <div
      role="status"
      className={`flex gap-3 rounded-lg border p-3 ${good ? "border-mint/40 bg-mint/10" : "border-amber/40 bg-amber/10"}`}
    >
      <Icon className={`mt-0.5 size-5 shrink-0 ${good ? "text-mint" : "text-amber"}`} />
      <div className="lesson-supporting min-w-0 flex-1 text-foreground/90 @min-[820px]/lab:text-sm/[1.4rem]">
        <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
          <p className="font-semibold">{title}</p>
          {action}
        </div>
        {children}
      </div>
    </div>
  );
}

function Terminal({
  branch,
  entries,
  onSubmit,
}: {
  branch: boolean;
  entries: Entry[];
  onSubmit: (lines: string[]) => void;
}) {
  const [text, setText] = useState("");
  const [back, setBack] = useState(0);
  const screen = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (screen.current) screen.current.scrollTop = screen.current.scrollHeight;
  }, [entries]);

  const typed = entries.filter((e) => e.line && !e.edit).map((e) => e.line);
  const recall = (to: number) => {
    const next = Math.max(0, Math.min(typed.length, to));
    setBack(next);
    setText(next ? typed[typed.length - next] : "");
  };
  const send = (lines: string[]) => {
    onSubmit(lines);
    setText("");
    setBack(0);
  };

  return (
    <div className="flex h-56 flex-col @min-[820px]/lab:h-auto @min-[820px]/lab:min-h-0 @min-[820px]/lab:flex-1 overflow-hidden rounded-xl border border-white/10 bg-slate-950 shadow-lg focus-within:border-emerald-400/50">
      <div className="border-b border-white/10 bg-slate-900 flex justify-between gap-3 px-3 py-1.5 font-mono text-[11px] text-slate-300">
        <span>{branch ? "etl-project (main)" : "etl-project"}</span>
        <span className="truncate font-sans text-slate-400">Runs in your browser only</span>
      </div>
      <div
        ref={screen}
        onClick={() =>
          !window.getSelection()?.toString() && input.current?.focus({ preventScroll: true })
        }
        className="min-h-0 flex-1 overflow-auto p-3 font-mono text-[12px] leading-5 text-slate-200"
      >
        {entries.map((entry, i) =>
          entry.hidden ? null : entry.edit ? (
            <div key={i} className="text-slate-400">
              # you {entry.line}
            </div>
          ) : (
            <div key={i}>
              <div className="whitespace-pre-wrap break-words text-white">
                <span className="text-emerald-400">$ </span>
                {entry.line}
              </div>
              {entry.out.map((line, j) => (
                <div
                  key={j}
                  className={`min-h-5 whitespace-pre-wrap break-words ${entry.ok ? "" : "text-amber-200"}`}
                >
                  {line}
                </div>
              ))}
            </div>
          ),
        )}
        <form
          className="flex"
          onSubmit={(e) => {
            e.preventDefault();
            if (text.trim()) send([text]);
          }}
        >
          <span className="text-emerald-400">$&nbsp;</span>
          <input
            ref={input}
            value={text}
            maxLength={LIMITS.command}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
              e.preventDefault();
              recall(back + (e.key === "ArrowUp" ? 1 : -1));
            }}
            onPaste={(e) => {
              // A pasted block runs line by line, as it does in a terminal.
              const lines = e.clipboardData.getData("text").trim().split(/\r?\n/).slice(0, 50);
              if (lines.length < 2) return;
              e.preventDefault();
              send([text + lines[0], ...lines.slice(1)]);
            }}
            aria-label="Git command"
            placeholder={entries.length ? "" : "git status"}
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            className="min-w-0 flex-1 bg-transparent text-white caret-emerald-400 outline-none placeholder:text-slate-600"
          />
        </form>
      </div>
    </div>
  );
}
