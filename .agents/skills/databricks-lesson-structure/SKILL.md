---
name: databricks-lesson-structure
description: "Create or revamp Databricks track lessons with the standard six-section story, lesson image, animations, downloadable practice notebook, takeaways and quiz. Use for any Databricks lesson, module or lesson visual."
---

# Databricks Lesson Structure

Use this skill to create or revamp a lesson in the Databricks track. Reference lessons: `databricks-what-is-databricks` and `databricks-evolution-of-data-architectures` in `src/lessons/databricks/fundamentals-content.ts`.

Read [course-creation](../course-creation/SKILL.md) first. It owns the site-wide rules. This skill adds only what is specific to Databricks. `AGENTS.md` section 6 is the short form of these rules.

## Choose the mode

- **Write:** no lesson text is supplied. Write it yourself; do not wait for the user.
- **Format:** the user pastes a lesson. Keep their wording and section order. Replace em dashes with colons. Turn diagrams into theme-aware components. Drop pasted links to unrelated external images and say so. Add takeaways and a quiz if the text has none.
- **Revamp:** keep the slug, route, progress ID and completion behavior unless the user asks to change them.

## Before editing

1. Read the lesson's neighbors in its module. Do not teach a topic that belongs to a later lesson.
2. Look in the module's folder in `src/images/databricks/` for a supplied lesson image and open it.
3. Check APIs and product names against official Databricks documentation. Prioritize Azure Databricks and give the AWS equivalent where relevant.
4. Say when a paid or enterprise feature is needed. Prefer Databricks Free Edition.

## Lesson shape

Learner: a beginner aiming for advanced. One story runs from section to section. Keep it short: a few short paragraphs per section, about 80% ASD-STE100 Simplified Technical English, no filler, no em dashes.

1. Opening definition: `prose` with `heading: ""`. An interview-ready answer.
2. Lesson `image`, when one is supplied, with `alt` and `caption`.
3. `1. WHY: ...` the problem, tied to real engineering work.
4. `2. INTUITION: ...` one analogy, then an animation.
5. `3. HOW: ...` how it works inside, about three key parts. Name each part with a `### ` line in the prose body.
6. `4. EXAMPLE: ...` a realistic scenario in PySpark and Spark SQL: `code` cells, an explanation, the expected output as a `table`, then a code animation.
7. `5. TRADE-OFFS: ...` strengths, limits, failure modes, alternatives, when not to use.
8. `6. PRACTICE: ...` scenario, dataset, task `list`, then `databricks-notebook`.
9. `takeaways`, then `quiz` last (about five questions).

Quiz: include an output-shape question, a pick-the-approach question, a pick-the-correct-code question and the main pitfall. Prefix each `id` with the slug and add an `explanation`.

## Highlighting

- Wrap tools and key terms in backticks. They render as teal chips: `PostgreSQL`, `Delta Lake`, `OLTP`, `lakehouse`.
- Mark a term once per paragraph. Do not chip ordinary words.
- Keep `**bold**` for labels such as `Limitation:`, `Examples:`, `Step 1:` and `Scenario:`.
- Do not use `^^text^^` in Databricks lessons.
- Table cells render as plain text. Quiz text supports backticks only.
- Text color and weight are global in `src/styles.css`. Do not set them per lesson.

## Images

- Put each image in a folder for its module: `src/images/databricks/<module>/`. Module 1 uses `foundations`; other modules use the module slug. Import images into the content file.
- Ship a compressed JPG, not a multi-megabyte PNG. With `ffmpeg`: `ffmpeg -i in.png -vf scale=2560:-2 -q:v 2 out.jpg`.
- Check that small text in the image is still sharp.

## Animations

Put components in `src/components/databricks/<module>/`. Build each one as a `Scene` for `fundamentals/FlowPlayer.tsx`. To register it:

1. Add the id to the `databricks-visual` union in `src/lessons/databricks/types.ts`.
2. Add the component to `VISUALS` in `src/components/databricks/SectionRenderer.tsx`.
3. Add `{ kind: "databricks-visual", id, caption }` to the lesson.

Two kinds:

- **Analogy scene** (INTUITION): drawn SVG with objects that move. Analogy on the left, matching Databricks concept on the right, stacked on mobile. Use `render` on the `Scene`. Example: `InventoryStory.tsx`.
- **Code scene** (EXAMPLE): code editor with highlighted lines, values that fly between panels, an output console and step controls. Example: `RawSalesFlow.tsx`.

Show data or requests moving, not highlighted boxes. If you simplify real output in an animation, tell the user.

## Practice notebook

Save it as `public/notebooks/databricks/<module>-<lesson>-<name>.py`, in Databricks source format (`# Databricks notebook source`, `# COMMAND ----------`, `# MAGIC`).

- Include the worked example, the dataset, one cell per task and a check after each task.
- Each check uses `assert` with a helpful message and prints `PASS: Task N`.
- Never assume a catalog or schema name. Copy `use_course_schema()` from `01-01-introduction-to-databricks.py`, which finds a writable catalog and uses the schema `databricks_course`.
- State in the header which tables the notebook overwrites.

## Registration

- Content: `src/lessons/databricks/<module>-content.ts`. Replace the placeholder whose topic matches; keep placeholders as `sections: []`.
- `curriculum.ts` builds the paths and lesson numbers from these files. Do not number titles by hand. The sidebar, roadmap and 3D view read a copy in `src/lessons/outline/databricks/`, which the dev server and the build generate. Do not edit that copy.
- The last two lessons of a module are the final quiz and the cheatsheet. Keep new lessons before them.
- For those two, follow [sql-module-quiz](../sql-module-quiz/SKILL.md) and [sql-module-cheatsheet](../sql-module-cheatsheet/SKILL.md) for structure, with Databricks content.

## Module and lesson pages

The lesson route already adds the background (`ZoneBackdrop`), the solid sheet behind the text and the Data Quality Gate above a final quiz. Do not add them in a lesson. A new module also needs three `objectives` in `src/components/databricks/journey/theme.ts` and a machine in the 3D view. For any change to those pages or the roadmap, follow [track-creation](../track-creation/SKILL.md).

The final quiz slug ends in `-final-quiz`. Passing it with 80% opens the next level.

## Verify

```bash
npx prettier --write src/lessons/databricks src/components/databricks
npx tsc --noEmit -p .
npx eslint src/components/databricks src/lessons/databricks
npm run rivet:lessons
```

Then open the lesson in the dev server. Check each animation step, light and dark themes, a mobile width, and that no raw markup shows. You cannot run the notebook from the dev server: say that it is untested on Databricks unless you ran it there.
