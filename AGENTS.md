## Course & Content Creation Guidelines

When acting on requests to create lessons, chapters, or tracks in this project, you MUST adhere to the following rules to ensure uniformity, high quality, and architectural consistency:

### 1. Global UI & Component Uniformity
* **Reusable Core Components**: We use a unified design system. Before creating custom UI elements from scratch, always look for and use existing main components (like standard chips, buttons, cards, progress bars) to ensure consistency across the website without making a complex new setup.
* **Progress Bars**: Every chapter in a course MUST have a progress bar that is uniform in design across the entire website.
* **Chips, Buttons, and Cards**: All chips, buttons, cards, and similar UI elements used within chapters and lessons must follow the exact same visual language and be uniform across the entire website.

### 2. Lesson Creation
* **Component Architecture**: Always create a separate components folder under `src/components/[course-name]` for that specific course for any unique elements. However, prioritize using the global reusable components whenever possible. Custom animations or section renders specific to the course should be placed in this folder.
* **Content Quality**: 
  * The lesson content must be perfect, 100% free from plagiarism, and strictly avoid "AI Slop" or generic filler text.
  * Do NOT use em dashes in the lesson text.
* **Images**: Whenever an image is included in a lesson, you must use the project's main image component (e.g., the zoomable image component) to enable the standard on-click expansion effect. **You MUST also always include a descriptive `caption` string alongside every `image` block.**
* **Multiple Images**: When a single lesson section needs to display multiple related images, you MUST use the `image-carousel` section type to combine them into a single slider component for a uniform UX. Do NOT stack multiple separate `image` kinds consecutively.
* **Key Takeaways**: Every lesson must end with a clearly defined "Key Takeaways" section.
* **Quizzes & Completion**: 
  * A Quiz section should be added if appropriate for the lesson content, though it can be skipped if not applicable.
  * If a quiz is present, it MUST ALWAYS be placed at the very end of the lesson content (i.e., AFTER the Key Takeaways section).
  * You MUST ALWAYS add a button to mark the lesson as completed at the end of the lesson, regardless of whether a quiz is present.
* **Placeholders**: If a lesson is just a placeholder (i.e., its content is coming soon), its `sections` array MUST be completely empty (`sections: []`). Do NOT add prose sections that say "Placeholder...". This ensures the global `LessonLayout` correctly intercepts the state and renders the stylized "Lesson Content Coming Soon" UI.

### 3. Track Creation
Follow `.agents/skills/track-creation/SKILL.md` for every new track, and for any change to a track roadmap, module page or lesson page background. It is the full rule set. This is the short form.
* **Reference tracks**: Databricks (`/databricks`) and MongoDB (`/mongodb`). Copy their structure, not their theme.
* **3D view**: a real themed place that explains the subject, with one landmark for each module. It is the default view.
* **List view**: the shared `TrackIndexLayout`, the same in every new track. When an existing track gets a 3D view, its current page becomes the List view with no changes.
* **Module and lesson pages**: the same place as the 3D view, as a still, flat backdrop. Module pages use `LevelPage`. Lesson pages use `LessonLayout` on a solid sheet.
* **Scroll**: all 3D views use `src/components/journey/world/scroll.ts`. Do not write another scroll or camera motion.
* **Fallback**: without WebGL, the page switches to the List view.

### 4. Navigation, Visibility & Registration Checklist
Whenever you are asked to add, create, or rewrite a lesson (from any module or track), you MUST automatically complete the following checklist to ensure the new content is visible, routes correctly, and renders perfectly:
- [ ] **Content Registry (`src/lessons/[track-name]/`)**: Add the lesson content, with the same `slug` as the roadmap. Some tracks have one content file for each module, and others have a `curriculum.ts`.
- [ ] **Outline (`src/lessons/outline/`)**: Generated from the content files. Never edit it by hand. The dev server and the build update it, or run `npm run lessons:outline`. The sidebar, search, track pages and page titles read it.
- [ ] **Global Roadmap (`src/lessons/roadmap.ts`)**: Tracks with a `curriculum.ts` (Databricks, MongoDB, Git and GitHub, Rust) fill the roadmap from the outline, so check the result and do not add the lesson twice. For the other tracks, add the lesson slug, title and exact `path` (e.g. `path: "/python/file-handling/file-basics"`).
- [ ] **Track Index**: Most track pages read the roadmap and need no change. Pandas, Python, System Design, Terraform and Web Scraping keep their own list of modules in `src/routes/[track-name]/index.tsx`, and SQL keeps its list in `src/components/sql/journey/SqlTrackList.tsx`. For those tracks, update that list too, and include the `path` data its cards need.
- [ ] **Section Renderer (`src/components/[track-name]/SectionRenderer.tsx`)**: Ensure the track's `SectionRenderer` properly implements all required section types used in your content (especially `quiz`, `image-carousel`, `takeaways`). Do not assume they are implemented by default; verify and add them if they are missing.

### 5. SQL Lesson Template (follow for every SQL lesson, based on `group-by-vs-window`)
When the user supplies lesson content for a SQL lesson, keep their wording exactly and only format it into this structure. Reference implementation: the `groupByVsWindow` lesson in `src/lessons/sql/window-functions-content.ts`.

**Section order (numbered headings in the same `N. NAME: subtitle` style):**
1. `1. WHY: ...` prose (+ the lesson's data as a `table`), then a `callout` (tone `info`) for the core idea.
2. `2. INTUITION: ...` prose, then a visual (see below), then a `callout` titled "The key difference" using the user's wording.
3. `3. HOW: ...` prose with `A.` / `B.` sub-headings. Each approach gets a `code` block (`language: "sql"`, with a `caption`). Include a syntax `code` block (`language: "text"`) plus a `table` titled "Reading the syntax" (Part / Role / Required?) whenever the lesson introduces new syntax. Explain conceptual steps in `prose` after the code. No animation in this section.
4. `4. EXAMPLE: ...` a short prose lead-in, then the step-by-step SQL `animation` (required), then the outputs as `table`s with captions (one per result, with row counts in the prose).
5. `5. TRADE-OFFS: ...` a `table` (Requirement / Preferred approach), a `callout` (tone `warn`) plus `code` blocks (fails / works) for the main pitfall, and a `list` section titled "Important limitations" for the rest. Never use a table for limitations.
6. `6. PRACTICE: Your turn` a prose section with `body: []`, then one `sql-practice` section. Do not repeat the task text as prose, and never label practice as "Task A" or "Task B".
7. `takeaways` (always last content section), then `quiz`, which is always the very last section. The lesson page adds the mark-complete button.

**Formatting rules:**
- Put SQL keywords, functions and identifiers in backticks inside prose, callouts, list items and takeaways (`GROUP BY`, `OVER`, `WHERE`). Use `**bold**` for the key term being taught. Table cells render plain text, so do not rely on backticks there.
- No em dashes. Use the user's wording; do not add filler.
- Use `list` for bullets (`{ kind: "list", heading, items }`), never a table.

**Visuals (pick what fits, do not use ASCII diagrams):**
- Simple intuition animation: a small React component in `src/components/sql/<topic>/` registered as a `visual` section (see `TwoRoomsVisual.tsx`, people and rooms, not a database table). Add its `id` to the `visual` section type in `foundations-content.ts` and `SectionRenderer.tsx`.
- Step-by-step SQL animation: `animation` section using `Stage[]` in `src/components/sql/<topic>/`, registered in `src/components/sql/animation-registry.ts`.

**Practice (inline SQL sandbox, not a link to the playground):**
1. Add the lesson's small tables to `DDL`, the seed statements, the `tables` info and `SCHEMA_HINT` in `src/components/sql-playground/db/dataset.ts` (Cycle Depot already has `orders` and `employees`, so use new names such as `customer_orders` and `staff_salaries`) and update the dataset stats in `src/components/sql-playground/db/datasets/index.ts`.
2. Add a challenge to `src/components/sql-playground/challenges/definitions.ts` (`group: "windows"` for window lessons) with `starterSql`, three `hints`, `solutionSql`, a hand-indented `solutionDisplay`, and a `result-set` validator. Add a matching entry to `src/components/sql-playground/content/practice.ts`.
3. In the lesson use `{ kind: "sql-practice", challengeId, title, prompt, playgroundHref }`. It runs in `src/components/sql/sandbox/` (isolated worker, read-only transaction, 5 second timeout) and the query check in `challenges/query-policy.ts` blocks writes. Reveal solution stays locked until the learner runs a query once. Do not weaken these.

**Quiz:** 4 questions, include a row-count or output-shape question, a pick-the-right-approach question, a pick-the-correct-query question, and the main pitfall. Give each a unique `id` prefixed with the lesson slug and an `explanation`.

**After writing a lesson:** run `npx tsc --noEmit -p .` and `npm run rivet:lessons`, open the lesson in the dev server, run the practice with a correct and a wrong query, and check dark mode. Then complete the registration checklist in section 4 (roadmap, track index, content registry, SectionRenderer).

### 6. Databricks Lesson Template (references: `databricks-what-is-databricks`, `databricks-evolution-of-data-architectures`)
Follow `.agents/skills/databricks-lesson-structure/SKILL.md` for the full rules. This is the short form.

Claude writes the Databricks lesson content itself; do not wait for the user to supply it. If the user does paste a lesson, use their wording (replace em dashes with colons) and their section order, and turn their diagrams into theme-aware components.

**Learner:** beginner aiming for advanced. Goals: interviews, practical projects, deep expertise. Teach what it is, why it exists, how it works internally, how to implement it, when to use it and when not to.

**Order** (numbered headings are `N. NAME: subtitle`):
- Opening definition: `prose` with no heading. An interview-ready answer.
- The lesson image, when one is supplied (compressed JPG in the module's folder, such as `src/images/databricks/foundations/`, with a caption).
- `1. WHY`: the problem it solves, tied to real engineering work.
- `2. INTUITION`: one memorable analogy and an animation, before technical detail.
- `3. HOW`: how it works inside, about three key parts, each named with a `### ` line.
- `4. EXAMPLE`: realistic scenario, PySpark and Spark SQL, explanation, expected output, code animation.
- `5. TRADE-OFFS`: advantages, limitations, failure modes, alternatives, when not to use.
- `6. PRACTICE`: scenario, dataset, tasks, then the `databricks-notebook`.
- `takeaways`, then `quiz` last.

**Length and focus (preferred by the user):** keep it short, with one story from section to section. Do not teach topics that belong to later lessons in the curriculum.

**Style:** about 80% ASD-STE100 Simplified Technical English. Short sentences, consistent terms, explain new terms, no filler, no em dashes, structure over long paragraphs.

**Highlighting:** wrap tools and key terms in backticks (teal chips), once per paragraph. Keep `**bold**` for labels such as `Limitation:` and `Examples:`. Do not use `^^text^^`. Text color and weight are global in `src/styles.css`.

**Practice:** always a downloadable notebook plus the Free Edition link, with an assertion after each task that prints PASS. Never assume a catalog or schema name: copy `use_course_schema()` from the 1.1 notebook.

**Technical rules:** prioritize Azure Databricks and give AWS equivalents where relevant. Use Free Edition when it supports the task, and say when a paid or enterprise feature is needed. Build portfolio projects progressively. Use the two supplied books (Alhussein, Associate Study Guide; Malhotra, Ultimate Data Engineering with Databricks, both under `/Volumes/Software/PDF BOOKS/Data Engineering/Databricks/`) without copying their wording, check current names and APIs against official docs, and give the modern equivalent of outdated technology.

**Visuals:** code and data-flow animations in the style of the Python OOP lessons (code editor with highlighted lines, values flying between panels, output console, step controls). Write a `Scene` for `fundamentals/FlowPlayer.tsx` (see `RawSalesFlow.tsx`), with components in `src/components/databricks/<module>/`, registered in `VISUALS` in `SectionRenderer.tsx` as `databricks-visual`. Show data or requests actually moving, not highlighted boxes with a table. Analogy animations are drawn scenes (vehicles, people, objects in SVG) with the analogy on the left and the matching Databricks concept on the right: use `render` on a `Scene` (see `InventoryStory.tsx`).

### 7. MongoDB Lesson Template
Follow `.agents/skills/mongodb-lesson-revamp/SKILL.md` for the full rules. This is the short form.

Claude writes the MongoDB lesson content itself; do not wait for the user to supply it. If the user does paste a lesson, use their wording (replace em dashes with colons) and their section order, and turn their diagrams into theme-aware components.

**Learner:** beginner aiming for advanced. Goals: interviews, practical projects, deep expertise.

**Order** (numbered headings are `N. NAME: subtitle`):
- Opening definition: `prose` with no heading. An interview-ready answer.
- The lesson image, when one is supplied, with a caption.
- `1. WHY`, `2. INTUITION` (one analogy and an animation), `3. HOW` (about three key parts), `4. EXAMPLE` (`mongosh`, plus PyMongo for Python lessons, expected result, code animation), `5. TRADE-OFFS` (with the main pitfall in a warning callout).
- `6. PRACTICE`: choice and Atlas lessons only.
- `takeaways`, then `quiz` last (about five questions). No "Conclusion" callout and no next-lesson teaser.

**Practice:** there is no notebook. Choose one type and tell the user which.
- **Quiz** for concepts and design choices: the end quiz is the practice, with at least two scenario questions. No `6. PRACTICE` section and no second quiz.
- **Choice practice** (`mongodb-choice-practice`) for designing documents or picking a database: the learner selects the right option, with feedback. Do not ask a beginner to type values that the lesson has not given.
- **Atlas** for anything the learner can run or inspect: scenario, tool, data, two to four tasks, an expected result after each, and a reset step. Writes and index changes go only in the `stackblueprint_practice` database. Never include real credentials. Say that tasks are untested on Atlas unless you ran them there.

**Images:** each image goes in its own module's folder, `src/images/mongodb/<module>/`, where `<module>` is the module slug (for example `nosql-concepts`). Ship compressed JPGs.

**Components:** `src/components/mongodb/<module>/`. Do not change SQL or Databricks files for MongoDB work.

### 8. Git and GitHub Lesson Template
Follow `.agents/skills/git-github-lesson-structure/SKILL.md` for the full rules. This is the short form.

**Order:** the same sections as Databricks and MongoDB: opening definition, `1. WHY`, `2. INTUITION`, `3. HOW`, `4. EXAMPLE`, `5. TRADE-OFFS`, `6. PRACTICE` when it fits, `takeaways`, then `quiz` last.

**Files:** content in `src/lessons/git-github/<module>-content.ts`, components in `src/components/git-github/<module>/`, images in `src/images/git/<module>/` (module 1 uses `foundations`). Every slug starts with `git-`.

**Practice:** choose by lesson and tell the user which.
- **Git lab** (`git-lab`) for commands that change or inspect files, commits, branches or history: one to three missions, then "Now on your computer" with the same skills in real Git. References: lessons 1.5 to 1.8.
- **Computer steps only** for installation, identity, SSH and sign-in. **A real GitHub repository** for GitHub features. **Quiz only** for ideas and comparisons.
- There is one lab, in `src/components/git-github/lab/`, with one fixed size. Add missions to it, and do not build another. Run `npm run test:git-lab`: it checks the size limits, the security cases and every command against real Git.

Computer tasks use a new throwaway repository, each with an expected result. Never include a real token, key or email address, and warn before any command that can lose work.
