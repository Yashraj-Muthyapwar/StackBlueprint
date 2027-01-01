import img from "@/images/git/foundations/1.4_Git_Installation_and_Configuration.jpg";
import type { GitModule } from "../types";

export const installationAndConfiguration: GitModule["lessons"][number] = {
  slug: "git-installation-and-configuration",
  title: "Git Installation and Configuration",
  subtitle: "Install Git, then set the name and email that your commits record.",
  sections: [
    {
      kind: "prose",
      body: [
        "**Git installation** makes the Git command-line program available on your computer.",
        "**Configuration** sets preferences and the identity recorded in future commits.",
      ],
    },
    {
      kind: "image",
      src: img,
      alt: "Infographic of four steps: install Git, verify with git --version, configure the name and email, and check the settings",
      caption: "Install, verify, configure and check",
    },
    {
      kind: "prose",
      heading: "1. WHY: A commit needs an author",
      body: [
        "Before you can record a commit, Git needs author information.",
        "Consistent configuration avoids unexpected identity and repository settings.",
      ],
    },
    {
      kind: "prose",
      heading: "2. INTUITION: Set up the camera before the photo",
      body: [
        "Installing Git is like installing a camera.",
        "Configuration sets the photographer name and default settings before taking pictures.",
      ],
    },
    {
      kind: "git-analogy",
      id: "camera",
      caption: "Set the name once, and every new record carries it",
    },
    {
      kind: "prose",
      heading: "3. HOW: From installation to a checked identity",
      body: [
        "**1.** Check whether Git is installed with `git --version`.",
        "**2.** If it is missing, use the official installer or your operating system package manager.",
        "**3.** Configure an author name and email for future commits.",
        "**4.** Verify the configuration. A repository-specific setting can override the global setting.",
      ],
    },
    {
      kind: "prose",
      heading: "4. EXAMPLE: Set your identity",
      body: [
        "**macOS:** open Terminal and run `git --version`. If Git is not available, follow the download link in GitHub Docs.",
        "**Windows:** use Git Bash after installation.",
        "**Linux:** use a terminal.",
      ],
    },
    {
      kind: "code",
      language: "bash",
      caption: "Verify Git, set your identity, then read it back",
      code: `git --version
git config --global user.name "Your Name"
git config --global user.email "YOUR_EMAIL"
git config --global user.name
git config --global user.email`,
    },
    {
      kind: "git-commands",
      id: "set-identity",
      caption: "With a value, git config stores a setting. Without a value, it reads the setting",
    },
    {
      kind: "prose",
      heading: "5. TRADE-OFFS: What the identity does and does not do",
      body: [],
    },
    {
      kind: "list",
      items: [
        "Global configuration applies to your user account across repositories, subject to overrides.",
        "Use your GitHub-provided `noreply` email if you want to keep your personal email private when publishing commits.",
        "Changing values affects future commits. It does not rewrite existing history.",
      ],
    },
    {
      kind: "callout",
      tone: "warn",
      title: "Commit identity is not your GitHub login",
      body: "The name and email are commit metadata, not GitHub login credentials.",
    },
    {
      kind: "prose",
      heading: "6. PRACTICE: Verify Git and configure your author identity",
      body: [
        "**1.** Run `git --version`. If Git is missing, follow the official installation instructions.",
        "**Expected result:** a Git version appears. Your number can be different from the one in this lesson.",
        "**2.** Check any existing name and email before changing them.",
      ],
    },
    {
      kind: "code",
      language: "bash",
      caption: "Read the current values",
      code: `git config --global user.name
git config --global user.email`,
    },
    {
      kind: "prose",
      body: [
        "**Expected result:** your current values, or no output if they are not set. Write down the current values if you want to restore them later.",
        "**3.** Set the author name and email you want to use. Substitute your own values in the example.",
      ],
    },
    {
      kind: "code",
      language: "bash",
      caption: "Use your own name and email",
      code: `git config --global user.name "Your Name"
git config --global user.email "YOUR_EMAIL"`,
    },
    {
      kind: "prose",
      body: [
        "**Expected result:** no output. Git prints nothing when it stores a setting.",
        "**4.** Run the two `git config` queries from task 2 again to verify the result.",
        "**Expected result:** the queries display your chosen identity.",
      ],
    },
    {
      kind: "callout",
      tone: "info",
      title: "Keep it private",
      body: "Do not share private email or tokens in screenshots.",
    },
    {
      kind: "references",
      items: [
        {
          title: "GitHub Docs: Set up Git",
          href: "https://docs.github.com/en/get-started/git-basics/set-up-git",
        },
        {
          title: "GitHub Docs: Setting your username",
          href: "https://docs.github.com/en/get-started/git-basics/setting-your-username-in-git",
        },
        {
          title: "GitHub Docs: Email addresses",
          href: "https://docs.github.com/en/account-and-profile/concepts/email-addresses",
        },
      ],
    },
    {
      kind: "takeaways",
      items: [
        "`git --version` shows whether Git is installed.",
        "`user.name` and `user.email` set the identity recorded in future commits.",
        "A repository-specific setting can override the global setting.",
        "The name and email are commit metadata, not login credentials.",
        "A new value does not rewrite existing history.",
      ],
    },
    {
      kind: "quiz",
      questions: [
        {
          id: "git-installation-and-configuration-existing-commits",
          question:
            "You change `user.email` in your global configuration. What happens to the commits you already made?",
          options: [
            "Git updates the email in all of them",
            "Nothing. The new value affects future commits only",
            "Git deletes the commits with the old email",
            "Git updates only the last commit",
          ],
          correctIndex: 1,
          explanation:
            "The identity is recorded in a commit when you create it. Changing the configuration does not rewrite existing history.",
        },
        {
          id: "git-installation-and-configuration-override",
          question:
            "Your global email is correct, but commits in one repository have a different email. What is the most likely reason?",
          options: [
            "Git is not installed correctly",
            "You are not signed in to GitHub",
            "That repository has its own setting, which overrides the global one",
            "Global configuration works only once",
          ],
          correctIndex: 2,
          explanation:
            "Global configuration applies across your repositories, but a repository-specific setting can override it. The GitHub login is not involved.",
        },
      ],
    },
  ],
};
