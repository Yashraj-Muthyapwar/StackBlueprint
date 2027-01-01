---
name: course-creation
description: Guidelines and checklist for creating lessons, modules, and tracks in StackBlueprint
---

# Course & Content Creation Guidelines

When acting on requests to create lessons, chapters, or tracks in this project, you MUST adhere to the following rules to ensure uniformity, high quality, and architectural consistency.

## 1. Global UI & Component Uniformity
* **Reusable Core Components**: We use a unified design system. Before creating custom UI elements from scratch, always look for and use existing main components (like standard chips, buttons, cards, progress bars) to ensure consistency across the website without making a complex new setup.
* **Progress Bars**: Every chapter in a course MUST have a progress bar that is uniform in design across the entire website.
* **Chips, Buttons, and Cards**: All chips, buttons, cards, and similar UI elements used within chapters and lessons must follow the exact same visual language and be uniform across the entire website.

## 2. Lesson Creation
* **Component Architecture**: Always create a separate components folder under `src/components/[course-name]` for that specific course for any unique elements. However, prioritize using the global reusable components whenever possible. Custom animations or section renders specific to the course should be placed in this folder.
* **Content Quality**: 
  * The lesson content must be perfect, 100% free from plagiarism, and strictly avoid "AI Slop" or generic filler text.
  * Do NOT use em dashes in the lesson text.
* **Images**: Whenever an image is included in a lesson, you must use the project's main image component (e.g., the zoomable image component) to enable the standard on-click expansion effect. **You MUST also always include a descriptive `caption` string alongside every `image` block.**
* **Multiple Images**: When a single lesson section needs to display multiple related images, you MUST use the `image-carousel` section type to combine them into a single slider component for a uniform UX. Do NOT stack multiple separate `image` kinds consecutively.
* **Key Takeaways**: Every teaching lesson must end with a clearly defined "Key Takeaways" section. A final-quiz-only lesson is an exception and must not receive generic takeaways or fallback content.
* **Quizzes & Completion**: 
  * A Quiz section should be added if appropriate for the lesson content, though it can be skipped if not applicable.
  * If a quiz is present, it MUST ALWAYS be placed at the very end of the lesson content (i.e., AFTER the Key Takeaways section).
  * You MUST ALWAYS add a button to mark the lesson as completed at the end of the lesson, regardless of whether a quiz is present.
* **Placeholders**: If a lesson is just a placeholder (i.e., its content is coming soon), its `sections` array MUST be completely empty (`sections: []`). Do NOT add prose sections that say "Placeholder...". This ensures the global `LessonLayout` correctly intercepts the state and renders the stylized "Lesson Content Coming Soon" UI.

### Final Quiz Contract
* **Scope**: A final quiz must assess only material explicitly taught in earlier lessons of the same module. Map each question and coding task to that taught content before authoring.
* **Layout**: Start with the first question. Do not insert generic takeaways, empty prose, placeholder sections, or a blur-only preface before the assessment.
* **Coding challenges**: If a final quiz includes runnable code, the standard Run Code control and output panel must remain available. The final submission control must require a meaningful learner response for every question.
* **Verification**: Open the final-quiz route and confirm there is no generic takeaway fallback, no blurred content, every coding task runs, and final submission enables only after all answers are complete.

## 3. Track Creation
Follow [track-creation](../track-creation/SKILL.md) for every new track, and for any change to a track roadmap, module page or lesson page background. It is the full rule set. This is the short form.
* **Reference tracks**: Databricks (`/databricks`) and MongoDB (`/mongodb`). Copy their structure, not their theme.
* **3D view**: a real themed place that explains the subject, with one landmark for each module. It is the default view.
* **List view**: the shared `TrackIndexLayout`, the same in every new track. When an existing track gets a 3D view, its current page becomes the List view with no changes.
* **Module and lesson pages**: the same place as the 3D view, as a still, flat backdrop. Module pages use `LevelPage`. Lesson pages use `LessonLayout` on a solid sheet.
* **Scroll**: all 3D views use `src/components/journey/world/scroll.ts`. Do not write another scroll or camera motion.
* **Fallback**: without WebGL, the page switches to the List view.

## 4. Navigation, Visibility & Registration Checklist
Whenever you are asked to add, create, or rewrite a lesson (from any module or track), you MUST automatically complete the following checklist to ensure the new content is visible, routes correctly, and renders perfectly:
- [ ] **Content Registry (`src/lessons/[track-name]/`)**: Add the lesson content, with the same `slug` as the roadmap. Some tracks have one content file for each module, and others have a `curriculum.ts`.
- [ ] **Outline (`src/lessons/outline/`)**: Generated from the content files. Never edit it by hand. The dev server and the build update it, or run `npm run lessons:outline`. The sidebar, search, track pages and page titles read it.
- [ ] **Global Roadmap (`src/lessons/roadmap.ts`)**: Tracks with a `curriculum.ts` (Databricks, MongoDB, Git and GitHub, Rust) fill the roadmap from the outline, so check the result and do not add the lesson twice. For the other tracks, add the lesson slug, title and exact `path` (e.g. `path: "/python/file-handling/file-basics"`).
- [ ] **Track Index**: Most track pages read the roadmap and need no change. Pandas, Python, System Design, Terraform and Web Scraping keep their own list of modules in `src/routes/[track-name]/index.tsx`, and SQL keeps its list in `src/components/sql/journey/SqlTrackList.tsx`. For those tracks, update that list too, and include the `path` data its cards need.
- [ ] **Section Renderer (`src/components/[track-name]/SectionRenderer.tsx`)**: Ensure the track's `SectionRenderer` properly implements all required section types used in your content (especially `quiz`, `image-carousel`, `takeaways`). Do not assume they are implemented by default; verify and add them if they are missing.
