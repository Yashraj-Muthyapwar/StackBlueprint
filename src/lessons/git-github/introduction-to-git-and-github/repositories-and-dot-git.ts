import img from "@/images/git/foundations/1.5_Repositories_and_the_dot_git_Directory.jpg";
import type { GitModule } from "../types";

export const repositoriesAndDotGit: GitModule["lessons"][number] = {
  slug: "git-repositories-and-the-dot-git-directory",
  title: "Repositories and the .git Directory",
  subtitle: "What turns a folder into a repository, and where Git keeps the history.",
  sections: [
    {
      kind: "prose",
      body: [
        "A **Git repository** stores version-history objects, references, and metadata.",
        "In a typical non-bare repository, Git stores this information in a hidden `.git` directory inside the project working tree.",
      ],
    },
    {
      kind: "image",
      src: img,
      alt: "Infographic of a project folder with README.md, pipeline.py and .git, and a cabinet that shows objects, refs, HEAD and config inside .git",
      caption: "The project folder and the repository data inside .git",
    },
    {
      kind: "prose",
      heading: "1. WHY: A folder has no history",
      body: [
        "A folder alone contains the current files.",
        "A repository lets Git track recorded versions, identify branches, and inspect the project history.",
      ],
    },
    {
      kind: "prose",
      heading: "2. INTUITION: The desk and the filing cabinet",
      body: [
        "The `working tree` is your desk.",
        "The `.git` directory is the filing cabinet that stores the project history and control information.",
      ],
    },
    {
      kind: "git-analogy",
      id: "cabinet",
      caption: "You work at the desk. The cabinet keeps the records",
    },
    {
      kind: "prose",
      heading: "3. HOW: How a folder becomes a repository",
      body: [
        "**1.** Create or choose a project folder.",
        "**2.** Run `git init` to initialize a repository in a new folder.",
        "**3.** Git creates internal repository information, normally in `.git`.",
        "**4.** Edit project files and use Git commands to manage changes.",
      ],
    },
    {
      kind: "table",
      caption: "The main entries in .git",
      headers: ["Entry", "What it stores"],
      rows: [
        ["objects/", "Snapshots and history data"],
        ["refs/", "References to commits"],
        ["HEAD", "Current reference or commit"],
        ["config", "Repository settings"],
      ],
    },
    {
      kind: "prose",
      heading: "4. EXAMPLE: Create a practice repository",
      body: [
        "Create a new, empty practice folder. The commands initialize it and list hidden entries.",
        "`git status` reports the current state. No commit exists until you create one.",
      ],
    },
    {
      kind: "code",
      language: "bash",
      caption: "Create and inspect a repository",
      code: `mkdir git-foundations-lab
cd git-foundations-lab
git init
ls -a
git status`,
    },
    {
      kind: "git-commands",
      id: "init-repository",
      caption: "git init adds the .git directory. Your project folder stays your working tree",
    },
    {
      kind: "prose",
      heading: "5. TRADE-OFFS: What to know about .git",
      body: [],
    },
    {
      kind: "list",
      items: [
        "The working tree is not the same thing as the `.git` data store.",
        "Advanced layouts can use a `.git` file pointing to repository data elsewhere. `Bare` repositories have no working tree.",
        "A local repository is not automatically backed up remotely.",
      ],
    },
    {
      kind: "callout",
      tone: "warn",
      title: "Do not delete or edit .git manually",
      body: "It can destroy access to recorded history and repository settings.",
    },
    {
      kind: "prose",
      heading: "6. PRACTICE: Inspect the structure of a local repository",
      body: ["Create a repository in the lab first. Watch what changes, and what does not."],
    },
    { kind: "git-lab", missions: ["create-repository"] },
    {
      kind: "prose",
      body: [
        "### Now on your computer",
        "**1.** In a new empty folder, run the example commands. If the folder exists, choose a different unused name.",
      ],
    },
    {
      kind: "code",
      language: "bash",
      caption: "Create the practice repository",
      code: `mkdir git-foundations-lab
cd git-foundations-lab
git init`,
    },
    {
      kind: "prose",
      body: [
        "**Expected result:** Git prints `Initialized empty Git repository in`, followed by the path of your folder.",
        "**2.** Locate `.git` using `ls -a` (macOS, Linux or Git Bash).",
        "**Expected result:** `.git` is in the list. It is not in the list when you run `ls` without `-a`.",
        "**3.** Run `git status`. Check that Git recognizes the repository and no commits exist.",
      ],
    },
    {
      kind: "code",
      language: "text",
      caption: "Expected result (your branch name can be different)",
      code: `On branch main

No commits yet

nothing to commit (create/copy files and use "git add" to track)`,
    },
    {
      kind: "callout",
      tone: "info",
      title: "Keep this folder",
      body: "Keep this folder for the next labs. You can now distinguish the project folder from the hidden repository data.",
    },
    {
      kind: "references",
      items: [
        {
          title: "Microsoft Learn: Git terminology",
          href: "https://learn.microsoft.com/en-us/training/modules/intro-to-git/1-what-is-vc",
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
        "A Git repository stores version-history objects, references, and metadata.",
        "`git init` creates the repository data, normally in a hidden `.git` directory.",
        "The working tree holds your project files. The `.git` directory holds the history.",
        "A new repository has no commits until you create one.",
        "Do not delete or edit `.git` manually.",
      ],
    },
    {
      kind: "quiz",
      questions: [
        {
          id: "git-repositories-and-the-dot-git-directory-after-init",
          question: "You run `git init` in a new empty folder. How many commits exist?",
          options: [
            "One, which Git creates automatically",
            "None, until you create one",
            "One for each file in the folder",
            "One for each branch",
          ],
          correctIndex: 1,
          explanation:
            "`git init` creates the repository data only. `git status` then reports that there are no commits yet.",
        },
        {
          id: "git-repositories-and-the-dot-git-directory-deleted",
          question:
            "A teammate deletes the `.git` directory from their only copy of a project. What do they lose?",
          options: [
            "Nothing, because Git creates it again with the same content",
            "The project files in the working tree",
            "The recorded history and the repository settings",
            "Only the name of the current branch",
          ],
          correctIndex: 2,
          explanation:
            "The current files stay in the folder, but the history and settings were in `.git`. A local repository is not automatically backed up remotely.",
        },
      ],
    },
  ],
};
