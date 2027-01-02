---
name: git-github-lesson-structure
description: "Create or revamp Git and GitHub track lessons with the standard six-section story, commit graph animations, Git lab missions, terminal practice, takeaways and quiz. Use for any Git or GitHub lesson, module, lesson visual, or change to the Git lab."
---

# Git and GitHub Lesson Structure

Use this skill to write a lesson in the Git and GitHub track. The lesson shape matches the [Databricks skill](../databricks-lesson-structure/SKILL.md).

Read [course-creation](../course-creation/SKILL.md) first. It owns the site-wide rules. This skill adds only what is specific to Git and GitHub.

## Where things go

- Content: `src/lessons/git-github/<module>-content.ts`. All 11 modules have a file, and each lesson starts as `sections: []`. Fill the sections and keep the slug. When a module gets long, give each lesson its own file in `src/lessons/git-github/<module>/`, as module 1 does.
- Roadmap: `src/lessons/git-github/curriculum.ts` feeds `roadmap.ts` and the outline. Do not add a lesson in a second place.
- Outline: run `npm run lessons:outline` after a change. Never edit it by hand.
- Components: `src/components/git-github/<module>/`.
- Images: `src/images/git/<module>/`, as compressed JPGs with a caption. Module 1 uses `src/images/git/foundations/`.
- Renderer: `src/components/git-github/SectionRenderer.tsx` reuses the data engineering renderer. When a lesson needs its own visual, extend it there and do not change another track.

## Section order

1. Opening definition: `prose` with no heading.
2. `1. WHY`: the problem in real team work.
3. `2. INTUITION`: one analogy and an animation.
4. `3. HOW`: what changes in the working tree, the staging area, the commit graph and the refs.
5. `4. EXAMPLE`: commands with their expected output.
6. `5. TRADE-OFFS`: when to use it, when not to, and the main pitfall in a warning callout.
7. `6. PRACTICE`: only when the learner can run something. Choose the type in [Practice](#practice).
8. `takeaways`, then `quiz` last.

## Commands

- Prefer `git switch` and `git restore`. Name `git checkout` as the older form.
- Use `main` as the default branch and `origin` and `upstream` as the remote names.
- Prefer `--force-with-lease` to `--force`.
- Check GitHub features, plan limits, Actions versions and Copilot names against the official docs, because they change often.
- Say which GitHub plan a feature needs when it is not free for every repository.

## Practice

Choose by what the lesson teaches, and tell the user which type you chose.

| The lesson teaches | Practice |
| --- | --- |
| Commands that change or inspect files, commits, branches or history | Git lab, then the computer steps |
| Setup on the learner's own machine: installation, identity, SSH, sign-in | Computer steps only |
| GitHub features: pull requests, Actions, settings | A real GitHub repository that the learner can delete |
| An idea or a comparison | No `6. PRACTICE`. The end quiz is the practice |

Lessons 1.5 to 1.8 are the references for the lab.

With a lab, the section is:

1. `prose` with the `6. PRACTICE: ...` heading and one or two sentences that introduce the missions.
2. `{ kind: "git-lab", missions: ["<id>", ...] }`, with one to three missions.
3. `prose` that starts with `### Now on your computer`, then the tasks in real Git.

### Computer steps

- Work in a new throwaway repository, such as `mkdir git-practice && cd git-practice && git init`. Module 1 uses one folder, `git-foundations-lab`, from lesson 1.5 to lesson 1.8.
- Give the expected result after each task and a way to start again.
- Warn before `reset --hard`, `clean`, a rebase of shared commits or a history rewrite.
- Never include a real token, key, user name or email address.

## Git lab

The lab is a simulated terminal beside a picture of the working tree, the staging area and the repository. It runs in the browser. There is one lab for the whole track, in `src/components/git-github/lab/`:

| File | Content |
| --- | --- |
| `missions.ts` | The missions, grouped by lesson |
| `engine.ts` | The commands. `objects.ts` makes real Git IDs and `diff.ts` prints changes |
| `narrate.ts` | The sentence that explains each change |
| `GitLab.tsx`, `Places.tsx` | The interface |

### Add a mission

1. Add it to its lesson's list in `missions.ts`, and add its id to the `git-lab` section in `src/lessons/git-github/types.ts`.
2. Test only what this lesson or an earlier one teaches. Order the missions from easy to hard, and give each one a single idea.
3. Write goals that check the result, so that every correct way passes. For a mission that only inspects, check what the commands printed (`steps`).
4. Write a `coach` message for the most likely mistake: what happened, why, and what to do after Undo. Return `null` when no mistake needs Undo.
5. Write three hints that go from a question to the exact command. Put a mistake that learners often make in the play test of `compare.test.mjs`.

Put commands, file names and status codes in backticks. Use a fictional data project, and no personal details.

### Size

The lab has one fixed size that fits a 14-inch laptop without page scroll. Do not change it for one lesson. Fit the mission to these limits, which the tests check:

| Part | Limit |
| --- | --- |
| Files | 3, with names of 18 characters |
| Lines in a file | 6 of 17 characters. Two files share 10 lines and three files share 5 |
| Mission name, story, success text | 26, 170 and 150 characters |
| Goals | 3, of 80 characters |
| Hints | 130 characters each |
| Solution | 6 commands |

### Add a command

The lab must never answer with something that real Git would not do. It now has `init`, `status`, `add`, `commit`, `log`, `diff`, `restore`, `rm --cached`, `show` and `rev-parse`, on one branch and without a remote.

- Add only the forms that a lesson teaches. Every other form changes nothing and says that the lab does not support it.
- Add a script to `SCRIPTS` in `scripts/git-lab/compare.test.mjs` with the normal use, the errors and the edge cases. The test runs it in real Git and compares the output, the exit code, the files, the index and the commit ID.
- Update `HELP` in `engine.ts`, and `narrate.ts` when the command moves something new.

### Security

- Typed text stays text. Do not use `dangerouslySetInnerHTML`, `eval` or a real shell, and do not send what the learner types anywhere.
- Read a file by a typed name only with `read()` in `engine.ts`. Names such as `constructor` and `__proto__` exist on every JavaScript object.
- Keep `LIMITS` in `engine.ts`, and check new input against them.
- Do not ask for a real name, email address, token or key in a mission.

### Check it

1. Run `npm run test:git-lab` and `npx tsc --noEmit -p .`.
2. In the browser, solve each mission, and make its likely mistake.
3. Look at 1512 x 855 in light and dark mode, and at phone width. The terminal and the buttons must stay in view on the laptop size.

## Final quiz and cheatsheet

Each module ends with `git-<module>-final-quiz` and a cheatsheet. The quiz opens the gate after that level in the 3D view, so do not rename its slug.

## 3D view

The track is a railway called the Main Line, in `src/components/git-github/journey/`. The locomotive is HEAD and each cleared level adds a commit car. Follow [track-creation](../track-creation/SKILL.md) for any change to it.
