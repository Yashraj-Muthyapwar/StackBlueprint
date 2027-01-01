---
name: git-github-lesson-structure
description: "Create or revamp Git and GitHub track lessons with the standard six-section story, commit graph animations, terminal practice, takeaways and quiz. Use for any Git or GitHub lesson, module or lesson visual."
---

# Git and GitHub Lesson Structure

Use this skill to write a lesson in the Git and GitHub track. The lesson shape matches the [Databricks skill](../databricks-lesson-structure/SKILL.md).

Read [course-creation](../course-creation/SKILL.md) first. It owns the site-wide rules. This skill adds only what is specific to Git and GitHub.

## Where things go

- Content: `src/lessons/git-github/<module>-content.ts`. All 11 modules have a file, and each lesson starts as `sections: []`. Fill the sections and keep the slug.
- Roadmap: `src/lessons/git-github/curriculum.ts` feeds `roadmap.ts` and the outline. Do not add a lesson in a second place.
- Outline: run `npm run lessons:outline` after a change. Never edit it by hand.
- Components: `src/components/git-github/<module>/`.
- Images: `src/images/git-github/<module>/`, as compressed JPGs with a caption.
- Renderer: `src/components/git-github/SectionRenderer.tsx` reuses the data engineering renderer. When a lesson needs its own visual, extend it there and do not change another track.

## Section order

1. Opening definition: `prose` with no heading.
2. `1. WHY`: the problem in real team work.
3. `2. INTUITION`: one analogy and an animation.
4. `3. HOW`: what changes in the working tree, the staging area, the commit graph and the refs.
5. `4. EXAMPLE`: commands with their expected output.
6. `5. TRADE-OFFS`: when to use it, when not to, and the main pitfall in a warning callout.
7. `6. PRACTICE`: only when the learner can run something.
8. `takeaways`, then `quiz` last.

## Commands

- Prefer `git switch` and `git restore`. Name `git checkout` as the older form.
- Use `main` as the default branch and `origin` and `upstream` as the remote names.
- Prefer `--force-with-lease` to `--force`.
- Check GitHub features, plan limits, Actions versions and Copilot names against the official docs, because they change often.
- Say which GitHub plan a feature needs when it is not free for every repository.

## Practice

- Work in a new throwaway repository, such as `mkdir git-practice && cd git-practice && git init`.
- Give the expected result after each task and a way to start again.
- Warn before `reset --hard`, `clean`, a rebase of shared commits or a history rewrite.
- Never include a real token, key, user name or email address.

## Final quiz and cheatsheet

Each module ends with `git-<module>-final-quiz` and a cheatsheet. The quiz opens the gate after that level in the 3D view, so do not rename its slug.

## 3D view

The track is a railway called the Main Line, in `src/components/git-github/journey/`. The locomotive is HEAD and each cleared level adds a commit car. Follow [track-creation](../track-creation/SKILL.md) for any change to it.
