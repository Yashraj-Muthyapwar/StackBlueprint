import { EMPTY, FOLDER, head, headFiles, run, type Commit, type Repo } from "./engine.ts";

/** A command that worked, with what it printed. */
export type Step = { line: string; out: readonly string[] };
/** `from` is the repository at the start of the mission. */
type Goal = { text: string; done: (repo: Repo, from: Repo, steps: readonly Step[]) => boolean };

export type Mission = {
  id: string;
  name: string;
  story: string;
  /** Commands that prepare the repository. The learner does not see them. */
  setup: string[];
  /** The mission starts in a normal folder, without a repository. */
  folder?: true;
  goals: Goal[];
  /** Names a mistake that is best taken back, or null while the learner is on a good path. */
  coach: (repo: Repo, from: Repo) => string | null;
  hints: string[];
  solution: string[];
  success: string;
};

/** The learner can add lines of their own, so this looks for the two edits and not for equal files. */
const hasBothEdits = (content = "") =>
  content.includes("drop_empty()") && content.includes("drop_repeats()");
const write = (file: string, lines: string[]) =>
  `printf "${lines.map((l) => `${l}\\n`).join("")}" > ${file}`;

const newCommits = (repo: Repo, from: Repo) => repo.commits.slice(from.commits.length);
/** The files that a commit changed, compared with the commit before it. */
function changedBy(repo: Repo, commit: Commit) {
  const before = repo.commits[repo.commits.indexOf(commit) - 1]?.files ?? {};
  return Object.keys({ ...before, ...commit.files }).filter((n) => before[n] !== commit.files[n]);
}
const onlyChanges = (repo: Repo, from: Repo, file: string) =>
  newCommits(repo, from).some((c) => changedBy(repo, c).join() === file);

const printed = (steps: readonly Step[], row: string) => steps.some((s) => s.out.includes(row));
/** The newest command was the short status, and it printed nothing: every file is clean. */
const cleanStatus = (steps: readonly Step[]) =>
  /^git status (-s|--short)$/.test(steps.at(-1)?.line ?? "") && !steps.at(-1)?.out.length;

/* Lesson 1.5 */

const REPOSITORY: readonly Mission[] = [
  {
    id: "create-repository",
    name: "Create a repository",
    story:
      "This folder has one file and no history. Turn it into a Git repository, and find the place where Git keeps its data.",
    folder: true,
    setup: [write("notes.txt", ["Sales project"])],
    goals: [
      { text: "The folder is a Git repository", done: (repo) => !repo.plain },
      {
        text: "You listed the hidden `.git` folder",
        done: (_, __, steps) => printed(steps, ".git"),
      },
      {
        text: "`git status` shows that there are no commits yet",
        done: (_, __, steps) => printed(steps, "No commits yet"),
      },
    ],
    coach: () => null,
    hints: [
      "Run `git status` first. The error tells you that this is not a repository yet.",
      "`git init` creates the repository in the current folder.",
      "A name that starts with a dot is hidden. `ls -a` lists hidden names too. Then run `git status`.",
    ],
    solution: ["git init", "ls -a", "git status"],
    success:
      "Git added the `.git` folder and nothing else. `notes.txt` is not in the history until you commit it.",
  },
];

/* Lesson 1.7 */

const LIFECYCLE: readonly Mission[] = [
  {
    id: "new-file",
    name: "From new to clean",
    story:
      "`lifecycle.py` is a new file. Take it from untracked to staged to clean, and read its status code on the way.",
    setup: [write("lifecycle.py", ["print(1)"])],
    goals: [
      {
        text: "`git status --short` showed `A` for the staged file",
        done: (_, __, steps) => printed(steps, "A  lifecycle.py"),
      },
      {
        text: "The file is in a commit, and `git status --short` then prints nothing",
        done: (repo, _, steps) =>
          headFiles(repo)["lifecycle.py"] !== undefined && cleanStatus(steps),
      },
    ],
    coach: (repo, _) =>
      repo.commits.length && headFiles(repo)["lifecycle.py"] === undefined
        ? "The commit does not have `lifecycle.py`. Undo, and stage that file first."
        : null,
    hints: [
      "Run `git status --short` now. `??` means that the file is untracked.",
      "Stage the file with `git add lifecycle.py`. Then look at the status before you commit.",
      'After `git commit -m "your message"`, run `git status --short` again. A clean file is not listed.',
    ],
    solution: [
      "git add lifecycle.py",
      "git status --short",
      'git commit -m "feat: add lifecycle example"',
      "git status --short",
    ],
    success:
      "`??` became `A`, and then the file left the list. A clean file has three equal copies.",
  },
  {
    id: "two-letters",
    name: "Two states at once",
    story:
      "`lifecycle.py` is clean. Give it a staged change and an unstaged change at the same time, so that its status is `MM`.",
    setup: [
      write("lifecycle.py", ["print(1)"]),
      'git add lifecycle.py && git commit -m "feat: add lifecycle example"',
    ],
    goals: [
      {
        text: "The three copies of `lifecycle.py` are all different",
        done: (repo) => {
          const copies = [repo.work, repo.index, headFiles(repo)].map((f) => f["lifecycle.py"]);
          return !copies.includes(undefined as never) && new Set(copies).size === 3;
        },
      },
      {
        text: "`git status --short` showed `MM`",
        done: (_, __, steps) => printed(steps, "MM lifecycle.py"),
      },
    ],
    coach: (repo, from) =>
      newCommits(repo, from).length
        ? "A commit makes the staged copy and the committed copy equal again. Undo, and leave the change staged."
        : null,
    hints: [
      'Change the file with the Edit button, or with `echo "print(2)" >> lifecycle.py`.',
      "Stage the first edit. Then edit the file again, and do not stage the second edit.",
      "Run `git status --short`. The first `M` is the staged edit and the second `M` is the new one.",
    ],
    solution: [
      'echo "print(2)" >> lifecycle.py',
      "git add lifecycle.py",
      'echo "print(3)" >> lifecycle.py',
      "git status --short",
    ],
    success:
      "The first column compares the staged copy with the commit. The second compares your file with the staged copy.",
  },
  {
    id: "all-clean",
    name: "Clean up three files",
    story:
      "Three files are in three different states. Read the short status, and then record every change in one commit.",
    setup: [
      write("clean.py", ["clean()"]),
      write("load.py", ["load()"]),
      'git add . && git commit -m "feat: add load and clean"',
      write("clean.py", ["clean(rows)"]),
      "git add clean.py",
      write("load.py", ["load(rows)"]),
      write("test.py", ["check(rows)"]),
    ],
    goals: [
      {
        text: "One new commit has the newest copy of all three files",
        done: (repo, from) =>
          newCommits(repo, from).length === 1 &&
          Object.entries(from.work).every(([name, text]) => headFiles(repo)[name] === text),
      },
      {
        text: "`git status --short` prints nothing",
        done: (repo, from, steps) => newCommits(repo, from).length > 0 && cleanStatus(steps),
      },
    ],
    coach: (repo, from) =>
      newCommits(repo, from).length &&
      Object.entries(from.work).some(([n, text]) => newCommits(repo, from)[0].files[n] !== text)
        ? "The first new commit does not have all three changes. Undo, and stage every file before you commit."
        : null,
    hints: [
      "`git status --short` shows `M` in the first column, `M` in the second column, and `??`.",
      "One of the changes is staged already. Stage the other two files.",
      "`git add .` stages every change in the folder, and new files too.",
    ],
    solution: [
      "git status --short",
      "git add .",
      'git commit -m "feat: clean and check the rows"',
      "git status --short",
    ],
    success:
      "Modified, staged and untracked files all become clean when a commit has their newest copy.",
  },
];

/* Lesson 1.8 */

const HISTORY = [
  write("extract.py", ["limit = 100"]),
  'git add . && git commit -m "feat: add extract"',
  write("extract.py", ["limit = 10"]),
  'git add . && git commit -m "chore: tidy up"',
  write("README.md", ["Sales project"]),
  'git add . && git commit -m "docs: add README"',
];

/** IDs in the lab are always the same, so the solution can show the real one. */
const CHANGE = HISTORY.reduce((repo, line) => run(repo, line).repo, EMPTY).commits[1].id;

const COMMITS: readonly Mission[] = [
  {
    id: "full-id",
    name: "Find the full ID",
    story:
      "This project has three commits. List them, and then print the full ID of the newest one.",
    setup: HISTORY,
    goals: [
      {
        text: "`git log --oneline` listed the commits",
        done: (_, __, steps) => steps.some((s) => s.line === "git log --oneline"),
      },
      {
        text: "`git rev-parse` printed the full ID of the newest commit",
        done: (repo, _, steps) =>
          steps.some((s) => s.line.startsWith("git rev-parse ") && s.out[0] === head(repo)?.id),
      },
    ],
    coach: () => null,
    hints: [
      "`git log --oneline` prints one line for each commit, and the newest is first.",
      "`HEAD` names the newest commit on your branch here.",
      "Run `git rev-parse HEAD`. Compare its first seven characters with the list.",
    ],
    solution: ["git log --oneline", "git rev-parse HEAD"],
    success:
      "The short ID is the start of the full ID. Git accepts it while it names only one object.",
  },
  {
    id: "find-change",
    name: "Find the change",
    story:
      "The pipeline now reads only 10 rows. An older commit changed `limit` in `extract.py`, and its message does not say so. Open that commit.",
    setup: HISTORY,
    goals: [
      {
        text: "`git show` displayed the commit that changed `limit` to 10",
        done: (_, __, steps) =>
          steps.some((s) => s.line.startsWith("git show ") && s.out[0] === `commit ${CHANGE}`),
      },
    ],
    coach: () => null,
    hints: [
      "Look at the version numbers in the history. In which commit does `extract.py` become `v2`?",
      "`git log --oneline` gives you the short ID of each commit.",
      "Run `git show` with that short ID, such as `git show 1a2b3c4`. Use the ID from your own list.",
    ],
    solution: ["git log --oneline", `git show ${CHANGE.slice(0, 7)}`],
    success:
      "The commit ID took you to the exact change. A clear message would have made it easier to find.",
  },
];

/* Lesson 1.6 */

const PLACES: readonly Mission[] = [
  {
    id: "one-file",
    name: "Commit one file",
    story:
      "`README.md` is ready. `pipeline.py` is not finished. Record the README and leave the pipeline out of the history.",
    setup: [
      write("README.md", ["Training project"]),
      write("pipeline.py", ['read(\\"sales.csv\\")', "# to do: clean"]),
    ],
    goals: [
      {
        text: "`README.md` is in a commit",
        done: (repo) => headFiles(repo)["README.md"] !== undefined,
      },
      {
        text: "`pipeline.py` is in no commit, and it is still in the working tree",
        done: (repo) =>
          repo.commits.length > 0 &&
          repo.work["pipeline.py"] !== undefined &&
          repo.commits.every((c) => c.files["pipeline.py"] === undefined),
      },
    ],
    coach: (repo) =>
      repo.commits.some((c) => c.files["pipeline.py"] !== undefined)
        ? "`pipeline.py` is in the commit too. A commit records everything in the staging area, and both files were there. Undo, and stage only `README.md`."
        : null,
    hints: [
      "Run `git status` first. It lists the files that Git does not track yet.",
      "`git add` takes a file name, so you can choose one file.",
      'Stage the README with `git add README.md`. Then record it with `git commit -m "your message"`.',
    ],
    solution: ["git add README.md", 'git commit -m "docs: add project README"'],
    success:
      "The commit has the README only. `pipeline.py` was never staged, so Git left it in the working tree.",
  },
  {
    id: "stage-again",
    name: "Edit after staging",
    story:
      "You staged a fix in `pipeline.py`. Then you edited the file again. Record both edits in one commit.",
    setup: [
      write("pipeline.py", ["load()", "save()"]),
      'git add pipeline.py && git commit -m "feat: add sales pipeline"',
      write("pipeline.py", ["load()", "drop_empty()", "save()"]),
      "git add pipeline.py",
      write("pipeline.py", ["load()", "drop_empty()", "drop_repeats()", "save()"]),
    ],
    goals: [
      {
        text: "One new commit contains both edits of `pipeline.py`",
        done: (repo, from) =>
          newCommits(repo, from).length === 1 && hasBothEdits(headFiles(repo)["pipeline.py"]),
      },
    ],
    coach: (repo, from) => {
      const made = newCommits(repo, from);
      if (made.length && !hasBothEdits(made[0].files["pipeline.py"]))
        return "The commit does not have your second edit. It recorded the staged copy, and that copy was older than your file. Undo, and update the staged copy first.";
      if (!made.length && ![repo.work, repo.index].some((f) => hasBothEdits(f["pipeline.py"])))
        return "Your second edit is no longer in the working tree. Undo to get it back.";
      return null;
    },
    hints: [
      "Compare the three copies in the picture. Each one has a different version number.",
      "`git diff` shows what the staged copy does not have yet.",
      "Run `git add pipeline.py` again to replace the staged copy. Then commit.",
    ],
    solution: ["git add pipeline.py", 'git commit -m "fix: clean the sales rows"'],
    success:
      "`git add` copies the file as it is at that moment. After another edit, you stage it again.",
  },
  {
    id: "two-commits",
    name: "Two changes, two commits",
    story:
      "You fixed a bug in `extract.py` and added a total to `report.py`. Your team reviews these separately. Make one commit for each change.",
    setup: [
      write("extract.py", ['read(\\"sale.csv\\")']),
      write("report.py", ["show(rows)"]),
      'git add . && git commit -m "feat: add extract and report"',
      write("extract.py", ['read(\\"sales.csv\\")']),
      write("report.py", ["show(rows)", "show(total(rows))"]),
    ],
    goals: [
      {
        text: "One commit changes only `extract.py`",
        done: (repo, from) => onlyChanges(repo, from, "extract.py"),
      },
      {
        text: "Another commit changes only `report.py`",
        done: (repo, from) => onlyChanges(repo, from, "report.py"),
      },
    ],
    coach: (repo, from) =>
      newCommits(repo, from).some((c) => changedBy(repo, c).length > 1)
        ? "One commit changed both files, so a reviewer cannot look at them separately. Undo, and stage one file at a time."
        : null,
    hints: [
      "Each commit needs its own `git add` before it.",
      "Stage `extract.py` and commit. The change in `report.py` waits in the working tree.",
      "Then stage `report.py` and commit again. The order of the two commits does not matter.",
    ],
    solution: [
      "git add extract.py",
      'git commit -m "fix: read the correct sales file"',
      "git add report.py",
      'git commit -m "feat: show the sales total"',
    ],
    success: "Two small commits, each with one purpose. Run `git log` to see them in the history.",
  },
];

export const MISSIONS: readonly Mission[] = [...REPOSITORY, ...PLACES, ...LIFECYCLE, ...COMMITS];

export const start = (mission: Mission): Repo =>
  mission.setup.reduce((repo, line) => run(repo, line).repo, mission.folder ? FOLDER : EMPTY);
