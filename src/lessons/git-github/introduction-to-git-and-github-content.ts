import type { GitModule } from "./types";
import { versionControlSystems } from "./introduction-to-git-and-github/version-control-systems";
import { centralizedVsDistributed } from "./introduction-to-git-and-github/centralized-vs-distributed";
import { gitVsGithub } from "./introduction-to-git-and-github/git-vs-github";
import { installationAndConfiguration } from "./introduction-to-git-and-github/installation-and-configuration";
import { repositoriesAndDotGit } from "./introduction-to-git-and-github/repositories-and-dot-git";
import { gitArchitecture } from "./introduction-to-git-and-github/git-architecture";
import { fileLifecycle } from "./introduction-to-git-and-github/file-lifecycle";
import { commitsSnapshotsHashes } from "./introduction-to-git-and-github/commits-snapshots-hashes";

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
    {
      slug: "git-introduction-to-git-and-github-final-quiz",
      title: "Introduction to Git and GitHub: Final Quiz",
      subtitle: "",
      sections: [],
    },
    {
      slug: "git-introduction-to-git-and-github-cheatsheet",
      title: "Introduction to Git and GitHub: Cheatsheet",
      subtitle: "",
      sections: [],
    },
  ],
};
