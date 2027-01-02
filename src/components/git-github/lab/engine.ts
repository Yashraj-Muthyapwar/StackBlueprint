import { countChanges, diffFiles } from "./diff.ts";
import { AUTHOR, commitId, sortedNames, type Files } from "./objects.ts";

/*
 * A small Git for the practice lab. It keeps the three places of a file (working tree, index and
 * commits) and answers the commands that the lessons teach. A command or option that it does not
 * know changes nothing and says so. It must never answer with something that real Git would not do:
 * `npm run test:git-lab` runs the same commands here and in real Git and compares the results.
 */

export type Commit = {
  id: string;
  message: string;
  time: number;
  files: Files;
};
export type Repo = {
  work: Files;
  index: Files;
  commits: readonly Commit[];
  /** A normal folder, before `git init`. */
  plain?: true;
};
export type Result = {
  repo: Repo;
  out: string[];
  /** False when the command failed, as a non-zero exit code does. */
  ok: boolean;
  clear?: boolean;
};

export const EMPTY: Repo = { work: {}, index: {}, commits: [] };
export const FOLDER: Repo = { ...EMPTY, plain: true };
const PATH = "/home/learner/etl-project";

/** Far above what a mission needs. They stop a large paste from freezing the page. */
export const LIMITS = { command: 2000, file: 10_000, lines: 300, files: 20 };
/** Says which limit the files pass, or null. */
export function tooLarge(files: Files): string | null {
  const all = Object.entries(files);
  if (all.length > LIMITS.files) return `The lab holds at most ${LIMITS.files} files.`;
  const big = all.find(
    ([, text]) => text.length > LIMITS.file || text.split("\n").length > LIMITS.lines,
  );
  return big ? `${big[0]} is too large for the lab.` : null;
}

/**
 * Reads a file whose name the learner typed. `files[name]` would also find what every object
 * inherits, so a name such as "constructor" would return a function.
 */
const read = (files: Files, name: string): string | undefined =>
  Object.hasOwn(files, name) ? files[name] : undefined;
/** Commits are one minute apart, so the same commands always give the same IDs. */
const START = Date.UTC(2026, 0, 5, 9, 0) / 1000;

export const head = (repo: Repo): Commit | undefined => repo.commits.at(-1);
export const headFiles = (repo: Repo): Files => head(repo)?.files ?? {};
export const shortId = (commit: Commit) => commit.id.slice(0, 7);

const without = (files: Files, names: string[]): Files =>
  Object.fromEntries(Object.entries(files).filter(([name]) => !names.includes(name)));

const say = (repo: Repo, ...out: string[]): Result => ({ repo, out, ok: true });
const fail = (repo: Repo, ...out: string[]): Result => ({ repo, out, ok: false });
const notHere = (repo: Repo, what: string) =>
  fail(repo, `This lab does not support ${what}. Type "help" to see the commands that work here.`);

/* Reading the command line */

type Word = { text: string; quoted: boolean };

/** Splits a line into words the way a shell does, for plain words, quotes, >, >> and &&. */
function split(line: string): Word[] | string {
  const words: Word[] = [];
  let word: Word | null = null;
  let quote = "";
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quote) {
      if (c === quote) quote = "";
      else if (c === "\\" && quote === '"' && '"\\$`'.includes(line[i + 1] ?? " "))
        word!.text += line[++i];
      else word!.text += c;
    } else if (c === '"' || c === "'") {
      quote = c;
      word ??= { text: "", quoted: true };
      word.quoted = true;
    } else if (/\s/.test(c)) {
      if (word) words.push(word);
      word = null;
    } else if (c === "#" && !word) {
      break;
    } else if (c === ">" || (c === "&" && line[i + 1] === "&")) {
      if (word) words.push(word);
      word = null;
      const double = line[i + 1] === c;
      words.push({ text: double ? c + c : c, quoted: false });
      if (double) i++;
    } else if ("|;<&*?$`(){}~\\".includes(c)) {
      return c;
    } else {
      word ??= { text: "", quoted: false };
      word.text += c;
    }
  }
  if (quote) return quote;
  if (word) words.push(word);
  return words;
}

export function run(repo: Repo, line: string): Result {
  if (line.length > LIMITS.command) return fail(repo, "This command is too long for the lab.");
  const result = evaluate(repo, line);
  const problem = tooLarge(result.repo.work);
  return problem ? fail(repo, problem) : result;
}

function evaluate(repo: Repo, line: string): Result {
  const words = split(line);
  if (typeof words === "string")
    return `"'`.includes(words)
      ? fail(repo, `The command has an opening ${words} without a closing ${words}.`)
      : notHere(repo, `the character ${words} outside quotes`);
  let result = say(repo);
  let rest = words;
  while (rest.length) {
    const end = rest.findIndex((w) => w.text === "&&" && !w.quoted);
    const part = end < 0 ? rest : rest.slice(0, end);
    rest = end < 0 ? [] : rest.slice(end + 1);
    if (!part.length || (end >= 0 && !rest.length))
      return fail(result.repo, ...result.out, "&& needs a command on each side.");
    const next = runOne(result.repo, part);
    result = { ...next, out: [...result.out, ...next.out] };
    if (!next.ok) break;
  }
  return result;
}

/* Shell commands */

const HELP = [
  "Git",
  "  git init                    make this folder a repository",
  "  git status                  compare the three places (-s for the short form)",
  "  git add <file>              copy a file to the staging area (. for all files)",
  '  git commit -m "message"     record the staging area as a commit',
  "  git log                     list the commits (--oneline for the short form)",
  "  git show <commit>           one commit and its changes (HEAD is the newest)",
  "  git rev-parse HEAD          the full ID of the newest commit",
  "  git diff                    working tree compared with the staging area",
  "  git diff --staged           staging area compared with the last commit",
  "  git restore --staged <file> take a change out of the staging area",
  "  git rm --cached <file>      stop tracking a file, but keep it on disk",
  "Shell",
  "  ls (-a shows hidden files)    cat <file>    touch <file>    clear",
  '  echo "text" > <file>        replace the file (>> adds a line)',
];

function runOne(repo: Repo, words: Word[]): Result {
  const at = words.findIndex((w) => !w.quoted && (w.text === ">" || w.text === ">>"));
  const args = (at < 0 ? words : words.slice(0, at)).map((w) => w.text);
  const [name, ...rest] = args;
  if (at >= 0) {
    if (name !== "echo" && name !== "printf") return notHere(repo, "> after this command");
    const target = words.slice(at + 1);
    if (target.length !== 1) return fail(repo, `Write one file name after ${words[at].text}.`);
    const file = target[0].text;
    const bad = badName(repo, file);
    if (bad) return bad;
    const text = printed(name, rest);
    if (text === null) return notHere(repo, `this form of ${name}`);
    const old = words[at].text === ">>" ? (read(repo.work, file) ?? "") : "";
    return say({ ...repo, work: { ...repo.work, [file]: old + text } });
  }
  switch (name) {
    case "git":
      return git(repo, rest);
    case "help":
      return say(repo, ...HELP);
    case "clear":
      return { ...say(repo), clear: true };
    case "pwd":
      return say(repo, PATH);
    case "echo":
    case "printf": {
      const text = printed(name, rest);
      if (text === null) return notHere(repo, `this form of ${name}`);
      return say(repo, ...text.replace(/\n$/, "").split("\n"));
    }
    case "ls":
      if (rest.length === 1 && rest[0] === "-a")
        return say(
          repo,
          ".",
          "..",
          ...sortedNames(repo.plain ? repo.work : { ...repo.work, ".git": "" }),
        );
      if (rest.length) return notHere(repo, "this form of ls");
      return say(repo, ...sortedNames(repo.work).filter((n) => !n.startsWith(".")));
    case "cat": {
      if (!rest.length) return fail(repo, "Write a file name after cat.");
      const missing = rest.find((n) => read(repo.work, n) === undefined);
      if (missing) return fail(repo, `cat: ${missing}: No such file or directory`);
      const text = rest.map((n) => repo.work[n]).join("");
      return say(repo, ...(text ? text.replace(/\n$/, "").split("\n") : []));
    }
    case "touch": {
      if (!rest.length) return fail(repo, "Write a file name after touch.");
      for (const file of rest) {
        const bad = badName(repo, file);
        if (bad) return bad;
      }
      const empty = Object.fromEntries(rest.map((n) => [n, ""]));
      return say({ ...repo, work: { ...empty, ...repo.work } });
    }
    default:
      return notHere(repo, `"${name}"`);
  }
}

function badName(repo: Repo, file: string): Result | null {
  if (!(file in {}) && /^[\w.-]{1,40}$/.test(file) && !/^(-|\.{1,2}$|\.git)/.test(file))
    return null;
  return notHere(repo, `the file name "${file}". Use letters, numbers, dots, - and _`);
}

/** The text that echo or printf writes, or null for a form that the lab does not know. */
function printed(name: string, args: string[]): string | null {
  // Shells do not agree on options and backslashes in echo, so the lab refuses them.
  if (name === "echo")
    return args[0]?.startsWith("-") || args.some((a) => a.includes("\\"))
      ? null
      : `${args.join(" ")}\n`;
  if (args.length !== 1 || args[0].includes("%") || /\\[^nt\\]/.test(args[0])) return null;
  return args[0].replace(/\\([nt\\])/g, (_, c) => (c === "n" ? "\n" : c === "t" ? "\t" : "\\"));
}

/* Git commands */

/** The commands that need a repository. */
const COMMANDS = ["status", "add", "commit", "log", "diff", "restore", "rm", "show", "rev-parse"];

function git(repo: Repo, args: string[]): Result {
  const [command, ...rest] = args;
  if (repo.plain && COMMANDS.includes(command))
    return fail(
      repo,
      command === "diff"
        ? "This folder is not a Git repository yet."
        : "fatal: not a git repository (or any of the parent directories): .git",
    );
  switch (command) {
    case undefined:
      return fail(repo, 'Write a command after git, such as "git status".');
    case "init": {
      if (rest.length) return notHere(repo, `git init ${rest.join(" ")}`);
      const { plain, ...made } = repo;
      return say(
        made,
        `${plain ? "Initialized empty" : "Reinitialized existing"} Git repository in ${PATH}/.git/`,
      );
    }
    case "show":
      return show(repo, rest);
    case "rev-parse":
      return revParse(repo, rest);
    case "status":
      if (rest.length === 0) return say(repo, ...status(repo));
      if (rest.length === 1 && ["-s", "--short"].includes(rest[0]))
        return say(repo, ...shortStatus(repo));
      return notHere(repo, `git status ${rest.join(" ")}`);
    case "add":
      return add(repo, rest);
    case "commit":
      return commit(repo, rest);
    case "log":
      return log(repo, rest);
    case "diff":
      return diff(repo, rest);
    case "restore":
      return restore(repo, rest);
    case "rm":
      return remove(repo, rest);
    default:
      return notHere(repo, `"git ${command}" yet`);
  }
}

const unknownOption = (args: string[], known: string[]) =>
  args.find((a) => a.startsWith("-") && !known.includes(a));

const untracked = (repo: Repo) => sortedNames(repo.work).filter((n) => repo.index[n] === undefined);

type Change = { name: string; kind: "new file" | "modified" | "deleted" };
const changes = (before: Files, after: Files): Change[] =>
  sortedNames({ ...before, ...after })
    .filter((n) => before[n] !== after[n])
    .map((name) => ({
      name,
      kind:
        before[name] === undefined
          ? "new file"
          : after[name] === undefined
            ? "deleted"
            : "modified",
    }));
/** Tracked files whose working copy is different from the staged copy. */
const unstaged = (repo: Repo) =>
  changes(repo.index, repo.work).filter((c) => repo.index[c.name] !== undefined);

function status(repo: Repo, committing = false): string[] {
  const first = !head(repo);
  const staged = changes(headFiles(repo), repo.index);
  const edited = unstaged(repo);
  const fresh = untracked(repo);
  const row = (c: Change) => `\t${`${c.kind}:`.padEnd(12)}${c.name}`;
  const out = ["On branch main"];
  if (first) out.push("", committing ? "Initial commit" : "No commits yet", "");
  if (staged.length)
    out.push(
      "Changes to be committed:",
      `  (use "git ${first ? "rm --cached" : "restore --staged"} <file>..." to unstage)`,
      ...staged.map(row),
      "",
    );
  if (edited.length)
    out.push(
      "Changes not staged for commit:",
      '  (use "git add <file>..." to update what will be committed)',
      '  (use "git restore <file>..." to discard changes in working directory)',
      ...edited.map(row),
      "",
    );
  if (fresh.length)
    out.push(
      "Untracked files:",
      '  (use "git add <file>..." to include in what will be committed)',
      ...fresh.map((n) => `\t${n}`),
      "",
    );
  if (!staged.length) {
    if (edited.length)
      out.push('no changes added to commit (use "git add" and/or "git commit -a")');
    else if (fresh.length)
      out.push('nothing added to commit but untracked files present (use "git add" to track)');
    else if (first) out.push('nothing to commit (create/copy files and use "git add" to track)');
    else out.push("nothing to commit, working tree clean");
  }
  return out;
}

function shortStatus(repo: Repo): string[] {
  const letter = { "new file": "A", modified: "M", deleted: "D" };
  const staged = new Map(changes(headFiles(repo), repo.index).map((c) => [c.name, letter[c.kind]]));
  const edited = new Map(unstaged(repo).map((c) => [c.name, letter[c.kind]]));
  const names = [...new Set([...staged.keys(), ...edited.keys()])].sort();
  return [
    ...names.map((n) => `${staged.get(n) ?? " "}${edited.get(n) ?? " "} ${n}`),
    ...untracked(repo).map((n) => `?? ${n}`),
  ];
}

const clean = (path: string) => path.replace(/^\.\//, "");

function add(repo: Repo, args: string[]): Result {
  const option = unknownOption(args, ["-A", "--all"]);
  if (option) return notHere(repo, `git add ${option}`);
  const all = args.some((a) => a === "." || a.startsWith("-"));
  const names = args.filter((a) => !a.startsWith("-") && a !== ".").map(clean);
  if (!args.length)
    return say(
      repo,
      "Nothing specified, nothing added.",
      "hint: Maybe you wanted to say 'git add .'?",
      'hint: Disable this message with "git config set advice.addEmptyPathspec false"',
    );
  const missing = names.find(
    (n) => read(repo.work, n) === undefined && read(repo.index, n) === undefined,
  );
  if (missing !== undefined)
    return fail(repo, `fatal: pathspec '${missing}' did not match any files`);
  const chosen = all ? Object.keys(repo.work) : names;
  const copied = Object.fromEntries(chosen.map((n) => [n, repo.work[n]]));
  return say({ ...repo, index: { ...repo.index, ...copied } });
}

function commit(repo: Repo, args: string[]): Result {
  const messages: string[] = [];
  let all = false;
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "-a" || a === "--all") all = true;
    else if (a === "-m" || a === "-am" || a === "--message") {
      all ||= a === "-am";
      if (args[i + 1] === undefined)
        return fail(repo, `Write a message in quotes after ${a}, such as ${a} "docs: add README".`);
      messages.push(args[++i]);
    } else if (a.startsWith("-")) return notHere(repo, `git commit ${a}`);
    else if (messages.length)
      return fail(
        repo,
        `error: pathspec '${a}' did not match any file(s) known to git`,
        "Put the whole message in quotes.",
      );
    else return notHere(repo, "file names after git commit. Use git add first");
  }
  if (!messages.length)
    return fail(
      repo,
      "Without -m, Git opens a text editor for the message.",
      'In this lab, write the message in the command: git commit -m "your message"',
    );
  const tracked = Object.keys(repo.index);
  const index = all
    ? {
        ...repo.index,
        ...Object.fromEntries(
          tracked.flatMap((n) => (repo.work[n] === undefined ? [] : [[n, repo.work[n]]])),
        ),
      }
    : repo.index;
  const next = { ...repo, index };
  const list = changes(headFiles(repo), index);
  if (!list.length) return fail(repo, ...status(next, true));
  const message = messages
    .map((m) => m.trim())
    .filter(Boolean)
    .join("\n\n");
  if (!message) return fail(repo, "Aborting commit due to empty commit message.");

  const parent = head(repo);
  const time = START + repo.commits.length * 60;
  const made: Commit = {
    id: commitId(index, parent?.id ?? null, message, time),
    message,
    time,
    files: index,
  };
  const totals = list.map((c) => countChanges(headFiles(repo)[c.name] ?? "", index[c.name] ?? ""));
  const added = totals.reduce((sum, t) => sum + t.added, 0);
  const removed = totals.reduce((sum, t) => sum + t.removed, 0);
  const count = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
  const summary = [`${count(list.length, "file")} changed`];
  if (added || !removed) summary.push(`${count(added, "insertion")}(+)`);
  if (removed || !added) summary.push(`${count(removed, "deletion")}(-)`);
  return say(
    { ...next, commits: [...repo.commits, made] },
    `[main ${parent ? "" : "(root-commit) "}${shortId(made)}] ${message.split("\n")[0]}`,
    ` ${summary.join(", ")}`,
    ...list
      .filter((c) => c.kind !== "modified")
      .map((c) => ` ${c.kind === "deleted" ? "delete" : "create"} mode 100644 ${c.name}`),
  );
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
function dateText(time: number) {
  const d = new Date(time * 1000);
  const two = (n: number) => String(n).padStart(2, "0");
  const clock = [d.getUTCHours(), d.getUTCMinutes(), d.getUTCSeconds()].map(two).join(":");
  return `${DAYS[d.getUTCDay()]} ${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()} ${clock} ${d.getUTCFullYear()} +0000`;
}

const describe = (c: Commit, ref: string) => [
  `commit ${c.id}${ref}`,
  `Author: ${AUTHOR}`,
  `Date:   ${dateText(c.time)}`,
  "",
  ...c.message.split("\n").map((line) => `    ${line}`),
];

/** The commit that HEAD, main or the start of an ID names. Git needs four characters or more. */
function find(repo: Repo, name: string): Commit | undefined {
  if (name === "HEAD" || name === "main") return head(repo);
  if (!/^[0-9a-f]{4,40}$/i.test(name)) return undefined;
  const hits = repo.commits.filter((c) => c.id.startsWith(name.toLowerCase()));
  return hits.length === 1 ? hits[0] : undefined;
}
const unknownRevision = (name: string) => [
  `fatal: ambiguous argument '${name}': unknown revision or path not in the working tree.`,
  "Use '--' to separate paths from revisions, like this:",
  "'git <command> [<revision>...] -- [<file>...]'",
];

function show(repo: Repo, args: string[]): Result {
  const name = args[0] ?? "HEAD";
  if (args.length > 1 || /^-|[~^@:]/.test(name) || read(repo.work, name) !== undefined)
    return notHere(repo, `git show ${args.join(" ")}`);
  if (!args.length && !head(repo))
    return fail(repo, "fatal: your current branch 'main' does not have any commits yet");
  const commit = find(repo, name);
  if (!commit) return fail(repo, ...unknownRevision(name));
  const before = repo.commits[repo.commits.indexOf(commit) - 1];
  const ref = commit === head(repo) ? " (HEAD -> main)" : "";
  return say(repo, ...describe(commit, ref), "", ...diffFiles(before?.files ?? {}, commit.files));
}

function revParse(repo: Repo, args: string[]): Result {
  const [name] = args;
  if (args.length !== 1 || /^-|[~^@:]/.test(name) || read(repo.work, name) !== undefined)
    return notHere(repo, `git rev-parse ${args.join(" ")}`);
  const commit = find(repo, name);
  return commit ? say(repo, commit.id) : fail(repo, name, ...unknownRevision(name));
}

function log(repo: Repo, args: string[]): Result {
  const option = args.find((a) => a !== "--oneline");
  if (option) return notHere(repo, `git log ${option}`);
  if (!head(repo))
    return fail(repo, "fatal: your current branch 'main' does not have any commits yet");
  const newest = [...repo.commits].reverse();
  const ref = (i: number) => (i === 0 ? " (HEAD -> main)" : "");
  if (args.length)
    return say(repo, ...newest.map((c, i) => `${shortId(c)}${ref(i)} ${c.message.split("\n")[0]}`));
  return say(repo, ...newest.flatMap((c, i) => [...(i ? [""] : []), ...describe(c, ref(i))]));
}

function diff(repo: Repo, args: string[]): Result {
  const option = unknownOption(args, ["--staged", "--cached", "--"]);
  if (option) return notHere(repo, `git diff ${option}`);
  const names = args.filter((a) => !a.startsWith("-")).map(clean);
  const known = { ...repo.work, ...repo.index, ...headFiles(repo) };
  const missing = names.find((n) => read(known, n) === undefined);
  if (missing) return notHere(repo, `"${missing}" here. It is not a file in this project`);
  const only = names.length ? names : undefined;
  if (args.includes("--staged") || args.includes("--cached"))
    return say(repo, ...diffFiles(headFiles(repo), repo.index, only));
  const tracked = without(repo.work, untracked(repo));
  return say(repo, ...diffFiles(repo.index, tracked, only));
}

function restore(repo: Repo, args: string[]): Result {
  const option = unknownOption(args, ["--staged", "-S"]);
  if (option) return notHere(repo, `git restore ${option}`);
  const staged = args.some((a) => a.startsWith("-"));
  const paths = args.filter((a) => !a.startsWith("-")).map(clean);
  if (!paths.length) return fail(repo, "fatal: you must specify path(s) to restore");
  if (staged && !head(repo)) return fail(repo, "fatal: could not resolve HEAD");
  const source = staged ? headFiles(repo) : repo.index;
  const known = staged ? { ...source, ...repo.index } : source;
  const missing = paths.find((n) => n !== "." && read(known, n) === undefined);
  if (missing)
    return fail(repo, `error: pathspec '${missing}' did not match any file(s) known to git`);
  const names = paths.includes(".") ? Object.keys(known) : paths;
  const back = Object.fromEntries(
    names.flatMap((n) => (source[n] === undefined ? [] : [[n, source[n]]])),
  );
  return staged
    ? say({ ...repo, index: { ...without(repo.index, names), ...back } })
    : say({ ...repo, work: { ...repo.work, ...back } });
}

function remove(repo: Repo, args: string[]): Result {
  const option = unknownOption(args, ["--cached"]);
  if (option) return notHere(repo, `git rm ${option}`);
  if (!args.includes("--cached"))
    return notHere(repo, "git rm without --cached, because it deletes the file from disk");
  const names = [...new Set(args.filter((a) => !a.startsWith("-")).map(clean))];
  if (!names.length)
    return fail(repo, "fatal: No pathspec was given. Which files should I remove?");
  const missing = names.find((n) => read(repo.index, n) === undefined);
  if (missing) return fail(repo, `fatal: pathspec '${missing}' did not match any files`);
  // Git stops when the staged copy exists nowhere else, because removing it would lose it.
  const only = names.filter(
    (n) => repo.index[n] !== repo.work[n] && repo.index[n] !== headFiles(repo)[n],
  );
  if (only.length)
    return fail(
      repo,
      only.length === 1
        ? "error: the following file has staged content different from both the"
        : "error: the following files have staged content different from both the",
      "file and the HEAD:",
      ...only.map((n) => `    ${n}`),
      "(use -f to force removal)",
    );
  return say(
    { ...repo, index: without(repo.index, names) },
    ...names.sort().map((n) => `rm '${n}'`),
  );
}
