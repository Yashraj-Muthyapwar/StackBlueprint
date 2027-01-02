import { head, headFiles, shortId, type Repo } from "./engine.ts";

const list = (names: string[]) => {
  const quoted = names.map((n) => `\`${n}\``);
  return quoted.length < 2
    ? quoted.join("")
    : `${quoted.slice(0, -1).join(", ")} and ${quoted.at(-1)}`;
};
const differ = (a: Repo["work"], b: Repo["work"]) =>
  Object.keys({ ...a, ...b })
    .filter((n) => a[n] !== b[n])
    .sort();

/** Explains in one or two sentences what a command did to the three places. */
export function narrate(before: Repo, after: Repo): string {
  if (before === after) return "Nothing moved.";
  if (before.plain && !after.plain)
    return "Git created the hidden `.git` folder, so this project now has a staging area and a history. Your files did not change.";
  if (after.commits.length > before.commits.length) {
    const recorded = differ(headFiles(before), headFiles(after));
    const left = differ(after.index, after.work);
    return `Commit ${shortId(head(after)!)} recorded the staging area. It changed ${list(recorded)}.${
      left.length
        ? ` Your working copy of ${list(left)} is not in it, because ${left.length > 1 ? "those copies were" : "that copy was"} not staged.`
        : ""
    }`;
  }
  const staged = differ(before.index, after.index);
  if (staged.length) {
    const copied = staged.filter((n) => after.index[n] === after.work[n]);
    const removed = staged.filter((n) => !copied.includes(n) && after.index[n] === undefined);
    const returned = staged.filter((n) => !copied.includes(n) && !removed.includes(n));
    return [
      copied.length &&
        `The staging area now has the same copy of ${list(copied)} as your working tree.`,
      removed.length && `${list(removed)} left the staging area. Your working copy did not change.`,
      returned.length &&
        `The staged copy of ${list(returned)} is the committed one again. Your working copy did not change.`,
    ]
      .filter(Boolean)
      .join(" ");
  }
  const edited = differ(before.work, after.work);
  if (!edited.length) return "Nothing moved. The copies were already the same.";
  const behind = edited.filter(
    (n) => after.index[n] !== undefined && after.index[n] !== after.work[n],
  );
  return `Only the working tree changed: ${list(edited)}.${
    behind.length ? ` The staged copy of ${list(behind)} is still the old one.` : ""
  }`;
}
