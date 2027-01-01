import type { GateWords, PlainTheme } from "@/components/journey/types";

/** Regions match the curriculum phases in order; modules are keyed by slug. */
export const GIT_JOURNEY: PlainTheme = {
  id: "git-github",
  regions: [
    { place: "Maple Valley" },
    { place: "Junction Yard" },
    { place: "Merge City" },
    { place: "Signal Ridge" },
  ],
  destination: {
    name: "Grand Terminal",
    blurb: "Pass every final quiz to bring your whole train of commits into the last station.",
  },
  modules: {
    "introduction-to-git-and-github": {
      objectives: [
        "Explain why teams use version control, and how Git differs from GitHub",
        "Follow a file through the working tree, the staging area and the repository",
        "Describe what a commit stores and what its hash means",
      ],
    },
    "essential-git-commands": {
      objectives: [
        "Create or clone a repository and read its status",
        "Stage exact changes and write clear commits",
        "Inspect history, compare changes and ignore files",
      ],
    },
    "branching-merging-and-rebasing": {
      objectives: [
        "Explain branches and HEAD as pointers to commits",
        "Merge work and resolve conflicts with confidence",
        "Choose between merge, rebase and squash",
      ],
    },
    "remote-repositories": {
      objectives: [
        "Explain origin, upstream and tracking branches",
        "Push, fetch and pull without losing work",
        "Use force-with-lease and keep a fork up to date",
      ],
    },
    "undoing-recovering-and-git-internals": {
      objectives: [
        "Choose between restore, reset and revert",
        "Recover lost commits with the reflog",
        "Find a bad commit with bisect, and explain how Git stores objects",
      ],
    },
    "github-repositories-and-cli": {
      objectives: [
        "Set up a repository with the files that professionals expect",
        "Choose between a fork, a clone and a template",
        "Manage repositories from the terminal with GitHub CLI",
      ],
    },
    "collaboration-and-team-workflows": {
      objectives: [
        "Open, review and merge pull requests",
        "Link issues to the work that closes them",
        "Compare GitHub Flow, GitFlow and trunk-based development",
      ],
    },
    "project-management-and-open-source": {
      objectives: [
        "Plan work with GitHub Projects, labels and milestones",
        "Contribute to an open-source project from start to finish",
        "Explain InnerSource and the GitHub community tools",
      ],
    },
    "github-actions-and-ci-cd": {
      objectives: [
        "Write workflows with triggers, jobs, steps and runners",
        "Use secrets, caches and artifacts correctly",
        "Publish versioned releases and deploy with GitHub Pages",
      ],
    },
    "github-security-and-administration": {
      objectives: [
        "Protect accounts with two-factor authentication, passkeys and keys",
        "Control access with roles, teams and rulesets",
        "Catch risks with Dependabot, secret scanning and code scanning",
      ],
    },
    "modern-github-development-tools": {
      objectives: [
        "Start a ready-to-use environment with Codespaces and dev containers",
        "Work with Copilot Chat, Agent Mode and coding agents",
        "Apply Copilot plans and policies responsibly",
      ],
    },
  },
};

export const GIT_GATE: GateWords = {
  gate: "Merge Gate",
  finalGate: "Merge Gate to Grand Terminal",
};

/** Each level's station, the sentence that explains it, and the captions of its demonstration. */
type Stop = { name: string; how: string; steps: readonly (readonly [number, string])[] };

/** The times match the poses in `world/stations-git.ts` and `world/stations-github.ts`. */
const STOPS: Record<string, Stop> = {
  "introduction-to-git-and-github": {
    name: "Maple Depot",
    how: "You edit files in the working tree, choose changes in the staging area, and save them as a commit in the repository.",
    steps: [
      [0, "Edit files in the working tree"],
      [0.2, "git add stages two changes"],
      [0.5, "git commit saves one snapshot"],
      [0.7, "Stage the next change"],
      [0.84, "History grows, commit by commit"],
    ],
  },
  "essential-git-commands": {
    name: "Loading Yard",
    how: "Status shows what changed, add stages it, commit saves it, and log lists the result. Ignored files stay out.",
    steps: [
      [0, "git status: three modified files"],
      [0.2, "git add stages each file"],
      [0.54, "git commit saves the staged files"],
      [0.7, "git log shows the new commit first"],
    ],
  },
  "branching-merging-and-rebasing": {
    name: "The Junction",
    how: "A branch is a pointer that moves with new commits. A merge joins two histories with a merge commit, and a rebase replays your commits on top of main.",
    steps: [
      [0, "feature starts where main is"],
      [0.12, "feature gets two commits"],
      [0.28, "main moves on as well"],
      [0.42, "Merge: one commit joins both"],
      [0.6, "Or rebase: replay feature on main"],
      [0.9, "Fast-forward main: a straight history"],
    ],
  },
  "remote-repositories": {
    name: "Twin Stations",
    how: "Push sends your commits to the remote. Fetch updates only origin/main, and your own main moves when you merge.",
    steps: [
      [0, "Local main is two commits ahead"],
      [0.14, "git push sends them"],
      [0.43, "A teammate pushes a commit"],
      [0.6, "git fetch updates origin/main"],
      [0.82, "git merge moves your main"],
    ],
  },
  "undoing-recovering-and-git-internals": {
    name: "The Turntable",
    how: "Reset moves the branch back, the reflog still remembers where it was, and revert undoes a change with a new commit.",
    steps: [
      [0, "HEAD is on a bad commit"],
      [0.2, "git reset moves the branch back"],
      [0.42, "git reflog still lists the commits"],
      [0.62, "Reset to that entry: they return"],
      [0.82, "git revert adds a commit that undoes"],
    ],
  },
  "github-repositories-and-cli": {
    name: "Repository Hall",
    how: "A clone is a copy on your machine, a fork is your own copy on GitHub, and a template gives you the files with a new history.",
    steps: [
      [0, "One repository with its history"],
      [0.2, "Clone: a copy on your machine"],
      [0.45, "Fork: your copy on GitHub"],
      [0.6, "A fork stays linked to the original"],
      [0.72, "Template: files, with a new history"],
    ],
  },
  "collaboration-and-team-workflows": {
    name: "Review Bridge",
    how: "A pull request collects your commits, reviewers ask for changes, and the work joins main after it is approved.",
    steps: [
      [0, "A branch opens a pull request"],
      [0.2, "A reviewer requests a change"],
      [0.3, "A new commit fixes it"],
      [0.5, "Two reviewers approve"],
      [0.68, "Merged into main"],
    ],
  },
  "project-management-and-open-source": {
    name: "Dispatch Board",
    how: "Issues move from Todo to Done as the team works, and the milestone fills up as they close.",
    steps: [
      [0, "Plan the issues in Todo"],
      [0.14, "Work starts: In progress"],
      [0.4, "Merged work closes issues"],
      [0.84, "The milestone is complete"],
    ],
  },
  "github-actions-and-ci-cd": {
    name: "Signal Works",
    how: "An event starts the workflow, independent jobs run in parallel, and a job that needs others waits until they succeed.",
    steps: [
      [0, "A push triggers the workflow"],
      [0.16, "lint and test run in parallel"],
      [0.45, "build needs both, then starts"],
      [0.62, "The artifact goes to deploy"],
      [0.86, "Every job succeeded"],
    ],
  },
  "github-security-and-administration": {
    name: "The Gatehouse",
    how: "Push protection stops a secret before it reaches the repository, and branch rules let only checked work into main.",
    steps: [
      [0, "A push contains a secret"],
      [0.2, "Secret scanning finds the key"],
      [0.34, "Push protection blocks it"],
      [0.48, "A clean push passes the scan"],
      [0.66, "Branch rules check the work"],
      [0.86, "It may enter main"],
    ],
  },
  "modern-github-development-tools": {
    name: "The Workshop",
    how: "A codespace starts with your tools installed, Copilot helps while you write, and an agent can prepare a pull request that you review.",
    steps: [
      [0, "Open a codespace"],
      [0.19, "The dev container adds the tools"],
      [0.42, "Write code with Copilot"],
      [0.64, "An agent works on its own branch"],
      [0.85, "You review its pull request"],
    ],
  },
};

export const stopFor = (slug: string) => STOPS[slug]!;

/** The caption for a moment of the demonstration, from 0 to 1. */
export const demoStep = (slug: string, progress: number) =>
  stopFor(slug)
    .steps.filter(([from]) => progress >= from)
    .at(-1)?.[1] ?? "";
