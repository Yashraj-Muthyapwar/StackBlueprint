import { useState, type ReactNode } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, Check, X } from "lucide-react";

import { Card, Chip, MONO, ROW, Snippet, TEXT } from "@/components/cheatsheet/primitives";
import { cn } from "@/lib/utils";

/** One page reference for lessons 1.1 to 1.8. */

const BOX = {
  violet: "rounded-lg border border-violet/70 bg-violet/5 p-2",
  amber: "rounded-lg border border-amber/70 bg-amber/5 p-2",
  mint: "rounded-lg border border-mint/70 bg-mint/5 p-2",
  plain: "rounded-lg border border-hairline bg-surface-2/40 p-2",
};
const LABEL = "text-[13px] font-semibold text-foreground";
const NOTE = "text-xs leading-snug text-muted-foreground";
const FOOT = cn(NOTE, "mt-2 border-t border-hairline pt-2");

const PLACES = [
  { tone: "violet", name: "Working tree", note: "The files you edit", next: "git add" },
  { tone: "amber", name: "Staging area", note: "The next snapshot", next: "git commit" },
  { tone: "mint", name: "Repository", note: "Your recorded history", next: "git push" },
  { tone: "plain", name: "Remote", note: "The history you share" },
] as const;

function Places() {
  return (
    <Card title="Where a change goes">
      <figure aria-label="git add copies a change from the working tree to the staging area. git commit records it in the repository. git push sends it to the remote.">
        <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
          {PLACES.map((place) => (
            <div key={place.name} className="contents">
              <div className={cn(BOX[place.tone], "min-w-0 flex-1 text-center")}>
                <p className={LABEL}>{place.name}</p>
                <p className={NOTE}>{place.note}</p>
              </div>
              {"next" in place && (
                <div className="flex shrink-0 items-center justify-center gap-1.5 sm:flex-col sm:gap-0.5">
                  <span className={cn(MONO, "whitespace-nowrap")}>{place.next}</span>
                  <ArrowRight
                    aria-hidden="true"
                    className="hidden size-4 text-muted-foreground sm:block"
                  />
                  <ArrowDown
                    aria-hidden="true"
                    className="size-4 text-muted-foreground sm:hidden"
                  />
                </div>
              )}
            </div>
          ))}
        </div>
        <figcaption className={cn(TEXT, "mt-3")}>
          The first three places are on your computer. You can edit, stage and commit offline.
        </figcaption>
      </figure>
    </Card>
  );
}

const STEPS = [
  { action: "Create", tree: "v1", index: "", commit: "", code: "??", says: "Untracked." },
  { action: "Stage", tree: "v1", index: "v1", commit: "", code: "A ", says: "New file, staged." },
  {
    action: "Commit",
    tree: "v1",
    index: "v1",
    commit: "v1",
    code: "",
    says: "Clean. Git does not list the file.",
  },
  {
    action: "Edit",
    tree: "v2",
    index: "v1",
    commit: "v1",
    code: " M",
    says: "Modified, not staged.",
  },
  {
    action: "Stage edit",
    tree: "v2",
    index: "v2",
    commit: "v1",
    code: "M ",
    says: "The edit is staged.",
  },
  {
    action: "Edit again",
    tree: "v3",
    index: "v2",
    commit: "v1",
    code: "MM",
    says: "A commit now records v2, not v3.",
  },
];

function StatusExplorer() {
  const [at, setAt] = useState(0);
  const step = STEPS[at];
  const places = [
    ["Working tree", step.tree, BOX.violet],
    ["Staging area", step.index, BOX.amber],
    ["Commit", step.commit, BOX.mint],
  ];
  return (
    <Card title="Try it: read the short status">
      <p className={cn(TEXT, "mb-2")}>
        Follow <span className={MONO}>app.py</span>. Select each step in order.
      </p>
      <div className="mb-3 flex flex-wrap gap-1.5">
        {STEPS.map(({ action }, i) => (
          <button
            key={action}
            type="button"
            aria-pressed={i === at}
            onClick={() => setAt(i)}
            className={cn(
              "rounded-md border px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors",
              i === at
                ? "border-mint/50 bg-mint/10 text-mint"
                : "border-hairline text-muted-foreground hover:text-foreground",
            )}
          >
            {i + 1}. {action}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2 text-center">
        {places.map(([name, version, box]) => (
          <div key={name} className={box}>
            <p className={NOTE}>{name}</p>
            <p className={cn(MONO, "mt-1")}>{version || "none"}</p>
          </div>
        ))}
      </div>
      <div className={cn(BOX.plain, "mt-2")} aria-live="polite">
        <p className={cn(MONO, "whitespace-pre")}>
          {step.code ? `${step.code} app.py` : "(no line)"}
        </p>
        <p className={cn(TEXT, "mt-1")}>{step.says}</p>
      </div>
      <p className={FOOT}>
        Column 1 compares the staging area with the commit. Column 2 compares the working tree with
        the staging area.
      </p>
    </Card>
  );
}

function Pairs({
  rows,
  tone,
}: {
  rows: readonly (readonly [string, string])[];
  tone: "mint" | "violet";
}) {
  return rows.map(([need, tool]) => (
    <div key={need} className="flex items-center justify-between gap-2 py-1">
      <span className={TEXT}>{need}</span>
      <Chip tone={tone}>{tool}</Chip>
    </div>
  ));
}

const GIT = [
  ["Record a version", "commit"],
  ["Work on a separate line", "branch"],
  ["Inspect the history", "log"],
] as const;
const GITHUB = [
  ["Review a change", "pull request"],
  ["Track work", "issue"],
  ["Run automated checks", "Actions"],
] as const;

function GitOrGitHub() {
  return (
    <Card title="Git or GitHub">
      <p className={LABEL}>Git runs on your computer</p>
      <Pairs rows={GIT} tone="mint" />
      <p className={cn(LABEL, "mt-3 border-t border-hairline pt-3")}>GitHub is a hosted service</p>
      <Pairs rows={GITHUB} tone="violet" />
      <p className={FOOT}>Git works without a GitHub account. It can use other remotes.</p>
    </Card>
  );
}

const SYSTEMS = [
  ["History", "On a server", "In each full clone"],
  ["Commit offline", "Generally no", "Yes"],
  ["Main cost", "Needs the server", "Changes may need integration"],
];

function Systems() {
  return (
    <Card title="Centralized or distributed">
      <table className="w-full text-left">
        <thead>
          <tr className={NOTE}>
            <th className="pb-2 font-medium">
              <span className="sr-only">Point</span>
            </th>
            <th className="pb-2 pr-2 font-semibold">Centralized</th>
            <th className="pb-2 font-semibold">Distributed (Git)</th>
          </tr>
        </thead>
        <tbody>
          {SYSTEMS.map(([point, central, distributed]) => (
            <tr key={point} className="border-t border-hairline/60 align-top">
              <th scope="row" className={cn(NOTE, "py-2 pr-2 font-medium")}>
                {point}
              </th>
              <td className={cn(TEXT, "py-2 pr-2")}>{central}</td>
              <td className={cn(TEXT, "py-2")}>{distributed}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className={FOOT}>A Git team can still share one central remote.</p>
    </Card>
  );
}

const ENTRIES = [
  ["objects/", "Snapshots and history data"],
  ["refs/", "References to commits"],
  ["HEAD", "Current reference or commit"],
  ["config", "Settings of this repository"],
];

function DotGit() {
  return (
    <Card title="Inside .git">
      {ENTRIES.map(([entry, meaning]) => (
        <div key={entry} className={ROW}>
          <span className={MONO}>{entry}</span>
          <span className={TEXT}>{meaning}</span>
        </div>
      ))}
      <p className={FOOT}>Do not edit or delete this directory. You can lose the history.</p>
    </Card>
  );
}

const PARTS = [
  ["Tree", "The project snapshot"],
  ["Parents", "The commits before it"],
  ["Metadata", "Names, emails and times"],
  ["Message", "Why you made the change"],
];

function CommitCard() {
  return (
    <Card title="Inside a commit">
      <figure aria-label="Commit C refers to its parent B, and B refers to its parent A.">
        <div className="mb-3 flex items-center justify-center gap-2">
          {["A", "B", "C"].map((name, i) => (
            <div key={name} className="contents">
              {i > 0 && <ArrowLeft aria-hidden="true" className="size-4 text-muted-foreground" />}
              <span className="grid size-9 place-items-center rounded-full border border-mint/70 bg-mint/5 font-mono text-[13px] font-semibold text-foreground">
                {name}
              </span>
            </div>
          ))}
        </div>
        <figcaption className={cn(NOTE, "mb-3 text-center")}>
          Each commit refers to its parent.
        </figcaption>
      </figure>
      <div className="grid grid-cols-2 gap-2">
        {PARTS.map(([part, meaning]) => (
          <div key={part} className={BOX.mint}>
            <p className={LABEL}>{part}</p>
            <p className={NOTE}>{meaning}</p>
          </div>
        ))}
      </div>
      <ArrowDown aria-hidden="true" className="mx-auto my-1 size-4 text-muted-foreground" />
      <div className={cn(BOX.plain, "text-center")}>
        <p className={LABEL}>Commit ID</p>
        <p className={NOTE}>Git calculates it from all four parts.</p>
      </div>
      <p className={FOOT}>
        SHA-1 uses 40 characters. SHA-256 uses 64. A unique short ID also works.
      </p>
    </Card>
  );
}

const SETUP = `git --version
git config --global user.name "Your Name"
git config --global user.email "YOUR_EMAIL"
git config --global user.name   # read it back`;

const RECORD = `git init
git status
git add README.md
git commit -m "docs: add project README"`;

const INSPECT = `git status --short    # state of each file
git log --oneline     # short IDs and messages
git show HEAD         # the current commit
git rev-parse HEAD    # its full ID`;

/** Dims the comment at the end of a command. */
function colour(line: string): ReactNode {
  const at = line.indexOf("#");
  if (at < 0) return line;
  return (
    <>
      {line.slice(0, at)}
      <span className="text-muted-foreground">{line.slice(at)}</span>
    </>
  );
}

function Commands() {
  return (
    <Card title="Commands to copy">
      <Snippet title="Set up Git" code={SETUP} highlight={colour} />
      <Snippet title="Start and record" code={RECORD} highlight={colour} />
      <Snippet title="Inspect" code={INSPECT} highlight={colour} />
    </Card>
  );
}

const CHECKS = [
  "Is the author name and email correct?",
  "Does the status show only the files you expect?",
  "Did you edit a file after you staged it?",
  "Do the staged changes belong together?",
  "Does the message say what changed?",
];

function BeforeCommit() {
  return (
    <Card title="Check before you commit">
      <ol className="space-y-2">
        {CHECKS.map((check, i) => (
          <li key={check} className={cn(TEXT, "flex items-start gap-2")}>
            <span className="grid size-5 shrink-0 place-items-center rounded-full border border-mint/50 bg-mint/10 font-mono text-[11px] font-semibold text-mint">
              {i + 1}
            </span>
            {check}
          </li>
        ))}
      </ol>
    </Card>
  );
}

const MISTAKES = [
  ["Saving a file records it", "You must commit it"],
  ["A commit is a backup", "Push it or copy it elsewhere"],
  ["Staging follows later edits", "Stage the file again"],
  ["A commit is only a diff", "It is a project snapshot"],
  ["The commit email is a login", "It is commit metadata"],
  ["A new email fixes old commits", "It affects future commits"],
];

function Mistakes() {
  return (
    <Card title="Common mistakes">
      <div className={ROW}>
        <span>
          <Chip tone="rose">No</Chip>
        </span>
        <span>
          <Chip tone="mint">Yes</Chip>
        </span>
      </div>
      {MISTAKES.map(([wrong, right]) => (
        <div key={wrong} className={ROW}>
          <span className={cn(NOTE, "flex items-start gap-1.5")}>
            <X aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-rose-500" />
            {wrong}
          </span>
          <span className={cn(TEXT, "flex items-start gap-1.5")}>
            <Check aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-mint" />
            {right}
          </span>
        </div>
      ))}
    </Card>
  );
}

export default function IntroductionCheatsheet() {
  return (
    <div className="min-w-0">
      <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-hairline bg-surface/40 px-3 py-2">
        <Chip tone="violet">Working tree</Chip>
        <Chip tone="amber">Staging area</Chip>
        <Chip tone="mint">Repository</Chip>
        <Chip tone="rose">Watch out</Chip>
      </div>
      <Places />
      <div className="gap-4 lg:columns-2">
        <StatusExplorer />
        <GitOrGitHub />
        <Systems />
        <DotGit />
        <CommitCard />
        <Commands />
        <BeforeCommit />
        <Mistakes />
      </div>
    </div>
  );
}
