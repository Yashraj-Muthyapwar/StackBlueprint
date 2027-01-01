import type { GitModule } from "./types";

export const essentialCommands: GitModule = {
  slug: "essential-git-commands",
  title: "Essential Git Commands",
  blurb: "Manage a repository independently.",
  lessons: [
    {
      slug: "git-repository-initialization",
      title: "Repository initialization",
      subtitle: "`git init`, `git clone`",
      sections: [],
    },
    {
      slug: "git-repository-status",
      title: "Repository status",
      subtitle: "`git status`",
      sections: [],
    },
    {
      slug: "git-staging-changes",
      title: "Staging changes",
      subtitle: "`git add`, `git add -p`",
      sections: [],
    },
    {
      slug: "git-creating-commits",
      title: "Creating commits",
      subtitle: "`git commit`, `git commit --amend`",
      sections: [],
    },
    {
      slug: "git-inspecting-history",
      title: "Inspecting history",
      subtitle: "`git log`, `git show`",
      sections: [],
    },
    {
      slug: "git-comparing-changes",
      title: "Comparing changes",
      subtitle: "`git diff`, `git diff --staged`",
      sections: [],
    },
    {
      slug: "git-file-management",
      title: "File management",
      subtitle: "`git rm`, `git mv`",
      sections: [],
    },
    { slug: "git-ignoring-files", title: "Ignoring files", subtitle: "`.gitignore`", sections: [] },
    {
      slug: "git-commit-message-conventions",
      title: "Commit message conventions",
      subtitle: "Conventional Commits",
      sections: [],
    },
    {
      slug: "git-essential-git-commands-final-quiz",
      title: "Essential Git Commands: Final Quiz",
      subtitle: "",
      sections: [],
    },
    {
      slug: "git-essential-git-commands-cheatsheet",
      title: "Essential Git Commands: Cheatsheet",
      subtitle: "",
      sections: [],
    },
  ],
};
