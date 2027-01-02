import img from "@/images/git/foundations/1.7_Git_File_Lifecycle.jpg";
import type { GitModule } from "../types";

export const fileLifecycle: GitModule["lessons"][number] = {
  slug: "git-file-lifecycle-untracked-modified-staged-committed",
  title: "File Lifecycle: Untracked, Modified, Staged, Committed",
  subtitle: "Read git status and know exactly what the next commit will contain.",
  sections: [
    {
      kind: "prose",
      body: [
        "Git reports whether a file is **untracked**, whether its working-tree content differs from the index, and whether the index differs from the current commit.",
        "These comparisons identify **unstaged** and **staged** changes.",
      ],
    },
    {
      kind: "image",
      src: img,
      alt: "Infographic of a file that goes from untracked to staged, committed and modified, and a short status line MM lifecycle.py with a staged change and an unstaged edit",
      caption: "The states of a file, and one file with two kinds of change",
    },
    {
      kind: "prose",
      heading: "1. WHY: Know what you are about to commit",
      body: [
        "Before committing, you need to know which changes are included and which changes still need review.",
        "Status reduces the risk of committing incomplete work.",
      ],
    },
    {
      kind: "prose",
      heading: "2. INTUITION: A document in an office",
      body: [
        "A new document is unregistered.",
        "After registration it enters the archive. Later edits may be on your desk, in the filing tray, or recorded in the archive.",
      ],
    },
    {
      kind: "git-analogy",
      id: "register",
      caption: "One document moves through the office. Git shows a status for each step",
    },
    {
      kind: "prose",
      heading: "3. HOW: The states of a file",
      body: [
        "### Untracked",
        "Git has no tracked version of the new file in the index.",
        "### Staged",
        "The `index` contains a change selected for the next commit.",
        "### Committed",
        "A version exists in the current commit. A clean tracked file matches both index and commit.",
        "### Modified but unstaged",
        "The working-tree content differs from the index. Stage again to select this new content.",
      ],
    },
    {
      kind: "prose",
      heading: "4. EXAMPLE: One file, two kinds of change",
      body: [
        "A tracked `pipeline.py` can contain a staged correction and an additional unstaged edit at the same time. The file is not forced into exactly one exclusive state.",
        "The commands below take a new file, `lifecycle.py`, through every state.",
      ],
    },
    {
      kind: "code",
      language: "bash",
      caption: "Change the file and read the short status",
      code: `printf "print(1)\\n" > lifecycle.py
git status --short
git add lifecycle.py
git status --short
git commit -m "feat: add lifecycle example"
printf "print(2)\\n" >> lifecycle.py
git status --short
git add lifecycle.py
printf "print(3)\\n" >> lifecycle.py
git status --short`,
    },
    {
      kind: "git-commands",
      id: "file-states",
      caption: "git status compares the three places and prints the result in two columns",
    },
    {
      kind: "prose",
      heading: "5. TRADE-OFFS: How to read the status",
      body: [
        "`git status` compares the current commit, index, and working tree. The short format uses two status columns for tracked paths: index and working tree.",
      ],
    },
    {
      kind: "table",
      caption: "Short status codes in this lesson",
      headers: ["Code", "Index column", "Working tree column", "Meaning"],
      rows: [
        ["??", "?", "?", "Untracked file"],
        ["A", "A", "(space)", "New file, staged"],
        [" M", "(space)", "M", "Modified, not staged"],
        ["MM", "M", "M", "Staged, then edited again"],
      ],
    },
    {
      kind: "callout",
      tone: "warn",
      title: "Not every file is in the list",
      body: "Ignored files are generally excluded from normal status reporting. Clean tracked files are not listed either.",
    },
    {
      kind: "prose",
      heading: "6. PRACTICE: Observe each file state",
      body: [
        "Solve three short missions. Compare each status code with the three copies of the file.",
      ],
    },
    { kind: "git-lab", missions: ["new-file", "two-letters", "all-clean"] },
    {
      kind: "prose",
      body: [
        "### Now on your computer",
        "Use the practice repository from Lessons 1.5 and 1.6. Confirm that `lifecycle.py` does not already exist.",
        "Run the commands one at a time. After each status command, identify the state of `lifecycle.py`. If `pipeline.py` is still untracked from Lesson 1.6, you also see `?? pipeline.py` each time.",
        "**1.** Create the file, then stage it.",
      ],
    },
    {
      kind: "code",
      language: "bash",
      caption: "Untracked, then staged",
      code: `printf "print(1)\\n" > lifecycle.py
git status --short
git add lifecycle.py
git status --short`,
    },
    {
      kind: "prose",
      body: [
        "**Expected result:** the first status shows `?? lifecycle.py`. The second shows `A  lifecycle.py`.",
        "**2.** Commit the file.",
      ],
    },
    {
      kind: "code",
      language: "bash",
      caption: "Committed",
      code: `git commit -m "feat: add lifecycle example"
git status --short`,
    },
    {
      kind: "prose",
      body: [
        "**Expected result:** `lifecycle.py` is not in the list, because it is clean.",
        "**3.** Edit the file, stage the edit, then edit it again.",
      ],
    },
    {
      kind: "code",
      language: "bash",
      caption: "Modified, then staged and modified",
      code: `printf "print(2)\\n" >> lifecycle.py
git status --short
git add lifecycle.py
printf "print(3)\\n" >> lifecycle.py
git status --short`,
    },
    {
      kind: "prose",
      body: [
        "**Expected result:** the first status shows a space and then `M lifecycle.py`. The second shows `MM lifecycle.py`.",
        "**4.** Inspect the final two-column status. Record what each column represents.",
        "**Expected result:** the first `M` is the staged `print(2)`. The second `M` is the unstaged `print(3)`.",
      ],
    },
    {
      kind: "callout",
      tone: "info",
      title: "Keep this folder",
      body: "Lesson 1.8 inspects the commits that you made here.",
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
        {
          title: "Microsoft Learn: Git command reference",
          href: "https://learn.microsoft.com/en-us/azure/devops/repos/git/command-prompt",
        },
      ],
    },
    {
      kind: "takeaways",
      items: [
        "An untracked file has no tracked version in the index.",
        "A staged change is a difference between the index and the current commit.",
        "An unstaged change is a difference between the working tree and the index.",
        "One file can have staged and unstaged changes at the same time. The short status shows `MM`.",
        "Check `git status` before you commit.",
      ],
    },
    {
      kind: "quiz",
      questions: [
        {
          id: "git-file-lifecycle-untracked-modified-staged-committed-mm",
          question: "`git status --short` shows `MM pipeline.py`. What does it mean?",
          options: [
            "The file was modified in two commits",
            "The file has a merge conflict",
            "The file has a staged change and an additional unstaged edit",
            "Two files have the same name",
          ],
          correctIndex: 2,
          explanation:
            "The first column compares the index with the commit. The second compares the working tree with the index. Both show a change.",
        },
        {
          id: "git-file-lifecycle-untracked-modified-staged-committed-clean",
          question:
            "You commit `lifecycle.py` and do not edit it again. What does `git status --short` show for it?",
          options: ["`?? lifecycle.py`", "`A  lifecycle.py`", "`MM lifecycle.py`", "Nothing"],
          correctIndex: 3,
          explanation:
            "The file matches both the index and the commit, so it is clean. The status does not list clean files.",
        },
      ],
    },
  ],
};
