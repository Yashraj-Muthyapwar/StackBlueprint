---
name: system-design-lesson-structure
description: "Create or revamp StackBlueprint System Design lessons (foundations, core metrics, networking, distributed systems and later tracks) using the six-stage lesson structure, the lesson-owned whiteboard walkthrough animation, the shared pattern exercises, the global DiagramBoard (Excalidraw) with pass rules, key takeaways and a 5 to 6 question quiz, so every system design lesson looks and behaves like Functional vs Non-Functional Requirements. Use for any lesson under /system-design/<track>/<topic>/<lesson>."
---

# System Design Lesson Structure

Use this skill to create or revamp a lesson in the System Design track. The reference implementation is **Functional vs Non-Functional Requirements**:

- Lesson content: `functionalVsNonFunctional` in `src/lessons/system-design/foundations-content.ts`
- Lesson-owned animation: `src/components/system-design/foundations/UrlShortenerWhiteboard.tsx`
- Global whiteboard: `src/components/lesson/diagram-board/` (see section 5)
- Renderer: `src/components/system-design/SectionRenderer.tsx`

**The rule:** the *frame and controls* are shared so every lesson has the same UI and UX; what is *drawn inside* (the animation scene, the whiteboard boards) belongs to the lesson. One running example is used for the whole lesson (the reference lesson uses a URL shortener) so concepts connect without changing examples.

## 0. Choose the mode

- **Create**: the lesson does not exist. Add it to the right topic module, register it (section 1.2), build its animation, exercises, whiteboard board, takeaways and quiz together.
- **Revamp**: keep its `slug`, route, position and progress id. Replace content, then delete what the old version no longer uses (old animations, section kinds, helper files) after confirming nothing else imports them. Commit or ask before you delete files with uncommitted changes.

### Content fidelity

- When the user supplies lesson text, **use it verbatim**. Only add structure (section markers, components, order). Do not reword, trim, reorder facts or "improve" it. If supplied text has a heading such as `4. EXAMPLE — Design a URL shortener`, split it into a marker (`4 · Example`) and a heading (`Design a URL shortener`). That is structure, not a content change.
- Text the user did not write (animation narration, exercise feedback, takeaways, quiz) must be original, specific and free of filler. No AI slop, no padding, no generic claims.
- **Never write em dashes** in lesson text, UI strings or narration. Use a colon, comma or full stop.
- Refer to other lessons by name or as "the previous lesson", never "Lesson 1" or "Module 2".
- Do not copy third-party lesson text. When the user points at a reference breakdown (for example an interview-prep site), take only its structure and facts, and write your own wording and numbers.
- Example numbers (latency, availability, scale) are labelled as example design targets, never as real product guarantees.

## 1. How a system design lesson is wired

### 1.1 The lesson object

```ts
export const myLesson: LessonContent = {
  slug: "my-lesson",                       // stable; also the progress id
  title: "Title Case Lesson Title",
  subtitle: "One short sentence, about 60 characters, no colon.",
  sections: [ /* stages 1 to 6, then takeaways, then quiz */ ],
};
```

- A subtitle that is a long sentence wraps into an awkward two-line header. Keep it short. If the supplied intro text is long, put it in the first section's `body`, not the subtitle.
- `LessonLayout` (route `src/routes/system-design/<track>/$topic/$lesson.tsx`) already provides the breadcrumb, progress bar, floating table of contents, prev/next and the completion button, and marks the lesson complete when the quiz fires `quiz-passed`. Do not rebuild any of it.

### 1.2 Registration checklist

A lesson shows up in navigation only when all of these agree. Missing one breaks the cards or the sidebar.

- [ ] **Content**: **each module has its own lesson file**, named after the module, in `src/lessons/system-design/` (the same way `src/components` is organised). Put every lesson of the module in that file and export the module's lessons in order, for example `core-concepts.ts` for "Core Concepts & Metrics" exports `CORE_CONCEPTS_LESSONS = [latencyThroughputBandwidthLesson, scalabilityLesson]`. A new lesson goes into its module's file and into that array; a new module gets a new file, an exported `<MODULE>_LESSONS` array, and a topic entry in `FOUNDATIONS_TOPICS` (`foundations-content.ts`) whose `lessons` is that array. `foundations-content.ts` must only list the module and import its lessons, never hold the lesson text. `roadmap.ts` builds the sidebar from the topic objects, so the slug, title and order come from here. The Rivet lesson index reads every file under `src/lessons`, so a new file needs no registration. Modules that predate this rule (Getting Started, Networking & Protocols in `foundations-content.ts`; Distributed Systems now lives in `distributed-systems.ts`) are moved into their own files only when they are next edited.
- [ ] **Outline**: `src/lessons/outline/` is a generated copy of titles and paths. The dev server and the build update it, or run `npm run lessons:outline`. Never edit it by hand. `roadmap.ts` reads the topic objects from it.
- [ ] **Track index**: `src/routes/system-design/index.tsx`. Add the lesson title to the module's `modules` list so the module card lists it.
- [ ] **Section renderer**: every section kind the lesson uses must have a `case` in `src/components/system-design/SectionRenderer.tsx` and a member in the `Section` union in `src/lessons/types.ts`. Verify, do not assume.
- [ ] **Rivet index**: `src/lib/rivet/available-lessons.generated.ts` is generated by the Vite plugin on dev start. Do not edit it by hand.
- [ ] **Placeholders**: a lesson whose content is coming soon has `sections: []`, nothing else. `LessonLayout` then renders the "Lesson Content Coming Soon" state.

### 1.3 File layout

```
src/
  lessons/system-design/<module>.ts             # every lesson of one module, plus <MODULE>_LESSONS
  lessons/system-design/foundations-content.ts  # lists the modules and imports their lessons
  lessons/types.ts                              # Section union; add lesson-owned kinds here
  components/
    system-design/
      SectionRenderer.tsx                       # one case per kind; register lesson-owned kinds
      <track>/<Name>.tsx                        # lesson-owned animation or visual
    lesson/
      SectionMarker.tsx                         # the "01 WHY" marker (shared)
      Quiz.tsx                                  # global quiz
      diagram-board/                            # global whiteboard (section 5)
    dsa/shared/PatternExercises.tsx             # shared exercise cards (section 4)
```

Reuse shared components before writing new ones. Unique visuals go in `src/components/system-design/<track>/`.

## 2. Lesson structure

Six numbered stages. Each opens with a `prose` section that has an `eyebrow` (rendered as a numbered section marker that also names the stage in the table of contents) and a descriptive `heading`:

```ts
{ kind: "prose", eyebrow: "1 · Why", heading: "Why do requirements exist?", body: ["..."] },
```

A lesson may open with a short definition block (prose, a list, a formula, an "Interview-ready definition" callout) **before** `1 · Why`, with no eyebrow and no heading. Sub-headings inside a stage must not use a `heading`, because every `heading` becomes a table of contents entry: write them as a bold lead line (`**Units of latency**`) so the table of contents keeps exactly the six stage names.

Only stage-opening sections get an eyebrow. Follow-up sections inside a stage have none.

| Stage | Eyebrow | Purpose | Typical sections |
|---|---|---|---|
| 1 | `1 · Why` | The interview or production problem this concept solves, with the one running example | `prose`, `list`, one `image` |
| 2 | `2 · Intuition` | A real-world analogy, then "now apply it to software" | `prose`, `callout`, `callout`, `prose`, `callout` (memory rule) |
| 3 | `3 · How` | The process, step by step | `prose`, the walkthrough animation, step sections |
| 4 | `4 · Example` | The concept applied to the running example | `prose`, `code`, `table`, `callout` |
| 5 | `5 · Trade-offs` | What can go wrong, costs, when not to use it | `prose`, `table`, `callout` |
| 6 | `6 · Practice` | Apply it by hand, no solutions yet | `prose`, `pattern-exercises` |

Then, **always last and in this order**:

1. `{ kind: "takeaways", items: [...] }`: 4 to 6 concrete, testable statements. Required in every lesson.
2. The optional whiteboard (`diagram-board`) goes **before** the takeaways, at the end of Practice.
3. `{ kind: "quiz", questions: [...] }`: always the very last section, after the takeaways. The completion button is added by `LessonLayout`.

Rules for every stage:

- **Formulas**: use the shared `formula` section, never a code block or plain text. `{ kind: "formula", caption: "Availability formula", lines: [[ "Availability", "=", { frac: ["Uptime", "Total time"] }, "×", "100" ]] }` renders serif type with a real fraction bar. A token is a string (a single letter is shown in italic as a variable), `{ sub: ["L", "total"] }` for a subscript, or `{ frac: [top, bottom] }`; each inner array is one row. The component is `src/components/system-design/Formula.tsx`, the type is `FormulaToken` in `src/lessons/types.ts`, and it is rendered in `SectionRenderer.tsx`. Use it for every formula the user supplies in LaTeX.

- **Image**: use the lesson infographic through the `image` kind (it uses the zoomable image component). Every `image` needs a descriptive `alt` and a `caption`. Several related images in one place use `image-carousel`, never consecutive `image` sections. Do not remove an image the lesson already has. Imports use the real file name (check the file exists before importing).
- **Callouts**: interview rules and memory aids use `tone: "info"`; failure modes and traps use `tone: "warn"`; the key takeaway of a stage uses `tone: "success"`; "not a pattern" or conceptual notes use `tone: "violet"`.
- **Tables** for comparisons and trade-offs. Give each a short `caption`. A trade-off table always has a column for the cost or failure mode, never only benefits.
- A senior-engineer framing sentence belongs in Trade-offs: requirements justify technology, technology does not justify itself.
- Stage 4 shows a small flow as text or a `code` block only if the animation does not already show it. Do not duplicate the same flow twice on the page.

## 3. The walkthrough animation (stage 3 or 4)

Every concept lesson has one lesson-owned animation, built to the same frame as the pattern lessons so the whole site feels the same. The reference is `UrlShortenerWhiteboard.tsx`. It is a hand-drawn style SVG whiteboard driven by a flat list of steps.

### 3.1 Frame (identical in every lesson)

- Outer `section`: `@container relative overflow-clip rounded-2xl border border-hairline bg-slate-50 shadow-sm`, with the two blurred corner glows, `tabIndex={0}` and an `aria-label`.
- **Window chrome**: the three traffic-light dots, a divider, a sparkle icon, a file-style name (`url_shortener.board`) and a short label. Under it, one row of **preset pills** that jump to the first step of each group (for example Requirements, Create, Redirect, Check).
- **Stage**: a fixed-height box (about `17.5rem`) with a dotted background and the SVG inside. The height never changes between steps.
- **Status card**: a numbered step badge (a check on the last step), the phase title in mint, one or two sentences of narration, and stat chips. Invisible copies of the longest narrations reserve the card height so it never resizes.
- **Transport bar**: progress line, Autoplay / Pause / Replay, previous, next, reset, `n / total`, and a 0.5x / 1x / 2x speed toggle. Left and right arrows step, space plays. Autoplay is **off** until the learner presses it. It also pauses on the `quiz-started` window event.
- No code panel. System design lessons have no Python or algorithm listing.

The frame is the shared `LessonWalkthrough` (`src/components/system-design/LessonWalkthrough.tsx`, with types and colours in `walkthrough.ts`). **Do not copy it.** A lesson animation passes:

```tsx
<LessonWalkthrough
  ariaLabel="..." fileName="topic.board" label="Short label"
  groups={GROUPS}            // the preset pills
  steps={steps}              // WalkthroughStep[]: group, phase, narration, stats (+ your own fields)
  stageClassName="h-[13rem]" // fixed stage height; default is h-[17.5rem]
  renderStage={(step, index) => <YourStage step={step} />}
  belowStage={<OptionalControls />}   // sliders and similar, between the stage and the status card
/>
```

`steps` may be recomputed from state (for example narration derived from slider values), and the frame keeps its own step index. Reference: `foundations/UrlShortenerWhiteboard.tsx` (a hand-drawn SVG scene).

**Latency vs Throughput vs Bandwidth lesson visuals** (`core-metrics/`): `highway-metrics` (`HighwayMetrics.tsx`, the highway with 1 to 4 open lanes), `throughput-concurrency` (`ConcurrencyLanes.tsx`, 200 ms requests handled 1 to 4 at once), `percentile-bars` (`PercentileBars.tsx`, p50, p95 and p99 bars) and `api-load-calculator` (`ApiLoadCalculator.tsx`, latency, RPS and payload sliders giving Mbps and Little's Law). These lighter interactive cards sit inside a stage and do not use `LessonWalkthrough`. Formulas the user writes in LaTeX use the `formula` section (`{ kind: "formula", caption, lines }`, component `src/components/system-design/Formula.tsx`): serif type, real fractions and subscripts, tokens are a string, `{ sub: [base, sub] }` or `{ frac: [top, bottom] }`, one array per row. Never show a formula as a code block, and a `list` that needs a lead-in such as "Where:" uses a bold prose line, never a `heading`.

**Scalability lesson visuals** (`core-metrics/`): `demand-capacity-chart` (`DemandCapacityChart.tsx`), `restaurant-scaling` (`RestaurantKitchens.tsx`), `scaling-walkthrough` with `mode: "vertical" | "horizontal"` (`ScalingWalkthrough.tsx`, a `LessonWalkthrough` scene), `elasticity-compare` (`ElasticityCompare.tsx`) and `server-count-calculator` (`ServerCountCalculator.tsx`). Its whiteboard is `scale-out-load-balancer`. A `node` rule can require several shapes with `count` (for example three servers).

**Availability lesson** (in `core-concepts.ts`, after Scalability) **visuals** (components in `distributed-systems/`): `ArchScene.tsx` is a data-driven architecture drawing (boxes that are healthy, failed, standby or promoted; arrows that are solid, dashed or off; optional moving packets). `availability-walkthrough` with `mode: "spof" | "failover" | "database"` (`AvailabilityWalkthrough.tsx`), `active-modes` (`ActiveModes.tsx`) and `ha-architecture` (`HighAvailabilityDesign.tsx`, failure injection and a zone outage) are built on it. Also `downtime-bars`, `hospital-availability`, `rto-rpo` and `slo-budget`. Its whiteboard is `high-availability-design`. Reuse `ArchScene` for any lesson that shows components failing or switching over. External images in supplied text (stock photos, third-party URLs) are not shipped: replace them with a built visual.

**The How animation and the Example animation must not look alike.** Use a different kind of picture for each: for example a sequence diagram with time running down the page in How (the length of every message and bar proportional to how long that stage takes) and a hand-drawn box-and-arrow whiteboard with sliders in Example. Same frame, different scene.

**Draw interactive and whiteboard-style scenes in the hand-drawn style**, not as plain cards: reuse `WhiteboardDefs` and `NodeBox` from `src/components/system-design/whiteboard.tsx` (rough boxes with a user, server or database icon, and arrow heads). Put a scene in its own file (for example `UrlShortenerWhiteboard.tsx`) that takes the state to draw and nothing else, so one drawing can serve a fixed walkthrough in the How stage and an interactive one in the Example stage. Keep shared constants and helpers in a plain `.ts` file next to it, because a component file that also exports constants triggers a fast-refresh lint warning.

### 3.2 Steps

One flat array. Each step carries what the status card and the stage need:

```ts
type Step = {
  stage: "board" | "create" | "redirect";   // which scene to draw
  group: string;                            // which preset pill it belongs to
  phase: string;                            // status-card title, sentence case
  narration: string;                        // one or two sentences: what happens and why
  stats: { label: string; value: string; tone?: "mint" | "violet" | "amber" }[];
  // plus whatever the stage reads: positions, flags, labels
};
```

- One step per meaningful moment, not per animation frame. 14 to 20 steps is typical.
- Keep the **same stat labels on every step** and show `"·"` or `0` for "not yet".
- Interviewer lines can appear in narration as `Interviewer: "..."`. Keep them short.
- Start the animation with the requirements or the question, and end with a check against the stated requirements. State plainly what the design does not yet prove.

### 3.3 Visual rules

- Colour roles are fixed: **mint** services and functional, **violet** data stores and non-functional, **amber** cache or warning, **rose** messaging, **sky** edge and networking, muted grey for clients. Reuse `TONES` from `src/components/lesson/diagram-board/tones.ts`.
- Draw boxes with a rough SVG filter (`feTurbulence` plus `feDisplacementMap`) and a draw-on stroke. **Do not apply the filter to a zero-height or zero-width line**: its bounding box is empty and the line disappears. Arrows stay unfiltered.
- A moving packet is a `g` with `animate={{ x, y }}`. **Never animate `x` or `width` on an SVG `rect`** with motion: it becomes a transform and the rect shifts. Use a plain `rect` and animate the wrapper.
- Place check marks and question marks **where the bullet was**, not at the right edge, so they never overlap the text.
- Keep chips and labels attached to what they describe. Put a packet above or below a node at the start and end of a path so it never covers a box.
- Respect `useReducedMotion`. Do not use `AnimatePresence mode="wait"` for content that changes every step.
- Size with a `viewBox` (about `760 x 320`) and `h-full w-full`, not fixed pixel widths, so it fits a laptop and a phone.

## 4. Practice exercises (stage 6)

Use the shared `pattern-exercises` section so practice looks identical to the Patterns track. See `.agents/skills/patterns-lesson-structure/SKILL.md` section 5 for the card types.

- **2 or 3 cards**, no more. Do not repeat what the quiz asks.
- Lead with a short `prose`: "Do not look for solutions yet. I want to see how you think."
- Use `choice` cards for classification (for example Functional, Non-functional, Not sure) and for "pick the measurable rewrite". Use `fields` when the answer is a number. Label cards `Practice A`, `Practice B` when the supplied text letters them.
- `hint` is the next thing to think about, never the answer. `success` says why the answer is right in one sentence.
- Never make "Not sure" the correct answer.

If the lesson has a whiteboard board (section 5), put it after the exercises with one sentence of lead-in, and say that it is optional practice.

## 5. The global whiteboard (`diagram-board`)

Any lesson can add a drawing exercise with one section:

```ts
{ kind: "diagram-board", boardId: "url-shortener-basic" }
```

Everything lives in `src/components/lesson/diagram-board/`:

| File | Owns |
|---|---|
| `rules.ts` | `BOARDS`: each board's prompt, starter shapes, example answer, pass rules, pass note. **This is the file you edit for a new lesson.** |
| `components.ts` | `SYSTEM_DESIGN_COMPONENTS`: the shared, pre-labelled component palette, grouped by role |
| `shapes.ts` | Builds Excalidraw elements (plain shapes and the grouped cylinder) |
| `tones.ts` | Colours shared by shapes and palette previews |
| `graph.ts` | Reads a drawing into labelled components and arrows for the rules |
| `ExcalidrawCanvas.tsx` | The only module that imports Excalidraw (lazy, browser only) |
| `ComponentPalette.tsx` | Grouped, searchable palette; click to add, drag to place |
| `DiagramBoard.tsx` | Chrome, goals strip, colour picker, actions, Passed badge |

### 5.1 Adding a board

1. Add a `BOARDS` entry: `id`, `file` (`name.board`), `title`, `prompt` (2 or 3 sentences), `rules`, `starter`, `solution`, `passNote`.
2. Write **structure rules, never layout rules**. Rule kinds: `{ node: [keywords] }`, `{ edge: { from, to } }`, and `{ text: { pattern, atLeast } }`, which counts pieces of text anywhere on the board (shape labels, arrow labels, loose notes) that match a case-insensitive regular expression, for example three delays like `20 ms`. Use `text` when the lesson asks the learner to annotate the diagram, not only draw it. Word the goal as an action with an example ("Label three stages with a delay, like 20 ms") and say in the board's prompt exactly how to do it ("double-click an arrow to write on it"); a goal like "Write three stage delays in ms" leaves learners guessing. Detail: `{ node: [keywords] }` and `{ edge: { from: [...], to: [...] } }`. Reuse the keyword lists (`USER`, `SERVICE`, `DATABASE`, `CACHE`) so labels such as "SQL Database" and "App Service" match without renaming.
3a. **Make the practice scenario differ from what the lesson teaches** (new numbers and a new path; the Latency vs Throughput vs Bandwidth lesson teaches a product-search API, its practice is an image service with 300 RPS, 100 KB responses and 80 ms). And **make the example answer a complete, self-explanatory diagram**: every stage labelled with its delay and what it is ("25 ms request", "22 ms response", "3 ms lookup"), processing time in the service label, and a `shape: "note"` text node with the total ("Total: 25 + 5 + 3 + 22 = 55 ms"). Use `BoardEdge.offset` (about -24 and 24) to draw a request and its response as two parallel arrows, and use `text: { distinct: true }` so the same delay written twice cannot count as two.
3. The `solution` must score full marks. After building, load "Show example" and confirm the goals reach `n / n`.
4a. "Show example" is a **toggle that never destroys the learner's work**: it sets their drawing aside (`showExample`), the button becomes "Back to my drawing" (`hideExample`), autosave and the Passed badge are paused while the example is on screen, and Reset or Clear drop the set-aside drawing. Do not make it replace the scene directly.
4. Passing is **optional**. Never block lesson completion on it. Reset clears the Passed badge; Clear only empties the drawing; the badge reads "Passed earlier" when the current drawing no longer meets the goals. Drawings and the badge are saved in this browser only (`localStorage`).
5. Add components to `SYSTEM_DESIGN_COMPONENTS` only when a lesson needs a new building block. Group them under an existing `ComponentGroup`, or add a group and its position in `ComponentPalette`'s `GROUP_ORDER`.

### 5.2 Notation (keep consistent across lessons)

Databases are **cylinders** (one grouped component; the body keeps the component id so arrows attach). Services are rounded boxes, DNS and CDN are ellipses, the load balancer is a diamond, the cache is a square-cornered amber box, queues are rose boxes. Do not introduce new shapes for the same concept in another lesson.

### 5.3 Excalidraw pitfalls (all of these happened)

- Load it only through `React.lazy` inside `ClientOnly`, **and guard the import with `import.meta.env.SSR`** (see `DiagramBoard.tsx`). `lazy` and `ClientOnly` alone are not enough: the bundler still puts Excalidraw into the server build, next to the React code every page shares, so on Vercel every page crashed with `ReferenceError: window is not defined` and showed "This page didn't load". The build log still said success.
- Set `handleKeyboardGlobally={false}` so its shortcuts never hijack the page.
- The floating properties panel covers the canvas. It is hidden with an injected rule using `!important`, because a Tailwind utility class loses to Excalidraw's own CSS. The learner picks colours from our colour strip instead.
- The site's global `::selection` colour becomes dark on dark in Excalidraw's dark mode. The board overrides `::selection` inside `.sb-excalidraw`.
- Excalidraw measures text with whatever font is ready. **Wait for the font** (`whenFontReady()`) before building elements, and pad composite label boxes, or the last letters are clipped.
- `convertToExcalidrawElements` regenerates ids by default. Pass `{ regenerateIds: false }` whenever you group parts or position labels by id.
- Arrows are not always attached and labels are not always bound (learners type loose text, draw arrows by hand). `graph.ts` therefore also accepts loose text on or near a shape and arrows that merely start and end on or near shapes. Keep that behaviour; test it with the node script described in section 8.
- Excalidraw's Library panel is a flat grid and cannot show group headings, so the grouped palette is ours and Excalidraw's own Library button is hidden. Do not add community libraries: learners must build from our named components so boards can be graded reliably.
- **Nothing on a lesson page may take focus or scroll on load.** `autoFocus` on a button inside the board made the lesson open scrolled 22,000px down to the whiteboard. The board's "How it works" popup is **open every time the board loads or the page is refreshed** (it is not remembered), so learners read how to use the components and must click "Got it" before drawing; it only focuses its button once the canvas scrolls into view (an `IntersectionObserver` on the canvas area, not the whole card), using `focus({ preventScroll: true })`. Check that a lesson opened from the sidebar starts at `scrollY` 0.
- Keep the popup's wording free of promises the checker does not keep: hand-drawn shapes can still pass, but only clearly named components are reliably recognised. The "How it works" button reopens it.

## 6. Key takeaways

- 4 to 6 items, each a concrete, testable statement a learner could check themselves against. Not a repeat of headings.
- Reuse the lesson's exact definitions so they match the Why and Intuition stages.
- Always placed immediately before the quiz.

## 7. Quiz

- **5 or 6 multiple-choice questions.** System design has no coding challenge.
- Ordered easy to hard so beginners are not discouraged and seniors still get a real question. Cover different skills, for example: a core definition, classify or spot an implementation decision, clarify an ambiguous requirement, read a metric correctly (what p95 means), and distinguish two easily confused ideas (scale versus availability).
- **Do not repeat** the practice exercises. If an exercise already asks "functional or non-functional", the quiz asks something different.
- Options are shuffled at runtime: never write "A.", "B." or "all of the above". Every question has an `explanation` that says why the right option is right and, where useful, why the tempting one is wrong.
- Wrong options must be plausible. Remove joke options.
- Placed last, after the takeaways. The pass rule and the completion event are enforced by the global `Quiz`.

## 8. Verification checklist

Run all of these before you report the lesson done.

1. `npx tsc --noEmit`, `npx eslint` on every file you touched, and `npx prettier --write` on new files. Existing lint errors in files you did not change are not yours to fix, but name them.
2. **Structure**: the table of contents lists exactly the six stage names; takeaways are second to last and the quiz is last; every `image` has a `caption`; there are no em dashes (`grep` the lesson body); no section kind is missing a renderer case.
3. **Animation**: step through every step with the next button. The stage height and the status-card height never change. No text overlaps a mark or another label. Check the last step, the first step, and every group pill.
4. **Whiteboard**:
   - "Show example" scores `n / n` and shows Passed; Reset clears the badge; Clear keeps it as "Passed earlier".
   - Test the checker with node directly (`node --experimental-strip-types`, copying `graph.ts` and `rules.ts` to a scratch folder with the Excalidraw type import replaced by `any`): fully bound, loose text on shapes, loose text beside shapes, unattached arrows, labelled shapes with no arrows (must score partial).
   - Insert components from the palette by click and by drag, search for one, and confirm the goals tick.
   - Type a label into a shape in **light and dark** mode and confirm it is readable while editing and after.
5. **Browser** (hidden panes freeze animation, so verify state through the DOM and say plainly when smoothness was not observed): at 375, 768, 1024, 1280 and 1440px there is no page-level horizontal scroll; at 1280px the animation's controls stay on screen; the whiteboard canvas and its goals strip are fully usable; no console errors. Remove any test data you wrote to `localStorage` (clear the board afterwards, because the board re-saves on change).
6. **Production (server rendering)**: a passing `npm run build` is not enough. Run `VERCEL=1 npm run build`, then call the server function and check that pages return 200 and that no browser-only library ended up in it:

   ```bash
   grep -rl "excalidraw" .vercel/output/functions/__server.func | wc -l    # expect 0
   ```

   Then write a short temporary script outside the repository. It imports the default export of `.vercel/output/functions/__server.func/index.mjs` and calls `fetch(new Request("http://localhost/<path>"))` for `/` and the lesson path. Print the status and whether the body contains "This page didn't load". Do this for any lesson that adds a browser-only dependency.

## 9. Do not

- Do not reword supplied lesson text, reorder its facts or drop its examples.
- Do not copy the animation frame into a lesson; use `LessonWalkthrough`.
- Do not duplicate the same flow as text, an image and an animation on the same page without a reason.
- Do not make the whiteboard required for completion.
- Do not import Excalidraw anywhere except `ExcalidrawCanvas.tsx`.
- Do not write lesson-specific shapes or components into `diagram-board/`; keep lesson content in `BOARDS`.
- Do not skip the practice or the takeaways, or place the quiz anywhere except last.
- Do not use em dashes, filler, or generic AI phrasing.
- Do not change the global sidebar, Rivet, `LessonLayout` or quiz behaviour for one lesson without asking.

## 10. Shipping changes

Work reaches `staging` through a branch and a pull request. Commit and push only when the user asks. Tell the user exactly what changed, because a partial commit breaks the build.

- **List every file**, grouped as *add*, *update* and *delete*, with a one-line reason each. For a lesson with a whiteboard that normally means:
  - the topic content file, `src/lessons/types.ts`, `src/components/system-design/SectionRenderer.tsx`, `src/routes/system-design/index.tsx` if the module list changed;
  - the lesson's animation file;
  - the whole `src/components/lesson/diagram-board/` folder, `src/components/lesson/SectionMarker.tsx` (and the Python renderer that imports it);
  - `package.json` and `package-lock.json` (the `@excalidraw/excalidraw` dependency);
  - the lesson image in `src/images/system-design/`.
- **Exclude unrelated changes** and name them.
- **One change, one commit set.** Put added, updated and deleted files in the same pull request.
- **Dependency licence**: `@excalidraw/excalidraw` is MIT licensed. No community libraries or third-party artwork ship with the board.
- Give a **post-deploy check**: the table of contents, the animation controls, the exercises, the whiteboard (palette, example, badge, reload keeps the drawing), quiz completion, and that the other lessons in the track still load.
