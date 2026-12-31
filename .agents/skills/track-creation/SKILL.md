---
name: track-creation
description: "Create a new StackBlueprint track, or change the look of a track roadmap, module page or lesson page. Defines the 3D view, the List view, the matching page backgrounds, scroll, loading and registration that every track shares. Use before any work on a track page, a 3D roadmap or a track background."
---

# Track Creation and Design

This skill owns how a track looks and moves. [course-creation](../course-creation/SKILL.md) owns the site-wide lesson rules, and each track's own lesson skill owns its lesson structure.

Every new track has three parts that belong to one place:

1. **Roadmap page** with a **3D** view and a **List** view.
2. **Module pages** on a still, flat drawing of the same place.
3. **Lesson pages** on that same drawing.

## Reference tracks

Read these before you write code. Copy their structure, not their theme.

| Part | Databricks | MongoDB |
| --- | --- | --- |
| Roadmap page | `src/components/databricks/journey/LakehouseRun.tsx` | `src/components/journey/JourneyRoadmap.tsx` |
| 3D world | `src/components/databricks/journey/world/` | `src/components/journey/world/` |
| Theme and objectives | `src/components/databricks/journey/theme.ts` | `src/components/mongodb/journey/theme.ts` |
| Progress hook | `src/components/databricks/journey/useDatabricksJourney.ts` | `src/components/mongodb/journey/useMongoJourney.ts` |
| Page background | `src/components/databricks/journey/ZoneBackdrop.tsx` | `src/components/mongodb/journey/MongoBackdrop.tsx` |
| Module route | `src/routes/databricks/$topic/index.tsx` | `src/routes/mongodb/$topic/index.tsx` |
| Lesson route | `src/routes/databricks/$topic/$lesson.tsx` | `src/routes/mongodb/$topic/$lesson.tsx` |

SQL (`src/components/sql/journey/`) follows the same design. Its List view and quiz slugs are older special cases, so do not copy those two.

## 1. Choose the place first

The 3D view is a **real place that explains the subject**, with land, a horizon and landmarks. Databricks is a refinery that cleans raw data. MongoDB is a climb through forest and mountains. SQL is a harbor archive where a cart carries record cards.

- Pick one place whose parts map to the topic. Write the map first: place = track, zone = curriculum section, landmark = module, traveler = the learner's progress, final landmark = the finished track.
- Do not use abstract shapes, floating blocks, dark boxes or walls of text.
- Do not repeat the place of another track.
- Show the user the idea in a few sentences before you build a world, unless they already chose one.

Then choose how to build it:

- **Own world:** the default. Build it in `src/components/<track>/journey/world/`.
- **Shared `JourneyRoadmap`:** only when its landscape and explorer suit the subject. It needs a theme and no new 3D code, but it looks like MongoDB.

## 2. The 3D view

**What the page contains**

- A short intro over the scene: track title, one sentence, a primary button to the next lesson, and progress.
- One landmark for each module, in curriculum order, with the shared `LevelMedal`. A click opens the level details.
- A gate after each level. Passing the final quiz opens it. Every level that the roadmap does not lock stays open to explore.
- A control that reaches every level with the keyboard. Labels in the scene are extra, not the only way in.
- If the landmarks play a demonstration, give it play, pause and step controls and keep captions correct for the topic.

**Scroll**

All tracks share `src/components/journey/world/scroll.ts`. Do not write another scroll or camera motion.

- `PACE`: scroll distance for each level. The page height is `calc((100svh - 48px) * (1 + PACE * stops))`, where `stops` is the number of steps after the opening view.
- `follow()`: moves the camera toward the scroll position. Create it once for each world and call it every frame.
- `dwell()`: a slight slowdown at each level.
- `settleNear()`: eases the page onto a level only when a scroll ends close to it. Never jump to the next level when a scroll ends.
- Keep the camera path even. A path that climbs or turns only in the middle of a level makes the camera surge.

**Loading and speed**

- Load the world with a dynamic `import()`. No `three` code may reach other pages.
- Start that import as soon as the 3D view opens, and do not wait for saved progress.
- Draw the first frame through `warmUp()` in `src/components/journey/world/warm-up.ts`. Show a short status line, then fade the canvas in.
- Use instanced or merged geometry. Build distant or late scenes only when the learner gets near them.
- Use a `light` mode for small screens, touch devices and four or fewer cores: smaller shadow maps and a lower pixel ratio. Lower quality again when frames are slow.
- Stop drawing when the scene is off screen or the tab is hidden. Release everything in `dispose()`.

**Every state must work**

- Light and dark themes, both designed. Dark is dusk or night in the same place.
- Phone, tablet and desktop. Text and controls never cover the landmark they describe.
- `prefers-reduced-motion`: no camera glide and no looping motion.
- No WebGL, a failed download or a lost context: switch to the List view and show one line that says why.

## 3. The List view

The List view is the **same page in every new track**. Some older tracks still have their own page; do not copy those. Render the shared `TrackIndexLayout` (`src/components/learning-paths/TrackIndexLayout.tsx`) with data from the roadmap:

```tsx
<TrackIndexLayout
  title={category.title}
  blurb={category.blurb}
  logoSrc={logo}
  logoAlt="<Track> logo"
  compactLogo
  sections={category.sections}
  basePath="/<track>"
/>
```

- Use `icon` and `iconColor` in place of `logoSrc` when the track has no logo.
- Do not restyle the List view, give it the 3D theme, or keep a second list of modules by hand.
- When a track that has a page already gets a 3D view, that page **becomes the List view with no changes**. New features go in the 3D view only.
- The switch is a `ToggleGroup` with `aria-label="Roadmap view"`, at the top right of both views. Label the options **3D** (`Box` icon) and **List** (`List` icon). 3D is the default.
- Remember the choice in `localStorage` under `stackblueprint-<track>-view`. Guard storage with `try`, because private browsing can block it.
- Changing the view returns to the top of the page.

## 4. Module and lesson pages

These pages use the **same place as the 3D view**, drawn flat and still. Write one `<Track>Backdrop` component and wrap both routes in it.

- Draw it in SVG with CSS colors. Do not load `three` on these pages.
- Draw one scene for each zone. Choose the zone from the module's section in the roadmap, so a module and all its lessons share one background.
- Define a light and a dark set of colors.
- Follow the layout of `ZoneBackdrop`: a `relative isolate` wrapper, an `aria-hidden` layer at `-z-10`, and a `sticky top-12` scene that stays at the bottom of the screen while the page scrolls over it.
- If the track uses the shared `JourneyRoadmap`, use `RegionBackdrop` from `src/components/journey/flat/Scenery.tsx`.

**Module page:** render `LevelPage` (`src/components/journey/LevelPage.tsx`) inside the backdrop. Do not build another module page. Pass `words` when the track has its own name for its gates.

**Lesson page:** render `LessonLayout` inside the same backdrop. Text must sit on a solid sheet, so pass this exact value:

```tsx
contentClassName="w-auto! -mx-3 rounded-3xl bg-background px-4 py-6 shadow-lg shadow-black/5 sm:-mx-4 sm:px-7 sm:py-8 lg:-mx-8 lg:px-8"
```

Put `QuizGate` (`src/components/journey/QuizGate.tsx`), or the track's own version of it, above the final quiz.

A lesson that is not written, a module that is not written and a missing address keep their normal messages.

## 5. Progress rules

Do not write new progress logic. Use `useJourney` with the track's theme.

- The theme gives one `region` for each roadmap section, in order, and three `objectives` for each module.
- Final quiz slugs end in `-final-quiz`. Prefix them with the track or module so they are unique on the whole site, because progress is saved by slug.
- The pass mark is 80% (`PASS_MARK` in `src/components/journey/rules.ts`).
- On the lesson route, record results with `recordQuizScore` and `recordQuizPass`, as the Databricks and MongoDB routes do.

## 6. Register the track

- [ ] **Content:** `src/lessons/<track>/`. A lesson that is not written has `sections: []`.
- [ ] **Outline:** add the content file to `SOURCES` in `scripts/lessons/build-outline.mjs`, then run `npm run lessons:outline`. Never edit `src/lessons/outline/` by hand.
- [ ] **Roadmap:** add the category to `src/lessons/roadmap.ts`, with `overviewPath`, `sections`, and a `path` on every module and lesson. Read titles from the outline. This feeds the sidebar, search, List view and 3D view.
- [ ] **Home page:** add the slug to a group in `src/routes/index.tsx`, or the track does not show there.
- [ ] **Routes:** `src/routes/<track>/index.tsx`, `$topic/index.tsx` and `$topic/$lesson.tsx`. Import the outline in `head`, `loader` and `beforeLoad`. Import full lesson content only for the lesson component.
- [ ] **Section renderer:** `src/components/<track>/SectionRenderer.tsx` handles every section kind in use.
- [ ] **Logo:** `src/images/logos/`.
- [ ] **Rivet:** run `npm run rivet:lessons`.
- [ ] **Lesson skill:** add `.agents/skills/<track>-lesson-structure/SKILL.md` and a short section in `AGENTS.md`.

## 7. Verify

```bash
npx tsc --noEmit -p .
npx eslint src/components/<track> src/routes/<track>
npm run build
```

Then check in the browser, and report what you did not check:

- The 3D view beside Databricks and MongoDB: a small scroll, a steady scroll and a fast flick feel the same. No jumps, no surges.
- First load and a repeat visit of the production build, compared with the other 3D tracks.
- The List view beside `/databricks` in List view. The layout is identical.
- One module page and one lesson page in each zone: same place as the 3D view, and text easy to read.
- Light, dark, 375px wide, keyboard only and reduced motion.
- Every module opens from the 3D view, the List view and the sidebar.
