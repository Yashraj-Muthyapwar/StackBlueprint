import type { GitModule } from "./types";

export const remotes: GitModule = {
  slug: "remote-repositories",
  title: "Remote Repositories",
  blurb: "Synchronize repositories safely.",
  lessons: [
    {
      slug: "git-local-vs-remote-repositories",
      title: "Local vs. remote repositories",
      subtitle: "",
      sections: [],
    },
    {
      slug: "git-origin-upstream-and-tracking-branches",
      title: "Origin, upstream, and tracking branches",
      subtitle: "",
      sections: [],
    },
    {
      slug: "git-https-ssh-and-authentication",
      title: "HTTPS, SSH, and authentication",
      subtitle: "",
      sections: [],
    },
    { slug: "git-clone", title: "git clone", subtitle: "", sections: [] },
    { slug: "git-push", title: "git push", subtitle: "", sections: [] },
    { slug: "git-fetch", title: "git fetch", subtitle: "", sections: [] },
    { slug: "git-pull", title: "git pull", subtitle: "", sections: [] },
    {
      slug: "git-pull-vs-pull-ff-only-vs-pull-rebase",
      title: "pull vs. pull --ff-only vs. pull --rebase",
      subtitle: "",
      sections: [],
    },
    {
      slug: "git-force-push-vs-force-with-lease",
      title: "Force push vs. force-with-lease",
      subtitle: "",
      sections: [],
    },
    { slug: "git-fork-synchronization", title: "Fork synchronization", subtitle: "", sections: [] },
    {
      slug: "git-remote-repositories-final-quiz",
      title: "Remote Repositories: Final Quiz",
      subtitle: "",
      sections: [],
    },
    {
      slug: "git-remote-repositories-cheatsheet",
      title: "Remote Repositories: Cheatsheet",
      subtitle: "",
      sections: [],
    },
  ],
};
