---
name: mongodb-lesson-revamp
description: "Create or revamp MongoDB track lessons with the standard six-section story, lesson image, animations, practice as a quiz or a MongoDB Atlas exercise, takeaways and quiz. Use for any MongoDB lesson, module or lesson visual."
---

# MongoDB Lesson Structure

Use this skill to create or revamp a lesson in the MongoDB track. The lesson shape matches the [Databricks skill](../databricks-lesson-structure/SKILL.md). Practice is different: MongoDB has no notebook. Each lesson uses a quiz or MongoDB Atlas.

Read [course-creation](../course-creation/SKILL.md) first. It owns the site-wide rules. This skill adds only what is specific to MongoDB.

## Choose the mode

- **Write:** no lesson text is supplied. Write it yourself; do not wait for the user.
- **Format:** the user pastes a lesson. Keep their wording and section order. Replace em dashes with colons. Turn diagrams into theme-aware components. Drop pasted links to unrelated external images and say so. Add takeaways and a quiz if the text has none.
- **Revamp:** keep the slug, route, progress ID and completion behavior unless the user asks to change them.

Slides, notes and links that the user supplies are resources, not a request to copy them. In Write and Revamp modes, take the facts and write an original explanation, examples and questions.

## Before editing

1. Read the lesson's neighbors in its module. Do not teach a topic that belongs to a later lesson.
2. Look in `src/images/mongodb/<module>/` for a supplied lesson image and open it.
3. Check syntax, driver behavior, product names and Atlas screens against the official MongoDB documentation.
4. Say when a paid cluster tier or feature is needed. Prefer the Atlas Free cluster (`M0`), and check that it supports the task.
5. Read the section types in `src/lessons/mongodb/types.ts` and `src/components/mongodb/SectionRenderer.tsx`. Do not invent a section kind.

## Lesson shape

Learner: a beginner aiming for advanced. Goals: interviews, practical projects and deep expertise. One story runs from section to section. Keep it short: a few short paragraphs per section, about 80% ASD-STE100 Simplified Technical English, no filler, no em dashes.

1. Opening definition: `prose` with no heading. An interview-ready answer.
2. Lesson `image`, when one is supplied, with `alt` and `caption`.
3. `1. WHY: ...` the problem, tied to real engineering work.
4. `2. INTUITION: ...` one analogy, then an animation.
5. `3. HOW: ...` how it works inside, about three key parts. Give each part a clear label.
6. `4. EXAMPLE: ...` a realistic scenario: `code` blocks in `mongosh` (and PyMongo when the lesson or module is about Python), an explanation, the expected result, then a code animation.
7. `5. TRADE-OFFS: ...` strengths, limits, failure modes, alternatives, when not to use. Put the main pitfall in a `callout` with tone `warn`.
8. `6. PRACTICE: ...` only for a choice or Atlas lesson. See below.
9. `takeaways`, then `quiz` last (about five questions).

Do not add a "Conclusion" callout or a "Next lesson" teaser.

## Practice: quiz, choice practice or Atlas

Choose one type for each lesson, and tell the user which one you chose.

| Lesson teaches | Practice |
| --- | --- |
| A concept, a comparison or a design choice (CAP, NoSQL models, BSON types, embed or reference) | Quiz |
| Designing documents or picking a database for a requirement | Choice practice |
| Something the learner can run or inspect (queries, writes, indexes, aggregation, Atlas setup, drivers) | Atlas |

### Quiz practice

The end-of-lesson quiz is the practice. Do not add a `6. PRACTICE` section or a second quiz: the lesson page tracks completion from one quiz.

At least two questions give a scenario with documents, a requirement or a failure, and ask the learner to decide.

### Choice practice

The learner reads a requirement and selects the right option. Use the `mongodb-choice-practice` section (`src/components/mongodb/ChoicePractice.tsx`). Put a short `6. PRACTICE` prose section before it. Give each task a `title`, a `requirement` and three or four `options`, with one `correct` and `feedback` on every option, and give the section a `summary`. An option is a complete JSON document (`code`) or a short name (`label`). Each wrong option shows one real mistake. Vary the position of the correct option.

Do not ask a beginner to type values or field names that the lesson has not given.

### Atlas practice

The learner does the work in their own Atlas cluster. The site does not run or check it.

1. Scenario: one or two sentences, continuing the lesson's story.
2. Tool: say where to work. Use `Data Explorer` for browsing and filters, `mongosh` for commands, and PyMongo for Python modules. Do not give setup steps again if `atlas-and-data-explorer` or a later setup lesson covers them; link to that lesson.
3. Data: an Atlas sample dataset such as `sample_mflix`, or a Cycle Depot fixture with its full seed code.
4. Tasks: two to four, in order.
5. Check: after each task, give the exact expected result (count, field values or plan stage) so the learner can verify it.
6. Reset: for any write or index task, give the command that restores the starting state.

Rules:

- Writes and index changes go in a practice database named `stackblueprint_practice`. Never tell the learner to change sample data or production data.
- Seed scripts are safe to run twice. State what they delete.
- Never put a real connection string, user name or password in a lesson. Use placeholders such as `<username>`.
- Do not claim a result that you did not run or confirm. Say that it is untested on Atlas unless you ran it there.

The end quiz still follows the takeaways.

## Highlighting

- Wrap tools, operators and key terms in backticks. They render as mint chips: `$match`, `BSON`, `Data Explorer`.
- Mark a term once per paragraph. Do not chip ordinary words.
- Keep `**bold**` for labels such as `Limitation:`, `Examples:`, `Step 1:` and `Scenario:`.
- Do not use `^^text^^`.
- Quiz text supports backticks only.
- Text color and weight are global in `src/styles.css`. Do not set them per lesson.

## Code blocks

`code` sections render with `src/components/mongodb/CodeBlock.tsx`: syntax colours, a coloured name tag and a copy button. Write the caption as `Tag: what it does`, such as `MongoDB: Retrieve products by category`. Set `language` to `javascript`, `json`, `bash`, `sql` or `cypher`.

## MongoDB accuracy

- Use documents, collections, fields, nested objects and arrays directly. An SQL comparison may orient the learner, but do not imply that rows, joins or `NULL` behave the same way.
- Label each code block with its environment. JSON, Extended JSON, `mongosh` and PyMongo are not interchangeable.
- Check edge cases: missing field or explicit null, scalar or array match, projection, replacement or operator update.
- For aggregation, show the document shape that enters and leaves each stage. A teaching animation is not the engine's physical execution order.
- Do not imply a result order without a sort. Add a tie-breaker when the order must be stable.
- For indexes and performance, use inspected plans or documented behavior. Do not invent timings or scan counts.
- When the lesson uses Cycle Depot, take values from the project's data (`src/components/sql-playground/content/cycledepot.ts`) and label any field that you add or omit.

## Images

- Put each image in the folder of its own module: `src/images/mongodb/<module>/`. `<module>` is the module slug in the roadmap and the route, such as `nosql-concepts`, `getting-started-atlas` or `mongodb-indexes`. Create the folder if it does not exist. Do not put images in the `mongodb/` root or in another module's folder.
- Import them into the content file.
- Ship a compressed JPG, not a multi-megabyte PNG. With `ffmpeg`: `ffmpeg -i in.png -vf scale=2560:-2 -q:v 2 out.jpg`.
- Check that small text in the image is still sharp.
- Use the `image` section, which renders `ZoomableImage` with a caption. For several related images, use `image-carousel` with the shared component. Add that section kind to the MongoDB renderer first if it is missing.

## Animations

Put components in `src/components/mongodb/<module>/`. Match the Databricks animation style: code editor with highlighted lines, values that fly between panels, an output console and step controls. The reference player is `src/components/databricks/fundamentals/FlowPlayer.tsx`.

Keep MongoDB rendering and controls in `src/components/mongodb/`. Write a `Scene` for `src/components/mongodb/FlowPlayer.tsx`, the MongoDB copy of that player. Do not change Databricks or SQL files for MongoDB work.

To register an animation:

1. Add the id to the `mongodb-visual` union in `src/lessons/mongodb/types.ts`.
2. Add the component to `VISUALS` in `src/components/mongodb/SectionRenderer.tsx`.
3. Add the section to the lesson.

Two kinds:

- **Analogy scene** (INTUITION): drawn SVG with objects that move. Analogy on the left, matching MongoDB concept on the right, stacked on mobile.
- **Code scene** (EXAMPLE): the operation, the documents that move through it and the result.

Show documents or requests moving, not highlighted boxes. If you simplify real output in an animation, tell the user.

## Registration

- Content: `src/lessons/mongodb/<module>/<lesson-slug>.ts`.
- Curriculum: in `src/lessons/mongodb/curriculum.ts`, replace the placeholder that has the same slug with the imported lesson. Lesson pages read this file. The sidebar, roadmap and 3D map read a copy in `src/lessons/outline/mongodb/`, which the dev server and the build generate. Do not edit that copy.
- The track page `src/routes/mongodb/index.tsx` reads the roadmap. Do not create a second registry.
- A placeholder lesson has no content or `sections: []`.
- If a module has a final quiz and a cheatsheet, keep them last and follow [sql-module-quiz](../sql-module-quiz/SKILL.md) and [sql-module-cheatsheet](../sql-module-cheatsheet/SKILL.md) for structure, with MongoDB content.

## Module and lesson pages

The lesson route already adds the background (`MongoBackdrop`), the solid sheet behind the text and the `QuizGate` above a final quiz. Do not add them in a lesson. A new module also needs a `landmark` and three `objectives` in `src/components/mongodb/journey/theme.ts`. For any change to those pages or the roadmap, follow [track-creation](../track-creation/SKILL.md).

The final quiz slug is `mongodb-module-<number>-final-quiz`. Passing it with 80% opens the next level.

## Quiz

About five questions on material that the lesson taught. Include a result or document-shape question, a pick-the-approach question, a pick-the-correct-query question and the main pitfall. A concept lesson with no queries uses a scenario question in place of the query question. Prefix each `id` with the slug and add an `explanation`.

## Verify

```bash
npx prettier --write src/lessons/mongodb src/components/mongodb
npx tsc --noEmit -p .
npx eslint src/components/mongodb src/lessons/mongodb
npm run rivet:lessons
```

Then open the lesson in the dev server. Check each animation step, the quiz, completion, previous and next links, light and dark themes, a mobile width, and that no raw markup shows. Report which practice type the lesson uses and whether you ran its tasks on Atlas.
