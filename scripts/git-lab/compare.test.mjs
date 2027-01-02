/*
 * Runs the same commands in the practice lab and in real Git, and compares the output, the exit
 * code, the working tree and the index after every command. Run it with `npm run test:git-lab`.
 */
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { promisify } from "node:util";

import { EMPTY, FOLDER, LIMITS, run } from "../../src/components/git-github/lab/engine.ts";
import { blobId } from "../../src/components/git-github/lab/objects.ts";
import { MISSIONS, start } from "../../src/components/git-github/lab/missions.ts";

const START = Date.UTC(2026, 0, 5, 9, 0) / 1000;

const MARK = "--git-lab-state--";
const execute = promisify(execFile);

function realGit() {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "git-lab-")));
  let commits = 0;
  const shell = async (line) => {
    const time = `${START + commits * 60} +0000`;
    const env = {
      PATH: process.env.PATH,
      HOME: dir,
      LC_ALL: "C",
      GIT_CONFIG_NOSYSTEM: "1",
      GIT_CONFIG_GLOBAL: "/dev/null",
      // Git prints (HEAD -> main) in a terminal, but not into a pipe.
      GIT_CONFIG_COUNT: "2",
      GIT_CONFIG_KEY_0: "log.decorate",
      GIT_CONFIG_VALUE_0: "short",
      GIT_CONFIG_KEY_1: "init.defaultBranch",
      GIT_CONFIG_VALUE_1: "main",
      GIT_AUTHOR_NAME: "Learner",
      GIT_AUTHOR_EMAIL: "learner@example.com",
      GIT_COMMITTER_NAME: "Learner",
      GIT_COMMITTER_EMAIL: "learner@example.com",
      GIT_AUTHOR_DATE: time,
      GIT_COMMITTER_DATE: time,
    };
    // One process runs the command and then prints HEAD's history and the index (as blob IDs).
    const script = `${line}
code=$?
echo; echo ${MARK}; git rev-list HEAD 2>/dev/null; echo ${MARK}; git ls-files -s 2>/dev/null
exit $code`;
    const done = await execute("/bin/sh", ["-c", script], { cwd: dir, env }).then(
      (r) => ({ ...r, ok: true }),
      (e) => {
        if (typeof e.code !== "number") throw e;
        return { stdout: e.stdout, stderr: e.stderr, ok: false };
      },
    );
    const [out, history, index] = done.stdout.split(`${MARK}\n`);
    const ids = history.split("\n").filter(Boolean);
    commits = ids.length;
    return {
      text: (out.replace(/\n$/, "") + done.stderr)
        .replaceAll(dir, "/home/learner/etl-project")
        .trimEnd(),
      ok: done.ok,
      head: ids[0] ?? "",
      index: Object.fromEntries(
        index
          .split("\n")
          .filter(Boolean)
          .map((row) => [row.split("\t")[1], row.split(" ")[1]]),
      ),
      work: Object.fromEntries(
        readdirSync(dir)
          .filter((n) => n !== ".git")
          .map((n) => [n, readFileSync(join(dir, n), "utf8")]),
      ),
    };
  };
  return {
    run: shell,
    close: () => rmSync(dir, { recursive: true, force: true }),
  };
}

async function compare(lines, { folder = false } = {}) {
  const real = realGit();
  let repo = folder ? FOLDER : EMPTY;
  try {
    if (!folder) await real.run("git init -q -b main");
    for (const line of lines) {
      const ours = run(repo, line);
      const theirs = await real.run(line);
      repo = ours.repo;
      const index = Object.fromEntries(Object.entries(repo.index).map(([n, c]) => [n, blobId(c)]));
      assert.equal(ours.out.join("\n").trimEnd(), theirs.text, `output of: ${line}`);
      assert.equal(ours.ok, theirs.ok, `exit code of: ${line}`);
      assert.deepEqual({ ...repo.work }, theirs.work, `working tree after: ${line}`);
      assert.deepEqual(index, theirs.index, `index after: ${line}`);
      assert.equal(repo.commits.at(-1)?.id ?? "", theirs.head, `HEAD after: ${line}`);
    }
  } finally {
    real.close();
  }
}

const LOOK = ["git status", "git status -s", "git diff", "git diff --staged"];
const SCRIPTS = {
  "the example of lesson 1.6": [
    ...LOOK,
    'printf "Training project\\n" > README.md',
    'printf "print(123)\\n" > pipeline.py',
    ...LOOK,
    "git add README.md",
    ...LOOK,
    'git commit -m "docs: add project README"',
    ...LOOK,
    "git log",
    "git log --oneline",
  ],
  "edit after staging": [
    "echo one > a.txt && git add a.txt && git commit -m first",
    "echo two > a.txt",
    "git add a.txt",
    "echo three >> a.txt",
    ...LOOK,
    "git commit -m second",
    ...LOOK,
    "git commit -am third",
    "git log",
    ...LOOK,
  ],
  "unstage and discard": [
    "echo one > a.txt",
    "git add a.txt",
    "git restore --staged a.txt",
    "git rm --cached a.txt",
    "git add . && git commit -m first",
    "echo two > a.txt && echo b > b.txt",
    "git add .",
    "git restore --staged a.txt",
    ...LOOK,
    "git restore a.txt",
    "git restore b.txt",
    "git restore --staged .",
    ...LOOK,
    "git restore b.txt",
    "git rm --cached a.txt",
    ...LOOK,
    "git commit -m untrack",
    ...LOOK,
  ],
  "commands that fail": [
    "git log",
    "git add",
    "git add missing.txt",
    "git commit -m nothing",
    "git restore",
    "git restore missing.txt",
    "git rm --cached",
    "git rm --cached missing.txt",
    "cat missing.txt",
    "echo one > a.txt && git add a.txt && echo two > a.txt",
    "git rm --cached a.txt",
    'git commit -m ""',
    "git add missing.txt && git commit -m never",
    "git commit -m first",
    "git add a.txt && git commit -m second",
    "git commit -m nothing",
  ],
  "diff shapes": [
    'printf "def load():\\n  a\\n  b\\n  c\\n  d\\n  e\\n  f\\n  g\\n  h\\n  i\\n  j\\n  k\\n  l\\n" > p.py',
    "touch empty.txt",
    "git add .",
    "git diff --staged",
    "git commit -m first",
    'printf "def load():\\n  A\\n  b\\n  c\\n  d\\n  e\\n  f\\n  g\\n  h\\n  i\\n  j\\n  K\\n  l" > p.py',
    "git diff",
    "echo text > empty.txt",
    "git diff",
    "git diff p.py",
    "git add . && git diff --staged && git commit -m second",
    'printf "" > p.py',
    "git diff && git commit -am empty",
    "git log --oneline",
  ],
  "messages and quotes": [
    "echo 'single' \"double\" plain > a.txt && cat a.txt",
    "git add ./a.txt",
    'git commit -m "feat: add a file" -m "A longer body."',
    "git log",
    "git log --oneline",
    "ls && cat a.txt # a comment",
  ],
};

/** The ID of a commit that the earlier commands of a script make. */
const idAfter = (...lines) => lines.reduce((r, l) => run(r, l).repo, EMPTY).commits.at(-1).id;
const FIRST = "echo one > a.txt && git add a.txt && git commit -m first";
SCRIPTS["inspect commits"] = [
  "git show",
  "git show HEAD",
  "git rev-parse HEAD",
  FIRST,
  "git show",
  "echo two > a.txt && echo b > b.txt && git add . && git commit -m second",
  "git show HEAD",
  "git show main",
  `git show ${idAfter(FIRST).slice(0, 7)}`,
  `git show ${idAfter(FIRST)}`,
  `git rev-parse ${idAfter(FIRST).slice(0, 4)}`,
  "git rev-parse HEAD",
  "git show abcdef1",
  "git show nothing",
  "git rev-parse nothing",
  "git rm --cached b.txt && git commit -m third && git show",
  "git init",
];

test("a folder before and after git init", () =>
  compare(
    [
      "ls -a",
      ...["status", "add .", "log", "commit -m x", "show", "rev-parse HEAD"].map((c) => `git ${c}`),
      "git restore a.txt",
      "git rm --cached a.txt",
      "echo one > a.txt && echo two > .env",
      "ls -a",
      "ls",
      "git init",
      "ls -a",
      "git status",
      "git add . && git commit -m first",
      "git init",
      "git log",
    ],
    { folder: true },
  ));

for (const [name, lines] of Object.entries(SCRIPTS)) test(name, () => compare(lines));

test("random commands keep the same state as real Git", async () => {
  let seed = 7;
  const pick = (list) => list[(seed = (seed * 48271) % 2147483647) % list.length];
  const files = ["a.txt", "b.txt", "c.py"];
  const round = () =>
    Array.from({ length: 25 }, () => {
      const file = pick(files);
      return pick([
        // The file name is part of the content, because Git reports equal files as a rename.
        `echo "${file} ${pick(["one", "two", "three"])}" > ${file}`,
        `echo "${file} more" >> ${file}`,
        `git add ${file}`,
        "git add .",
        'git commit -m "save"',
        'git commit -am "save all"',
        `git restore --staged ${file}`,
        `git restore ${file}`,
        `git rm --cached ${file}`,
        ...LOOK,
      ]);
    });
  const rounds = Array.from({ length: 40 }, round);
  // A few rounds at a time, each in its own folder.
  const worker = async () => {
    for (let lines = rounds.pop(); lines; lines = rounds.pop()) await compare(lines);
  };
  await Promise.all(Array.from({ length: 6 }, worker));
});

/** Plays commands in a mission, as the lab does. */
function play(mission, lines) {
  const from = start(mission);
  let repo = from;
  const steps = [];
  for (const line of lines) {
    const result = run(repo, line);
    repo = result.repo;
    if (result.ok) steps.push({ line, out: result.out });
  }
  const warned = mission.coach(repo, from) !== null;
  return { warned, solved: !warned && mission.goals.every((g) => g.done(repo, from, steps)) };
}

for (const mission of MISSIONS) {
  test(`mission "${mission.id}" can be solved, in the lab and in real Git`, async () => {
    const { solution } = mission;
    await compare([...mission.setup, ...solution], { folder: mission.folder });
    assert.deepEqual(play(mission, []), { warned: false, solved: false });
    assert.deepEqual(play(mission, solution), { warned: false, solved: true });
  });
}

test("an unknown command changes nothing and says so", () => {
  const repo = run(EMPTY, "echo one > a.txt").repo;
  for (const line of [
    "git rebase main",
    "rm a.txt",
    "git commit --amend",
    "ls | cat",
    "echo $HOME",
    'echo "open',
  ]) {
    const result = run(repo, line);
    assert.equal(result.ok, false, line);
    assert.equal(result.repo, repo, line);
    assert.ok(result.out.length, line);
  }
});

test("the missions notice mistakes, and accept extra work by the learner", () => {
  const byId = (id) => MISSIONS.find((m) => m.id === id);
  const good = { warned: false, solved: true };
  const wrong = { warned: true, solved: false };
  const open = { warned: false, solved: false };
  assert.deepEqual(play(byId("one-file"), ["git add ."]), open);
  assert.deepEqual(play(byId("one-file"), ["git add .", "git commit -m all"]), wrong);
  assert.deepEqual(play(byId("stage-again"), ["echo 'extra()' >> pipeline.py"]), open);
  assert.deepEqual(play(byId("stage-again"), ["git commit -m early"]), wrong);
  assert.deepEqual(play(byId("stage-again"), ["git restore pipeline.py"]), wrong);
  assert.deepEqual(play(byId("stage-again"), ["git commit -am both"]), good);
  assert.deepEqual(
    play(byId("stage-again"), ["echo 'extra()' >> pipeline.py", "git add .", "git commit -m more"]),
    good,
  );
  assert.deepEqual(play(byId("two-commits"), ["git commit -am both"]), wrong);
  assert.deepEqual(play(byId("create-repository"), ["ls -a", "git init", "git status"]), open);
  assert.deepEqual(play(byId("new-file"), ["git add .", "git commit -m x", "git status -s"]), open);
  assert.deepEqual(
    play(byId("two-letters"), ["echo 2 >> lifecycle.py", "git commit -am x"]),
    wrong,
  );
  assert.deepEqual(play(byId("all-clean"), ["git commit -m x"]), wrong);
  assert.deepEqual(play(byId("find-change"), ["git show HEAD"]), open);
  assert.deepEqual(
    play(byId("two-commits"), ["git add report.py && git commit -m b", "git commit -am a"]),
    good,
  );
});

/* The lab has one fixed size in every lesson. Text and files within these limits fit in it. */
for (const mission of MISSIONS) {
  test(`mission "${mission.id}" fits the size of the lab`, () => {
    const atMost = (text, limit, what) =>
      assert.ok(
        text.length <= limit,
        `${what} has ${text.length} characters, at most ${limit}: ${text}`,
      );
    atMost(mission.name, 26, "The name");
    atMost(mission.story, 170, "The story");
    atMost(mission.success, 150, "The success text");
    assert.ok(mission.goals.length <= 3, "At most 3 goals");
    for (const goal of mission.goals) atMost(goal.text, 80, "A goal");
    for (const hint of mission.hints) atMost(hint, 130, "A hint");
    assert.ok(mission.solution.length <= 6, "At most 6 commands in the solution");

    let repo = start(mission);
    for (const line of ["", ...mission.solution]) {
      if (line) repo = run(repo, line).repo;
      const files = Object.entries({ ...repo.index, ...repo.work });
      assert.ok(files.length <= 3, "At most 3 files");
      const total = files.reduce((sum, [, text]) => sum + text.trimEnd().split("\n").length, 0);
      const room = { 1: 6, 2: 10, 3: 5 }[files.length] ?? 0;
      assert.ok(total <= room, `${files.length} files have ${total} lines, at most ${room}`);
      for (const [name, content] of files) {
        atMost(name, 18, "A file name");
        const lines = content.trimEnd().split("\n");
        assert.ok(lines.length <= 6, `At most 6 lines in ${name}`);
        for (const row of lines) atMost(row, 17, `A line of ${name}`);
      }
    }
  });
}

test("names that JavaScript uses itself are not files", () => {
  const files = run(EMPTY, "echo one > a.txt && git add a.txt && git commit -m first").repo;
  for (const name of [...Object.getOwnPropertyNames(Object.prototype), "__proto__"])
    for (const repo of [EMPTY, FOLDER, files])
      for (const command of [
        "cat",
        "touch",
        "echo x >",
        "echo x >>",
        "git add",
        "git diff",
        "git restore",
        "git restore --staged",
        "git rm --cached",
        "git show",
        "git rev-parse",
      ]) {
        const result = run(repo, `${command} ${name}`);
        assert.equal(result.ok, false, `${command} ${name}`);
        assert.equal(result.repo, repo, `${command} ${name}`);
        assert.ok(result.out.every((row) => typeof row === "string" && !row.includes("[native")));
      }
  assert.equal({}.x, undefined);
});

test("very large input is refused, and random input never breaks the lab", () => {
  const big = "x".repeat(LIMITS.command - 20);
  assert.equal(run(EMPTY, "x".repeat(LIMITS.command + 1)).ok, false);
  let repo = EMPTY;
  for (let i = 0; i < 20; i++) repo = run(repo, `echo ${big} >> a.txt`).repo;
  assert.ok(repo.work["a.txt"].length <= LIMITS.file);
  for (let i = 0; i < 40; i++) repo = run(repo, `touch f${i}`).repo;
  assert.ok(Object.keys(repo.work).length <= LIMITS.files);

  let seed = 11;
  const pick = (list) => list[(seed = (seed * 48271) % 2147483647) % list.length];
  const parts = ["git", "add", "commit", "show", "diff", "-m", "-", "--", ".", "..", "/", "a.txt"];
  parts.push(
    ">",
    ">>",
    "&&",
    '"',
    "'",
    "\\",
    "$(x)",
    "`x`",
    "<b>",
    "\0",
    "\u202e",
    "%s",
    "echo",
    "cat",
  );
  parts.push(
    "printf",
    "restore",
    "--staged",
    "rm",
    "--cached",
    "HEAD",
    "log",
    "init",
    "status",
    "~",
  );
  repo = EMPTY;
  for (let i = 0; i < 20000; i++) {
    const line = Array.from({ length: 1 + (i % 6) }, () => pick(parts)).join(pick([" ", " ", ""]));
    const result = run(repo, line);
    assert.ok(
      result.out.every((row) => typeof row === "string"),
      line,
    );
    repo = i % 500 ? result.repo : EMPTY;
  }
});
