import img from "@/images/git/foundations/1.3_Git_vs_GitHub.jpg";
import type { GitModule } from "../types";

export const gitVsGithub: GitModule["lessons"][number] = {
  slug: "git-vs-github",
  title: "Git vs. GitHub",
  subtitle: "Git records your project history. GitHub adds hosted collaboration around it.",
  sections: [
    {
      kind: "prose",
      body: [
        "`Git` is an open-source distributed version control system.",
        "`GitHub` is a hosted development platform that uses Git repositories and provides collaboration, planning, review, and automation features.",
      ],
    },
    {
      kind: "image",
      src: img,
      alt: "Infographic with Git on a laptop for local commits, branches and history, and GitHub in the cloud for pull requests, issues and Actions, joined by git push and git fetch",
      caption: "Git works locally. GitHub adds hosted collaboration",
    },
    {
      kind: "prose",
      heading: "1. WHY: A team needs more than a history",
      body: [
        "Git manages project history. A team also needs to share code, review changes, track issues, and run automated checks.",
        "GitHub adds these services around the Git repository.",
      ],
    },
    {
      kind: "prose",
      heading: "2. INTUITION: A notebook and a shared workspace",
      body: [
        "Git is a notebook that records your work.",
        "GitHub is a shared workspace where teammates can exchange notebooks, discuss changes, and approve new work.",
      ],
    },
    {
      kind: "git-analogy",
      id: "notebook",
      caption: "You record in your own notebook, then share and discuss in the workspace",
    },
    {
      kind: "prose",
      heading: "3. HOW: How Git and GitHub work together",
      body: [
        "**1.** Use Git on your computer to edit, stage, and commit changes.",
        "**2.** Connect a local Git repository to a `remote` repository when collaboration is needed.",
        "**3.** Push commits to the remote and fetch changes from it.",
        "**4.** Use GitHub features such as `pull requests` and `issues` for team coordination.",
      ],
    },
    {
      kind: "table",
      caption: "What each one gives you",
      headers: ["Git", "GitHub"],
      rows: [
        ["Version control", "Hosted repositories"],
        ["Local commits", "Pull requests and reviews"],
        ["Branches and merges", "Issues and projects"],
        ["Inspect history", "Actions and automation"],
      ],
    },
    {
      kind: "prose",
      heading: "4. EXAMPLE: One change to pipeline.py",
      body: [
        "You change `pipeline.py` and commit it locally using Git. Later you push the commit to GitHub and open a pull request.",
        "The commit is a Git object. The pull request is a GitHub collaboration feature.",
      ],
    },
    {
      kind: "git-commands",
      id: "commit-to-pr",
      caption: "The same commit, first in Git and then on GitHub",
    },
    {
      kind: "prose",
      heading: "5. TRADE-OFFS: What each one needs",
      body: [],
    },
    {
      kind: "list",
      items: [
        "Git works without a GitHub account or internet connection for local operations.",
        "GitHub requires access to its service for hosted operations.",
        "Git can use other remote hosting services or local remotes.",
      ],
    },
    {
      kind: "callout",
      tone: "warn",
      title: "An upload is not a review",
      body: "A GitHub upload does not automatically replace a proper review and testing process.",
    },
    {
      kind: "references",
      items: [
        {
          title: "GitHub Docs: What is GitHub?",
          href: "https://docs.github.com/en/get-started/start-your-journey/what-is-github",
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
        "`Git` is a distributed version control system. `GitHub` is a hosted platform that uses Git repositories.",
        "Git creates commits on your computer, without a GitHub account.",
        "You push commits to a remote and fetch changes from it.",
        "A commit is a Git object. A pull request is a GitHub feature.",
        "Git can also use other hosting services or local remotes.",
      ],
    },
    {
      kind: "quiz",
      questions: [
        {
          id: "git-vs-github-local-commit",
          question: "Which tool creates a local commit?",
          options: ["Git", "GitHub Issues", "GitHub Projects", "GitHub Actions"],
          correctIndex: 0,
          explanation:
            "Git records commits in the repository on your computer. The other three are features of the GitHub platform.",
        },
        {
          id: "git-vs-github-platform-feature",
          question:
            "Which is a platform-specific collaboration feature rather than a core Git command?",
          options: ["`git commit`", "`git status`", "Pull request", "`git add`"],
          correctIndex: 2,
          explanation:
            "A pull request belongs to the hosting platform. The other three are Git commands that run on your computer.",
        },
      ],
    },
  ],
};
