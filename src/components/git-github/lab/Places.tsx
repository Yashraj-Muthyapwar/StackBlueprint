import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Equal, EqualNot, Pencil } from "lucide-react";

import { head, headFiles, LIMITS, shortId, type Repo } from "./engine";

/*
 * One row for each file and one column for each place. Git keeps up to three copies of a file, so
 * every copy has a version number: two copies with the same number have the same content.
 */

const TONES = [
  "border-violet/50 bg-violet/10 text-violet dark:text-violet-300",
  "border-amber/50 bg-amber/10 text-amber",
  "border-mint/50 bg-mint/10 text-mint",
  "border-rose/50 bg-rose/10 text-rose",
];

/** For each file, its different contents in the order in which they appeared. */
export type Versions = Record<string, string[]>;
export function versionsOf(repos: readonly Repo[]): Versions {
  const found: Versions = {};
  for (const repo of repos)
    for (const files of [...repo.commits.map((c) => c.files), repo.index, repo.work])
      for (const [name, content] of Object.entries(files)) {
        const list = (found[name] ??= []);
        if (!list.includes(content)) list.push(content);
      }
  return found;
}

export function VersionTag({ number }: { number: number }) {
  return (
    <span
      className={`inline-flex h-5 items-center rounded-md border px-1.5 font-mono text-[11px] font-semibold leading-none ${TONES[(number - 1) % TONES.length]}`}
    >
      v{number}
    </span>
  );
}

/** A copy shows this many lines. `compare.test.mjs` keeps the files of the missions shorter. */
const MAX_LINES = 8;

function Sheet({
  content,
  previous,
  version,
  arrives,
  where,
  onEdit,
}: {
  content: string | undefined;
  /** The copy to the left of this one. Lines that differ from the copy to the right are marked. */
  previous?: string;
  version: number;
  arrives: boolean;
  where: string;
  onEdit?: () => void;
}) {
  if (content === undefined)
    return (
      <div className="flex min-h-[74px] items-center justify-center rounded-lg border border-dashed border-hairline px-2 text-center text-[11px] text-muted-foreground">
        No copy here
      </div>
    );
  const lines = content.replace(/\n$/, "").split("\n");
  const known = previous?.split("\n");
  return (
    <motion.div
      key={version}
      initial={arrives ? { x: "-112%", opacity: 0.5 } : false}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.55, ease: [0.3, 0.8, 0.3, 1] }}
      className="relative z-10 flex min-h-[74px] min-w-0 flex-col rounded-lg border border-hairline bg-surface p-2 shadow-sm"
    >
      <div className="mb-1.5 flex h-5 items-center justify-between gap-1">
        <VersionTag number={version} />
        {onEdit ? (
          <button
            type="button"
            onClick={onEdit}
            aria-label={`Edit the ${where}`}
            className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground"
          >
            <Pencil className="size-3" /> <span className="hidden @lg:inline">Edit</span>
          </button>
        ) : null}
      </div>
      <div className="font-mono text-[10.5px] leading-[17px] text-foreground/85 @lg:text-[11.5px] @lg:leading-[18px]">
        {lines.slice(0, MAX_LINES).map((line, i) => (
          <div
            key={i}
            title={line}
            className={`flex rounded-sm px-1 ${known && line && !known.includes(line) ? "bg-amber/15" : ""}`}
          >
            <span
              aria-hidden="true"
              className="mr-1.5 hidden select-none text-muted-foreground/60 @lg:inline"
            >
              {i + 1}
            </span>
            <span className="truncate">{line || "\u00a0"}</span>
          </div>
        ))}
        {lines.length > MAX_LINES ? (
          <div className="px-1 text-muted-foreground">{lines.length - MAX_LINES} more lines</div>
        ) : null}
      </div>
    </motion.div>
  );
}

function Link({ left, right }: { left?: string; right?: string }) {
  if (left === undefined && right === undefined) return <span />;
  const same = left === right;
  const Icon = same ? Equal : EqualNot;
  return (
    <span
      role="img"
      aria-label={same ? "the same content" : "different content"}
      className={`flex size-5 items-center justify-center self-center justify-self-center rounded-full border @lg:size-6 ${
        same ? "border-mint/40 bg-mint/10 text-mint" : "border-amber/50 bg-amber/10 text-amber"
      }`}
    >
      <Icon className="size-3" />
    </span>
  );
}

const GRID =
  "grid grid-cols-[minmax(0,1fr)_1.25rem_minmax(0,1fr)_1.25rem_minmax(0,1fr)] gap-x-1 @lg:grid-cols-[minmax(0,1fr)_1.75rem_minmax(0,1fr)_1.75rem_minmax(0,1fr)] @lg:gap-x-2";

function stateOf(repo: Repo, name: string) {
  const [work, index, last] = [repo.work[name], repo.index[name], headFiles(repo)[name]];
  if (repo.plain) return "not in a repository";
  if (index === undefined) return last === undefined ? "untracked" : "removal staged";
  const words = [];
  if (index !== last) words.push("staged");
  if (work !== index) words.push("modified");
  return words.join(" + ") || "unmodified";
}

export function Places({
  repo,
  versions,
  animate,
  onSave,
}: {
  repo: Repo;
  versions: Versions;
  animate: boolean;
  onSave: (file: string, content: string) => void;
}) {
  const still = useReducedMotion() || !animate;
  const [editing, setEditing] = useState<string | null>(null);
  const commit = head(repo);
  const last = headFiles(repo);
  const names = Object.keys({ ...repo.work, ...repo.index, ...last }).sort();
  const number = (name: string, content?: string) =>
    content === undefined ? 0 : (versions[name]?.indexOf(content) ?? 0) + 1;

  return (
    <div className="@container @min-[820px]/lab:flex @min-[820px]/lab:h-full @min-[820px]/lab:flex-col">
      <div className={`${GRID} mb-2 px-2`}>
        {[
          ["Working tree", "your files"],
          ["Staging area", repo.plain ? "not created yet" : "the next commit"],
          [
            "Repository",
            commit
              ? `commit ${shortId(commit)}`
              : repo.plain
                ? "not created yet"
                : "no commits yet",
          ],
        ].map(([title, text], i) => (
          <div
            key={title}
            className={`min-w-0 ${["col-start-1", "col-start-3", "col-start-5"][i]}`}
          >
            <p className="text-[12px] font-semibold leading-4 text-foreground @lg:text-[13px]">
              {title}
            </p>
            <p className="text-[11px] leading-4 text-muted-foreground">{text}</p>
          </div>
        ))}
      </div>
      {/* The files share the height. When they do not fit, the list scrolls. */}
      <div className="grid gap-3 @min-[820px]/lab:min-h-0 @min-[820px]/lab:gap-1.5 @min-[820px]/lab:flex-1 @min-[820px]/lab:auto-rows-[minmax(min-content,1fr)] @min-[820px]/lab:overflow-y-auto">
        {names.map((name) => {
          const [work, index, saved] = [repo.work[name], repo.index[name], last[name]];
          return (
            <div key={name} className="flex flex-col rounded-xl bg-surface-2/60 p-2">
              <div className="mb-1.5 flex flex-wrap items-center gap-x-2 px-1">
                <span className="font-mono text-[12px] font-semibold text-foreground">{name}</span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {stateOf(repo, name)}
                </span>
              </div>
              <div className={`${GRID} flex-1`}>
                <Sheet
                  content={work}
                  previous={index}
                  version={number(name, work)}
                  arrives={false}
                  where={`working copy of ${name}`}
                  onEdit={() => setEditing(editing === name ? null : name)}
                />
                <Link left={work} right={index} />
                <Sheet
                  content={index}
                  previous={saved}
                  version={number(name, index)}
                  arrives={!still && index === work}
                  where={`staged copy of ${name}`}
                />
                <Link left={index} right={saved} />
                <Sheet
                  content={saved}
                  version={number(name, saved)}
                  arrives={!still}
                  where={`committed copy of ${name}`}
                />
              </div>
              {editing === name ? (
                <Editor
                  key={name}
                  name={name}
                  content={work ?? ""}
                  onCancel={() => setEditing(null)}
                  onSave={(content) => {
                    setEditing(null);
                    onSave(name, content);
                  }}
                />
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Editor({
  name,
  content,
  onSave,
  onCancel,
}: {
  name: string;
  content: string;
  onSave: (content: string) => void;
  onCancel: () => void;
}) {
  const [text, setText] = useState(content);
  const area = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    area.current?.focus({ preventScroll: true });
    area.current?.parentElement?.scrollIntoView({ block: "nearest" });
  }, []);
  const button =
    "rounded-md border border-hairline bg-surface px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-mint/40";
  return (
    <div className="mt-2 space-y-2">
      <textarea
        ref={area}
        value={text}
        maxLength={LIMITS.file}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => e.key === "Escape" && onCancel()}
        aria-label={`Content of ${name}`}
        rows={Math.min(8, Math.max(3, text.split("\n").length))}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        className="w-full resize-y rounded-lg border border-hairline bg-surface p-2 font-mono text-[12px] leading-5 text-foreground outline-none focus:border-mint/60"
      />
      <div className="flex gap-2">
        <button
          type="button"
          className={`${button} border-mint/50 bg-mint/15 text-mint`}
          onClick={() => onSave(text && !text.endsWith("\n") ? `${text}\n` : text)}
        >
          Save file
        </button>
        <button type="button" className={button} onClick={onCancel}>
          Cancel
        </button>
      </div>
    </div>
  );
}

/** The commits as the cars of a train, in the style of the track's 3D view. HEAD is in front. */
export function CommitTrain({ repo, versions }: { repo: Repo; versions: Versions }) {
  const rail = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const last = head(repo);
  useEffect(() => {
    if (rail.current) rail.current.scrollLeft = rail.current.scrollWidth;
  }, [last?.id]);
  return (
    <div>
      <p className="text-[12px] font-semibold text-foreground @lg:text-[13px]">
        History <span className="font-normal text-muted-foreground">oldest to newest</span>
      </p>
      <div
        ref={rail}
        tabIndex={0}
        role="group"
        aria-label="Commits"
        className="overflow-x-auto pb-1"
      >
        <div className="flex w-max min-w-full items-end border-b-2 border-hairline pt-2 @min-[820px]/lab:min-h-24">
          {repo.commits.map((commit) => (
            <motion.div
              key={commit.id}
              initial={reduce ? false : { opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-end"
            >
              <div className="w-44">
                <div className="rounded-lg border border-hairline bg-surface p-2">
                  <p className="font-mono text-[11px] font-semibold text-mint">{shortId(commit)}</p>
                  <p className="truncate text-[12px] text-foreground" title={commit.message}>
                    {commit.message.split("\n")[0]}
                  </p>
                  <ul className="mt-1 space-y-0.5">
                    {Object.keys(commit.files)
                      .sort()
                      .slice(0, 3)
                      .map((name) => (
                        <li key={name} className="flex items-center justify-between gap-1">
                          <span className="truncate font-mono text-[11px] text-muted-foreground">
                            {name}
                          </span>
                          <VersionTag number={versions[name].indexOf(commit.files[name]) + 1} />
                        </li>
                      ))}
                    {Object.keys(commit.files).length > 3 ? (
                      <li className="text-[11px] text-muted-foreground">
                        and {Object.keys(commit.files).length - 3} more
                      </li>
                    ) : null}
                  </ul>
                </div>
                <Wheels />
              </div>
              <span className="mb-4 h-0.5 w-3 bg-muted-foreground/60" />
            </motion.div>
          ))}
          <div className="w-32">
            <div
              className={`rounded-lg rounded-tr-3xl border p-2 ${last ? "border-mint/50 bg-mint/10" : "border-dashed border-hairline"}`}
            >
              <p className="font-mono text-[11px] font-semibold text-foreground">HEAD</p>
              <p className="font-mono text-[11px] text-muted-foreground">
                {last ? "main" : repo.plain ? "no repository yet" : "no commits yet"}
              </p>
            </div>
            <Wheels />
          </div>
        </div>
      </div>
    </div>
  );
}

function Wheels() {
  return (
    <div className="flex justify-between px-4" aria-hidden="true">
      <span className="size-2.5 rounded-full border-2 border-muted-foreground/70" />
      <span className="size-2.5 rounded-full border-2 border-muted-foreground/70" />
    </div>
  );
}
