import img from "@/images/git/foundations/1.6_Git_Architecture.jpg";
import type { GitModule } from "../types";

export const gitArchitecture: GitModule["lessons"][number] = {
  slug: "git-architecture-working-tree-staging-area-repository",
  title: "Git Architecture: Working Tree, Staging Area, Repository",
  subtitle: "The three places a change goes through before it is part of the history.",
  sections: [
    {
      kind: "prose",
      body: [
        "Git separates the files you edit (**working tree**), the proposed next snapshot (**staging area** or **index**), and the stored commit history (**repository**).",
      ],
    },
    {
      kind: "image",
      src: img,
      alt: "Infographic of the working tree, the staging area and the repository, joined by git add and git commit, where a commit contains README.md and not the unstaged pipeline.py",
      caption: "git add selects, git commit records",
    },
    {
      kind: "prose",
      heading: "1. WHY: Not every edit belongs in the same commit",
      body: [
        "Not every edit should be recorded together.",
        "The `staging area` allows developers to select a coherent set of changes for the next commit.",
      ],
    },
    {
      kind: "prose",
      heading: "2. INTUITION: A desk, a tray and an archive",
      body: [
        "The working tree is a desk with drafts.",
        "The staging area is a tray of documents selected for filing.",
        "The repository is the archive of recorded versions.",
      ],
    },
    {
      kind: "git-analogy",
      id: "tray",
      caption: "Only what is in the tray goes to the archive",
    },
    {
      kind: "prose",
      heading: "3. HOW: How a change moves through Git",
      body: [
        "**1.** Edit a project file in the working tree.",
        "**2.** Use `git add` to copy the selected file version to the index.",
        "**3.** Use `git commit` to record a snapshot from the index.",
        "**4.** Inspect the status to distinguish staged from unstaged changes. `git status` compares the commit, index and working tree.",
      ],
    },
    {
      kind: "prose",
      heading: "4. EXAMPLE: Record one file and leave the other",
      body: [
        "Your pipeline has a corrected transformation and an unfinished feature in different files. Stage the correction only.",
        "The next commit contains the staged correction, while the unfinished change stays in the working tree.",
        "The commands below show the same idea with two new files. Only `README.md` is staged.",
      ],
    },
    {
      kind: "code",
      language: "bash",
      caption: "Stage and commit README.md only",
      code: `printf "Training project\\n" > README.md
printf "print(123)\\n" > pipeline.py
git add README.md
git status
git commit -m "docs: add project README"
git status`,
    },
    {
      kind: "git-commands",
      id: "stage-and-commit",
      caption: "The commit contains README.md. pipeline.py stays in the working tree",
    },
    {
      kind: "prose",
      heading: "5. TRADE-OFFS: What staging does and does not do",
      body: [],
    },
    {
      kind: "list",
      items: [
        "The index describes the next complete tracked snapshot, not just a list of changed files.",
        "A normal commit records the index. Unstaged changes are excluded.",
        "Staging is not a substitute for a commit or a remote backup.",
      ],
    },
    {
      kind: "callout",
      tone: "warn",
      title: "Stage again after another edit",
      body: "Editing a staged file again does not update the staged version automatically.",
    },
    {
      kind: "prose",
      heading: "6. PRACTICE: Separate edits, staged content and committed history",
      body: [
        "Solve three short missions. Type the commands, and watch which copy of each file changes.",
      ],
    },
    { kind: "git-lab", missions: ["one-file", "stage-again", "two-commits"] },
    {
      kind: "prose",
      body: [
        "### Now on your computer",
        "Use the new practice repository from Lesson 1.5. Verify your author identity first.",
        "Run the example only in the disposable training folder. Both files must be new, because the commands replace files with the same names.",
        "**1.** Create the two files and stage `README.md`. Leave `pipeline.py` unstaged.",
      ],
    },
    {
      kind: "code",
      language: "bash",
      caption: "Create two files and stage one",
      code: `printf "Training project\\n" > README.md
printf "print(123)\\n" > pipeline.py
git add README.md
git status`,
    },
    {
      kind: "code",
      language: "text",
      caption: "Expected result: one staged file and one untracked file (hints removed)",
      code: `On branch main

No commits yet

Changes to be committed:
	new file:   README.md

Untracked files:
	pipeline.py`,
    },
    {
      kind: "prose",
      body: ["**2.** Commit the README. Inspect the status again."],
    },
    {
      kind: "code",
      language: "bash",
      caption: "Commit and inspect",
      code: `git commit -m "docs: add project README"
git status`,
    },
    {
      kind: "code",
      language: "text",
      caption:
        "Expected result: README.md is recorded and pipeline.py remains untracked (hints removed)",
      code: `On branch main
Untracked files:
	pipeline.py

nothing added to commit but untracked files present`,
    },
    {
      kind: "callout",
      tone: "info",
      title: "Keep this folder",
      body: "Lesson 1.7 continues in the same practice repository.",
    },
    {
      kind: "references",
      items: [
        {
          title: "GitHub Docs: About Git",
          href: "https://docs.github.com/en/get-started/using-git/about-git",
        },
        {
          title: "Microsoft Learn: Save and share code with Git",
          href: "https://learn.microsoft.com/en-us/devops/develop/git/git-share-code",
        },
      ],
    },
    {
      kind: "takeaways",
      items: [
        "You edit files in the working tree, select changes in the staging area, and record them in the repository.",
        "`git add` copies the selected file version to the index.",
        "`git commit` records a snapshot from the index. Unstaged changes are excluded.",
        "If you edit a staged file again, stage it again to include the new edit.",
        "Staging is not a commit and not a backup.",
      ],
    },
    {
      kind: "quiz",
      questions: [
        {
          id: "git-architecture-working-tree-staging-area-repository-edit-after-add",
          question:
            "You run `git add pipeline.py`, edit `pipeline.py` again, and then run `git commit`. What does the commit contain?",
          options: [
            "The latest version of the file, with both edits",
            "The version that you staged, without the second edit",
            "No version of the file",
            "Both versions, as two commits",
          ],
          correctIndex: 1,
          explanation:
            "`git add` copied one version to the index, and a normal commit records the index. The second edit stays in the working tree until you stage it.",
        },
        {
          id: "git-architecture-working-tree-staging-area-repository-one-fix",
          question:
            "You have a finished fix in one file and an unfinished feature in another. How do you commit the fix only?",
          options: [
            "Delete the unfinished file, then commit",
            "Stage both files, then commit",
            "Stage the file with the fix, then commit",
            "Commit first, then stage the file with the fix",
          ],
          correctIndex: 2,
          explanation:
            "The staging area lets you select the changes for the next commit. The unfinished feature stays in the working tree.",
        },
      ],
    },
  ],
};
