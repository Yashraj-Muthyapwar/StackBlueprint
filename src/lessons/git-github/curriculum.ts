import {
  Bot,
  CirclePlay,
  CircleQuestionMark,
  FileText,
  FolderGit2,
  GitBranch,
  GitCommitHorizontal,
  GitPullRequest,
  Globe,
  RotateCcw,
  ShieldCheck,
  SquareKanban,
  Terminal,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { isFinalQuiz } from "@/components/journey/rules";
import type { RoadmapSection } from "../roadmap";
import type { GitModule } from "./types";
import { introduction } from "./introduction-to-git-and-github-content";
import { essentialCommands } from "./essential-git-commands-content";
import { branching } from "./branching-merging-and-rebasing-content";
import { remotes } from "./remote-repositories-content";
import { undoing } from "./undoing-recovering-and-git-internals-content";
import { repositories } from "./github-repositories-and-cli-content";
import { collaboration } from "./collaboration-and-team-workflows-content";
import { projectManagement } from "./project-management-and-open-source-content";
import { actions } from "./github-actions-and-ci-cd-content";
import { security } from "./github-security-and-administration-content";
import { modernTools } from "./modern-github-development-tools-content";

const isExtra = (slug: string) => isFinalQuiz(slug) || slug.endsWith("-cheatsheet");

function gitModule(number: number, module: GitModule, icon: LucideIcon) {
  const path = `/git-github/${module.slug}`;
  return {
    icon,
    module: {
      ...module,
      title: `${number}. ${module.title}`,
      path,
      lessons: module.lessons.map((lesson, index) => ({
        ...lesson,
        title: isExtra(lesson.slug) ? lesson.title : `${number}.${index + 1} ${lesson.title}`,
        path: `${path}/${lesson.slug}`,
      })),
    },
  };
}

const phases = [
  {
    title: "Phase 1 — Git Foundations",
    blurb: "Learn what version control is, then run a repository on your own.",
    patterns: [
      gitModule(1, introduction, GitCommitHorizontal),
      gitModule(2, essentialCommands, Terminal),
    ],
  },
  {
    title: "Phase 2 — Professional Git",
    blurb: "Work on branches, synchronize with remotes, and recover from any mistake.",
    patterns: [
      gitModule(3, branching, GitBranch),
      gitModule(4, remotes, Globe),
      gitModule(5, undoing, RotateCcw),
    ],
  },
  {
    title: "Phase 3 — GitHub Ecosystem",
    blurb: "Manage repositories, review code with a team, and contribute to open source.",
    patterns: [
      gitModule(6, repositories, FolderGit2),
      gitModule(7, collaboration, GitPullRequest),
      gitModule(8, projectManagement, SquareKanban),
    ],
  },
  {
    title: "Phase 4 — DevOps, Automation and Security",
    blurb: "Automate delivery, protect your code, and use the modern GitHub tools.",
    patterns: [
      gitModule(9, actions, CirclePlay),
      gitModule(10, security, ShieldCheck),
      gitModule(11, modernTools, Bot),
    ],
  },
];

export const GIT_MODULES = phases.flatMap((phase) => phase.patterns.map(({ module }) => module));

export const GIT_SECTIONS: RoadmapSection[] = phases.map((phase) => ({
  ...phase,
  patterns: phase.patterns.map(({ module, icon }) => ({
    slug: module.slug,
    title: module.title,
    blurb: module.blurb,
    path: module.path,
    lessons: module.lessons.map(({ slug, title, path }) => ({
      slug,
      title,
      path,
      icon: isFinalQuiz(slug) ? CircleQuestionMark : slug.endsWith("-cheatsheet") ? FileText : icon,
    })),
  })),
}));
