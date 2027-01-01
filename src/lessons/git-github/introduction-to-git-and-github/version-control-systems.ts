import vcsImg from "@/images/git/foundations/1.1_Clean_infographic_with_bold_heading.jpg";
import type { GitModule } from "../types";

export const versionControlSystems: GitModule["lessons"][number] = {
  slug: "git-version-control-systems-vcs",
  title: "Version Control Systems (VCS)",
  subtitle: "What version control is, the problems it solves and how a project history works.",
  sections: [
    {
      kind: "prose",
      body: [
        "A **Version Control System (VCS)** is software that records and manages changes to project files over time.",
        "It allows developers to retrieve recorded versions, examine changes, and collaborate on the same project.",
        "`Git` is an example of a version control system.",
      ],
    },
    {
      kind: "image",
      src: vcsImg,
      alt: "Infographic comparing manual copies of pipeline.py with a project history of three recorded versions, where the faulty third version is recovered from the second",
      caption: "Manual copies on the left, a recorded project history on the right",
    },
    {
      kind: "prose",
      heading: "1. WHY: Why do we need version control?",
      body: [
        "Imagine that you are developing a Python ETL pipeline without version control.",
        "As you modify the pipeline, you manually create backup copies:",
      ],
    },
    {
      kind: "code",
      language: "text",
      caption: "Project folder: manual backup copies",
      code: `pipeline.py
pipeline_v2.py
pipeline_final.py
pipeline_final_fixed.py
pipeline_final_v2.py`,
    },
    { kind: "prose", body: ["This approach creates several problems:"] },
    {
      kind: "table",
      caption: "What a VCS does about each problem",
      headers: ["Problem", "VCS solution"],
      rows: [
        ["Multiple file copies", "Managed version history"],
        ["Accidental changes", "Recover recorded versions"],
        ["Unknown contributors", "Track change authors"],
        ["Difficult debugging", "Compare previous versions"],
        ["Conflicting team changes", "Coordinate and integrate changes"],
      ],
    },
    {
      kind: "prose",
      body: [
        "Version control provides a structured history instead of requiring developers to maintain manual copies of each version.",
      ],
    },
    {
      kind: "prose",
      heading: "2. INTUITION: A time machine for your project",
      body: [
        "Think of the version history in Google Docs.",
        "You can examine earlier versions, compare changes, identify contributors, and restore previous content.",
        "Git provides similar capabilities for project files, but developers explicitly record versions as `commits`.",
      ],
    },
    {
      kind: "git-visual",
      id: "time-machine",
      caption: "Google Docs saves versions for you. In Git, you record each version yourself",
    },
    {
      kind: "prose",
      heading: "3. HOW: How version control works",
      body: [
        "**1.** Create a project.",
        "**2.** Modify one or more project files.",
        "**3.** Review and record the required changes.",
        "**4.** Store the recorded version in the project history.",
        "**5.** Inspect, compare, or retrieve earlier recorded versions when necessary.",
        "### What a commit records",
        "A Git `commit` records information such as:",
      ],
    },
    {
      kind: "list",
      items: [
        "Project snapshot.",
        "Author information.",
        "Date and time.",
        "Commit message.",
        "Reference to its parent commit or commits, when applicable.",
      ],
    },
    {
      kind: "callout",
      tone: "info",
      title: "Important",
      body: "Git does not automatically create a commit every time you save a file.",
    },
    {
      kind: "prose",
      heading: "4. EXAMPLE: Python ETL pipeline",
      body: ["Consider three recorded versions of your ETL pipeline."],
    },
    {
      kind: "code",
      language: "python",
      caption: "Version 1: Initial pipeline (working)",
      code: `extract()
transform()
load()`,
    },
    {
      kind: "code",
      language: "python",
      caption: "Version 2: Add data validation (working)",
      code: `extract()
transform()
validate()
load()`,
    },
    {
      kind: "code",
      language: "python",
      caption: "Version 3: Incorrect modification (failed)",
      code: `extract()
validate()
load()`,
    },
    {
      kind: "prose",
      body: [
        "The transformation step was accidentally removed.",
        "### Recovery",
        "Retrieve the working code from Version 2 through the recorded history.",
      ],
    },
    {
      kind: "git-visual",
      id: "pipeline-recovery",
      caption: "One file, three recorded versions and a recovery",
    },
    {
      kind: "prose",
      body: ["You do not need separate copies of `pipeline.py` for every recorded version."],
    },
    {
      kind: "prose",
      heading: "5. TRADE-OFFS: What version control does not do",
      body: [],
    },
    {
      kind: "table",
      caption: "Advantages and limitations",
      headers: ["Advantages", "Limitations"],
      rows: [
        ["Change tracking", "Requires regular commits"],
        ["Recovery of recorded versions", "Unrecorded changes can be lost"],
        ["Team collaboration", "Merge conflicts can occur"],
        ["Safe experimentation", "Does not guarantee correct code"],
        ["Historical traceability", "Does not replace a complete backup strategy"],
      ],
    },
    {
      kind: "callout",
      tone: "warn",
      title: "Know the limit",
      body: "Version control tracks the evolution of your project. It does not replace testing, security, or backup systems.",
    },
    {
      kind: "takeaways",
      items: [
        "A Version Control System records and manages changes to project files over time.",
        "A structured history replaces manual copies such as `pipeline_final_v2.py`.",
        "In Git, you record each version yourself as a `commit`. Saving a file does not create one.",
        "You can recover recorded versions. Unrecorded changes can be lost.",
        "Version control does not replace testing, security, or backup systems.",
      ],
    },
    {
      kind: "quiz",
      questions: [
        {
          id: "git-version-control-systems-vcs-purpose",
          question: "What is the primary purpose of a Version Control System?",
          options: [
            "Automatically fix software bugs",
            "Record and manage changes to project files",
            "Deploy applications to production",
            "Encrypt source code",
          ],
          correctIndex: 1,
          explanation:
            "A VCS records and manages changes to project files over time. It helps you find and undo a bug, but it does not fix the code for you.",
        },
        {
          id: "git-version-control-systems-vcs-unrecorded",
          question:
            "A developer modifies a file but does not commit the changes. Can Git guarantee recovery of that exact version if the changes are lost?",
          options: [
            "Yes, Git automatically records every file save",
            "Yes, if Git is installed",
            "No, Git does not guarantee recovery of unrecorded changes",
            "Yes, but only when connected to GitHub",
          ],
          correctIndex: 2,
          explanation:
            "Git does not create a commit when you save a file. Only recorded versions are in the project history, so unrecorded changes can be lost.",
        },
      ],
    },
  ],
};
