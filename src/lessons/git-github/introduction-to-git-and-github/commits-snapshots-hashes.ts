import img from "@/images/git/foundations/1.8_Commits_Snapshots_and_Commit_Hashes.jpg";
import type { GitModule } from "../types";

export const commitsSnapshotsHashes: GitModule["lessons"][number] = {
  slug: "git-commits-snapshots-and-commit-hashes",
  title: "Commits, Snapshots, and Commit Hashes",
  subtitle: "What a commit contains, and where its ID comes from.",
  sections: [
    {
      kind: "prose",
      body: [
        "A **Git commit** records a project snapshot through a tree reference, along with metadata and parent references.",
        "A **commit hash** is the identifier Git calculates from the commit object contents.",
      ],
    },
    {
      kind: "image",
      src: img,
      alt: "Infographic of commits A, B and C linked by parent references, and the contents of a commit: tree, parents, metadata and the derived hash",
      caption: "Linked commits, and the contents that produce each commit ID",
    },
    {
      kind: "prose",
      heading: "1. WHY: History needs identifiable records",
      body: [
        "Reliable project history needs distinct, identifiable records.",
        "`Commit IDs` let developers inspect exact versions instead of guessing which file copy was used.",
      ],
    },
    {
      kind: "prose",
      heading: "2. INTUITION: A labelled photo in an album",
      body: [
        "A commit is like a labelled photo in an album.",
        "The photograph captures a project state, the label describes it, and its ID identifies that specific record.",
      ],
    },
    {
      kind: "git-analogy",
      id: "album",
      caption: "The photo is the snapshot, the label is the metadata, and the number is the ID",
    },
    {
      kind: "prose",
      heading: "3. HOW: How Git creates a commit",
      body: [
        "**1.** Git creates a `tree` representing the staged project snapshot.",
        "**2.** The commit object refers to that tree, parent commit(s) when present, author/committer details, timestamps and message.",
        "**3.** Git calculates a cryptographic object ID from the commit object.",
        "**4.** The branch advances to the new commit in normal attached-HEAD use. History forms a graph of linked commits.",
      ],
    },
    {
      kind: "git-commands",
      id: "commit-object",
      caption: "The commit from Lesson 1.7, built step by step",
    },
    {
      kind: "callout",
      tone: "info",
      title: "The ID covers more than the files",
      body: "A commit ID identifies the commit object, not only its files.",
    },
    {
      kind: "prose",
      heading: "4. EXAMPLE: Inspect recorded commits",
      body: [
        "A data engineer records a working pipeline, then records a validation change. Each commit has its own ID.",
        "A normal `git log` displays commits, including IDs, messages and history order.",
      ],
    },
    {
      kind: "code",
      language: "bash",
      caption: "Three ways to look at a commit",
      code: `git log --oneline
git show HEAD
git rev-parse HEAD`,
    },
    {
      kind: "table",
      caption: "What each command shows",
      headers: ["Command", "Result"],
      rows: [
        ["git log --oneline", "Abbreviated IDs and messages"],
        ["git show HEAD", "The current commit: ID, metadata, message and changes"],
        ["git rev-parse HEAD", "The full ID of the current commit"],
      ],
    },
    {
      kind: "prose",
      heading: "5. TRADE-OFFS: What to know about commit IDs",
      body: [],
    },
    {
      kind: "list",
      items: [
        "Changing commit contents or parents normally changes the ID, even if the file snapshot is unchanged.",
        "Git commonly uses `SHA-1` (40 hexadecimal characters). Its `SHA-256` object format uses 64.",
        "A shortened hash is usable when it uniquely identifies the object in the repository.",
      ],
    },
    {
      kind: "callout",
      tone: "warn",
      title: "A commit is not merely a diff",
      body: "A commit is a snapshot, not merely a diff. Git can reuse unchanged content instead of duplicating every file.",
    },
    {
      kind: "prose",
      heading: "6. PRACTICE: Inspect a real commit and find its ID",
      body: ["Solve two short missions. Use the history to find a commit by its ID."],
    },
    { kind: "git-lab", missions: ["full-id", "find-change"] },
    {
      kind: "prose",
      body: [
        "### Now on your computer",
        "Use the practice repository with at least one committed file. Your IDs will be different from the ones here, because your name, email and time are part of each commit.",
        "If a long result opens in a pager, press `q` to close it.",
        "**1.** Run `git log --oneline` to see abbreviated IDs and messages.",
      ],
    },
    {
      kind: "code",
      language: "text",
      caption: "Expected result: the newest commit is first",
      code: `b28b8e7 feat: add lifecycle example
2121dda docs: add project README`,
    },
    {
      kind: "prose",
      body: ["**2.** Run `git show HEAD` to inspect the current commit."],
    },
    {
      kind: "code",
      language: "text",
      caption: "Expected result: the ID, metadata and message, then the changes (shortened)",
      code: `commit b28b8e76d59c9ea40e8063f12a95fd4feb883dcc
Author: Your Name <YOUR_EMAIL>
Date:   Fri Jan 1 14:08:12 2027 -0600

    feat: add lifecycle example

+print(1)`,
    },
    {
      kind: "prose",
      body: [
        "**3.** Run `git rev-parse HEAD` to obtain its full ID. Compare it with the abbreviated history entry.",
      ],
    },
    {
      kind: "code",
      language: "text",
      caption: "Expected result: the full ID starts with the abbreviated ID",
      code: `b28b8e76d59c9ea40e8063f12a95fd4feb883dcc`,
    },
    {
      kind: "prose",
      body: [
        "You can now recognize the snapshot, message, metadata, and commit ID.",
        "**Reset:** this is the last lab in this module. When you no longer need the practice repository, delete the `git-foundations-lab` folder. This also deletes its history.",
      ],
    },
    {
      kind: "references",
      items: [
        {
          title: "Microsoft Learn: Git terminology and object types",
          href: "https://learn.microsoft.com/en-us/training/modules/intro-to-git/1-what-is-vc",
        },
        {
          title: "Microsoft Learn: What is Git?",
          href: "https://learn.microsoft.com/en-us/devops/develop/git/what-is-git",
        },
        {
          title: "GitHub Docs: About Git",
          href: "https://docs.github.com/en/get-started/using-git/about-git",
        },
      ],
    },
    {
      kind: "takeaways",
      items: [
        "A commit records a project snapshot through a tree, with metadata and parent references.",
        "Git calculates the commit hash from the contents of the commit object.",
        "Parent references link commits into a history graph.",
        "If the contents or parents of a commit change, its ID normally changes.",
        "A shortened hash works when it identifies only one object in the repository.",
      ],
    },
    {
      kind: "quiz",
      questions: [
        {
          id: "git-commits-snapshots-and-commit-hashes-same-files",
          question:
            "Two commits have exactly the same file snapshot but different messages. What is true about their IDs?",
          options: [
            "They are the same, because the files are the same",
            "They are different, because the message is part of the commit object",
            "Only the first commit has an ID",
            "Git refuses to create the second commit",
          ],
          correctIndex: 1,
          explanation:
            "Git calculates the ID from the commit object: the tree, the parents and the metadata, which includes the message. The ID does not identify the files only.",
        },
        {
          id: "git-commits-snapshots-and-commit-hashes-snapshot",
          question: "Which sentence describes a commit correctly?",
          options: [
            "It stores only the lines that changed",
            "It stores a new copy of every file, even unchanged files",
            "It is a snapshot of the project, and Git can reuse unchanged content",
            "It stores only the message and the author",
          ],
          correctIndex: 2,
          explanation:
            "A commit refers to a tree that represents the project snapshot. Git does not need to duplicate content that did not change.",
        },
      ],
    },
  ],
};
