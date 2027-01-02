import type { LessonContent, Section } from "../types";

export type GitSection =
  | Section
  | { kind: "git-visual"; id: "time-machine" | "pipeline-recovery"; caption: string }
  /** An analogy beside the same step in Git. */
  | {
      kind: "git-analogy";
      id: "library" | "notebook" | "camera" | "cabinet" | "tray" | "register" | "album";
      caption: string;
    }
  /** Commands or commits, step by step. */
  | {
      kind: "git-commands";
      id:
        | "offline-team"
        | "commit-to-pr"
        | "set-identity"
        | "init-repository"
        | "stage-and-commit"
        | "file-states"
        | "commit-object";
      caption: string;
    }
  /** Missions in the browser, with a simulated terminal. See `components/git-github/lab`. */
  | {
      kind: "git-lab";
      missions: readonly (
        | "create-repository"
        | "one-file"
        | "stage-again"
        | "two-commits"
        | "new-file"
        | "two-letters"
        | "all-clean"
        | "full-id"
        | "find-change"
      )[];
    }
  | { kind: "cheatsheet"; cheatsheetId: "introduction" }
  | { kind: "references"; items: { title: string; href: string }[] };

export type GitModule = {
  slug: string;
  title: string;
  blurb: string;
  /** A lesson with an empty `sections` array is not written yet. */
  lessons: (Omit<LessonContent, "sections"> & { sections: GitSection[] })[];
};
