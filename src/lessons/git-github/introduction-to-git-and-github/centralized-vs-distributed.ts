import img from "@/images/git/foundations/1.2_Centralized_vs_Distributed_Version_Control.jpg";
import type { GitModule } from "../types";

export const centralizedVsDistributed: GitModule["lessons"][number] = {
  slug: "git-centralized-vs-distributed-version-control",
  title: "Centralized vs. Distributed Version Control",
  subtitle: "Where the project history is stored, and what that means when you work offline.",
  sections: [
    {
      kind: "prose",
      body: [
        "**Centralized version control** stores the primary version history on a server. **Distributed version control** gives each normal full clone its own repository and recorded history.",
        "`Git` is a distributed VCS.",
      ],
    },
    {
      kind: "image",
      src: img,
      alt: "Infographic comparing centralized version control, where one server holds the history, with distributed version control, where each developer has a local repository with history",
      caption: "One central history compared with a history in every full clone",
    },
    {
      kind: "prose",
      heading: "1. WHY: Teams need a reliable way to share changes",
      body: [
        "Teams need a reliable way to share changes.",
        "Centralized systems make the server the central point of coordination. Distributed systems let developers record changes locally before they synchronize.",
      ],
    },
    {
      kind: "prose",
      heading: "2. INTUITION: One library or many copies of the catalogue",
      body: [
        "A centralized library keeps the master catalogue in one building.",
        "A distributed library gives each participant a copy of the catalogue, which they can update independently and later synchronize.",
      ],
    },
    {
      kind: "git-analogy",
      id: "library",
      caption: "When the shared place is closed, only people with their own copy can still record",
    },
    {
      kind: "prose",
      heading: "3. HOW: How a change is recorded",
      body: [
        "### Centralized",
        "A developer obtains a `working copy` from the server. The developer edits files and sends changes to the central repository to record them.",
        "### Distributed",
        "A developer `clones` a repository and can create commits locally. When a connection is available, developers exchange commits with another repository.",
      ],
    },
    {
      kind: "prose",
      heading: "4. EXAMPLE: An ETL team works offline",
      body: [
        "In an ETL team, Alice and Bob can each commit Git changes while offline. They later synchronize with the shared remote.",
        "In a centralized workflow, recording a revision in the central repository generally requires access to that server.",
      ],
    },
    {
      kind: "git-commands",
      id: "offline-team",
      caption: "Two commits made offline, then synchronized through the shared remote",
    },
    {
      kind: "prose",
      heading: "5. TRADE-OFFS: Coordination compared with independence",
      body: [],
    },
    {
      kind: "list",
      items: [
        "**Centralized:** simple central coordination, but server unavailability can block commits to the central history.",
        "**Distributed:** local history and offline commits, but simultaneous changes may need integration.",
        "**Clones:** a full clone is not the same as every possible clone. Shallow and partial clones can omit history or objects.",
      ],
    },
    {
      kind: "callout",
      tone: "warn",
      title: "Distributed does not mean no central remote",
      body: "Distributed does not mean teams avoid a shared central remote. A distributed team can still use one.",
    },
    {
      kind: "references",
      items: [
        {
          title: "Microsoft Learn: What is version control?",
          href: "https://learn.microsoft.com/en-us/training/modules/intro-to-git/1-what-is-vc",
        },
        {
          title: "Microsoft Learn: What is Git?",
          href: "https://learn.microsoft.com/en-us/devops/develop/git/what-is-git",
        },
      ],
    },
    {
      kind: "takeaways",
      items: [
        "Centralized version control stores the primary history on a server.",
        "In distributed version control, each normal full clone has its own repository and history.",
        "With `Git`, you can commit offline and synchronize later.",
        "Simultaneous changes in a distributed system may need integration.",
        "A distributed team can still use a shared central remote.",
      ],
    },
    {
      kind: "quiz",
      questions: [
        {
          id: "git-centralized-vs-distributed-version-control-local-commits",
          question: "Which system allows normal local commits without contacting a central server?",
          options: ["Centralized", "Distributed", "Neither", "Both always"],
          correctIndex: 1,
          explanation:
            "In a distributed system, each full clone is a repository, so a commit is recorded locally. A centralized system generally needs its server to record a revision.",
        },
        {
          id: "git-centralized-vs-distributed-version-control-remote-down",
          question: "If a Git remote is unavailable, what can a developer normally still do?",
          options: [
            "Push remotely",
            "Create local commits",
            "Publish a PR",
            "Fetch new remote commits",
          ],
          correctIndex: 1,
          explanation:
            "A commit goes to the local repository. To push, fetch or publish a pull request, the developer must reach the remote.",
        },
      ],
    },
  ],
};
