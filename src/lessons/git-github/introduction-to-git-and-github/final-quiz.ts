import type { QuizQuestion } from "../../types";
import type { GitModule } from "../types";

/**
 * Questions for module 1, covering lessons 1.1 to 1.8. Each id starts with the slug of
 * the lesson that teaches the answer, so a learner who misses a question can be sent
 * back to the right lesson.
 */
const questions: QuizQuestion[] = [
  {
    id: "git-version-control-systems-vcs--final-1",
    question:
      "A pipeline worked in the commit from Monday and fails today. What does version control let you do?",
    options: [
      "Ask Git to repair the step that fails",
      "Recover every edit since Monday, committed or not",
      "Compare the files of today with the version recorded on Monday",
      "Skip the tests, because the history proves that the code works",
    ],
    correctIndex: 2,
    explanation:
      "You can compare and recover recorded versions. Git does not fix code or replace testing, and edits that you did not commit can be lost.",
  },
  {
    id: "git-centralized-vs-distributed-version-control--final-1",
    question:
      "The shared server is down for a day. Team A uses a centralized system. Team B uses Git with full clones. Who can still record new versions?",
    options: [
      "Team B, in their local repositories",
      "Team A, in their working copies",
      "Both teams, on the shared server",
      "Neither team, until the server returns",
    ],
    correctIndex: 0,
    explanation:
      "Each full Git clone has its own repository, so Team B can commit locally and synchronize later. A centralized system generally needs its server to record a revision.",
  },
  {
    id: "git-centralized-vs-distributed-version-control--final-2",
    question: "Which statement about Git as a distributed system is correct?",
    options: [
      "A team that uses Git must not have a shared central remote",
      "Every possible clone contains the full history",
      "Simultaneous changes never need integration",
      "A shallow clone can omit part of the history",
    ],
    correctIndex: 3,
    explanation:
      "A normal full clone has the recorded history, but shallow and partial clones can omit history or objects. Distributed teams often use a shared remote, and simultaneous changes may need integration.",
  },
  {
    id: "git-vs-github--final-1",
    question: "You have Git on your laptop but no GitHub account. Which task can you not do?",
    options: [
      "Commit a change to `pipeline.py`",
      "Open a pull request on GitHub",
      "Inspect the project history",
      "Create a branch",
    ],
    correctIndex: 1,
    explanation:
      "A pull request is a GitHub feature. Commits, branches and history belong to Git and work on your computer without an account.",
  },
  {
    id: "git-vs-github--final-2",
    question:
      "You committed a fix on your laptop. Your teammate opens the repository on GitHub and does not see it. What is the most likely reason?",
    options: [
      "GitHub shows a commit only after a review",
      "You did not open an issue for the fix",
      "You did not push the commit to the remote",
      "You did not stage the fix after the commit",
    ],
    correctIndex: 2,
    explanation:
      "`git commit` records the change in your local repository. The remote receives it when you push. An issue or a review is not necessary for a pushed commit to appear.",
  },
  {
    id: "git-installation-and-configuration--final-1",
    question: "What does `git config --global user.name` do when you give no value?",
    options: [
      "It shows the name that is set",
      "It removes the name that is set",
      "It copies the name from your GitHub account",
      "It changes the name in your existing commits",
    ],
    correctIndex: 0,
    explanation:
      "With a value, `git config` stores a setting. Without a value, it reads the setting. This is how you check your identity before you change it.",
  },
  {
    id: "git-installation-and-configuration--final-2",
    question:
      "You want to keep your personal email out of the commits that you will publish. What should you do?",
    options: [
      "Sign out of GitHub before each commit",
      "Commit first, then change `user.email` before you push",
      "Remove the email from your GitHub profile page",
      "Set `user.email` to your GitHub `noreply` address before you commit",
    ],
    correctIndex: 3,
    explanation:
      "Git records the configured email when it creates the commit. A change after the commit affects future commits only, and the GitHub login does not set commit metadata.",
  },
  {
    id: "git-repositories-and-the-dot-git-directory--final-1",
    question: "Which entry in `.git` tells Git the current reference or commit?",
    options: ["`config`", "`HEAD`", "`objects/`", "`refs/`"],
    correctIndex: 1,
    explanation:
      "`HEAD` holds the current reference or commit. `refs/` holds the references themselves, `objects/` holds snapshots and history data, and `config` holds repository settings.",
  },
  {
    id: "git-repositories-and-the-dot-git-directory--final-2",
    question:
      "You run `git init` and commit every day for a month. You never add a remote or make a backup. Then the disk of your laptop fails. What can you get back from GitHub?",
    options: [
      "All the commits, but not the working tree",
      "The last commit only",
      "Nothing, because the repository was only on your laptop",
      "The `.git` directory, but not the project files",
    ],
    correctIndex: 2,
    explanation:
      "A local repository is not automatically backed up remotely. The working tree and the `.git` directory were both on the disk that failed.",
  },
  {
    id: "git-architecture-working-tree-staging-area-repository--final-1",
    question:
      "A repository has 10 tracked files and no pending changes. You edit one file, stage it and commit. What does the snapshot of the new commit describe?",
    options: [
      "All 10 files, with the new version of one file",
      "The one file that you staged",
      "The lines that changed in the one file",
      "The nine files that you did not edit",
    ],
    correctIndex: 0,
    explanation:
      "The index describes the next complete tracked snapshot, not just a list of changed files. Git can reuse the content of the nine files that did not change.",
  },
  {
    id: "git-architecture-working-tree-staging-area-repository--final-2",
    question: "You edit a tracked file and run `git add` on it. Where is the new version now?",
    options: [
      "In the working tree only",
      "In the working tree and the staging area",
      "In the staging area and the commit history",
      "In the local repository and the remote",
    ],
    correctIndex: 1,
    explanation:
      "`git add` copies the selected version to the index. The file also stays in the working tree. It is not in the commit history until you run `git commit`.",
  },
  {
    id: "git-file-lifecycle-untracked-modified-staged-committed--final-1",
    question: "`git status --short` shows `AM report.py`. What happened?",
    options: [
      "The file was committed, then edited",
      "The file was edited, but never staged",
      "The file is new and Git does not track it",
      "The file is new and staged, then it was edited again",
    ],
    correctIndex: 3,
    explanation:
      "Read the two columns separately. `A` in the index column is a new staged file. `M` in the working tree column is an edit that is not staged. An untracked file shows `??`.",
  },
  {
    id: "git-file-lifecycle-untracked-modified-staged-committed--final-2",
    question:
      "The short status shows `A` in the index column for `checks.py`, and `M` in the working tree column for `load.py`. You run `git commit` now. Which change does the commit record?",
    options: [
      "The edit to `load.py` only",
      "The new file `checks.py` only",
      "Both changes",
      "Neither change",
    ],
    correctIndex: 1,
    explanation:
      "A normal commit records the index. `checks.py` is staged. The edit to `load.py` is in the working tree only, so the commit keeps the earlier version of that file.",
  },
  {
    id: "git-commits-snapshots-and-commit-hashes--final-1",
    question:
      "You need the full ID of the current commit and nothing else. Which command do you use?",
    options: [
      "`git log --oneline`",
      "`git show HEAD`",
      "`git status --short`",
      "`git rev-parse HEAD`",
    ],
    correctIndex: 3,
    explanation:
      "`git rev-parse HEAD` prints the full ID. `git log --oneline` prints abbreviated IDs with messages, and `git show HEAD` adds the metadata, message and changes.",
  },
  {
    id: "git-commits-snapshots-and-commit-hashes--final-2",
    question:
      "Two commits have the same tree, author, timestamps and message, but different parents. What is true about their IDs?",
    options: [
      "They are different, because the parent is part of the commit object",
      "They are the same, because the files are the same",
      "They are the same, because the message is the same",
      "They are different, because Git chooses each ID at random",
    ],
    correctIndex: 0,
    explanation:
      "Git calculates the ID from the contents of the commit object, which include the parent references. The ID is not random: the same contents always give the same ID.",
  },
];

export const introductionFinalQuiz: GitModule["lessons"][number] = {
  slug: "git-introduction-to-git-and-github-final-quiz",
  title: "Introduction to Git and GitHub: Final Quiz",
  subtitle:
    "15 questions on the eight lessons of this module. Answer at least 12 correctly to pass.",
  sections: [{ kind: "quiz", questions, isFinalQuiz: true }],
};
