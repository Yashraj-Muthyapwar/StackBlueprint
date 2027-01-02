import type { GitModule } from "./types";
import { versionControlSystems } from "./introduction-to-git-and-github/version-control-systems";
import { centralizedVsDistributed } from "./introduction-to-git-and-github/centralized-vs-distributed";
import { gitVsGithub } from "./introduction-to-git-and-github/git-vs-github";
import { installationAndConfiguration } from "./introduction-to-git-and-github/installation-and-configuration";
import { repositoriesAndDotGit } from "./introduction-to-git-and-github/repositories-and-dot-git";
import { gitArchitecture } from "./introduction-to-git-and-github/git-architecture";
import { fileLifecycle } from "./introduction-to-git-and-github/file-lifecycle";
import { commitsSnapshotsHashes } from "./introduction-to-git-and-github/commits-snapshots-hashes";
import { introductionFinalQuiz } from "./introduction-to-git-and-github/final-quiz";

export const introduction: GitModule = {
  slug: "introduction-to-git-and-github",
  title: "Introduction to Git and GitHub",
  blurb: "Understand the fundamental concepts of version control.",
  lessons: [
    versionControlSystems,
    centralizedVsDistributed,
    gitVsGithub,
    installationAndConfiguration,
    repositoriesAndDotGit,
    gitArchitecture,
    fileLifecycle,
    commitsSnapshotsHashes,
    introductionFinalQuiz,
    {
      slug: "git-introduction-to-git-and-github-cheatsheet",
      title: "Introduction to Git and GitHub: Cheatsheet",
      subtitle: "The eight lessons of this module on one page.",
      sections: [{ kind: "cheatsheet", cheatsheetId: "introduction" }],
    },
  ],
};
