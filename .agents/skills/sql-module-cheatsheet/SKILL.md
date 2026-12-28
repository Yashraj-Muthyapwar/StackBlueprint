---
name: sql-module-cheatsheet
description: "Create or fix the one page cheatsheet lesson of a StackBlueprint SQL module, using the Window Function Foundations cheatsheet as the reference: a compact card grid, simplified technical English (about 80 percent ASD-STE100), no hyphens, no AI filler, copyable snippets and one small interactive card. Use when asked to create, rebuild or improve a module cheatsheet or one page reference."
---

# SQL Module Cheatsheet

Reference implementation (copy its structure and tone):
- Component: `src/components/sql/cheatsheet/WindowCheatsheet.tsx`
- Lesson entry: `windowFoundationsCheatsheet` in `src/lessons/sql/window-functions-content.ts`
- Renderer case: `cheatsheet` in `src/components/sql/SectionRenderer.tsx` (lazy loaded, wrapped in `ClientOnly` and `Suspense`)
- Section type: `{ kind: "cheatsheet"; cheatsheetId: ... }` in `src/lessons/sql/foundations-content.ts`

Read `AGENTS.md` and `.agents/skills/course-creation/SKILL.md` first. Both are binding.

## What the lesson is

A reference page, not a teaching lesson. The lesson has exactly one section, `{ kind: "cheatsheet", cheatsheetId }`. No prose sections, no Key Takeaways, no quiz. `LessonLayout.tsx` hides the placeholder Key Takeaways box for `cheatsheet` pages. Use only content taught in the module's earlier lessons.

## Layout

A short color legend strip at the top, then a card grid (`lg:columns-2`, one column on mobile, cards use `break-inside-avoid`). Reuse the shared tokens (`border-hairline`, `bg-surface`, mint, violet, amber, rose). Aim for about 2000px total height at desktop width. If it grows far past that, cut content, do not shrink the text.

Required cards (adapt the names to the module):
1. **The pattern**: the syntax in a code block with colored parts, plus one chip and one short sentence per part.
2. **Pick the tool**: a two column "need and what to use" list.
3. **Rule or behavior table**: what each form of the syntax does.
4. **One small interactive card**: for example the frame explorer (toggle plus clickable rows that update a result). Keep it to one component with local state, a toggle with `aria-pressed`, and an `aria-live` result line.
5. **Order of operations or flow**: a vertical numbered flow with the key step highlighted, plus allowed and not allowed chips.
6. **Patterns to copy**: two or three snippets, each with a Copy button. Use `navigator.clipboard` with a `document.execCommand("copy")` fallback, and show "Copied" for 1.5 seconds. Highlight with `highlightSql` exported from `SectionRenderer.tsx`.
7. **Check before you run**: a short numbered checklist of questions.
8. **Common mistakes**: NO and YES pairs in two columns.

Use the same color meaning on every card (for the window module: violet groups, amber order, mint rows used, rose not allowed).

## Writing rules

- Follow about 80 percent of ASD-STE100: short sentences, 20 words or fewer, one idea per sentence, active voice, present tense, one word for one meaning, no stacked nouns. It is a style target, not a certification. Say so in the report.
- No hyphens in prose, no em dashes. Avoid compound words that need a hyphen (write "tie breaker", "running total"). Hyphens inside code are fine. Check with a script, not by eye.
- No AI filler: no "powerful", "seamlessly", "unlock", "dive into", "in today's", no rule of three padding, no closing slogan.
- Keep SQL keywords in code style or mono font. Table cells render plain text.
- Every claim must be true in PostgreSQL. Check numbers by hand or in the playground.

## Register

Follow section 4 of `AGENTS.md`: roadmap, track index, content registry, `SectionRenderer`. Add the new `cheatsheetId` to the section type and the renderer. Then run `npm run rivet:lessons`.

## Verify (do not skip)

1. `npx tsc --noEmit -p .` is clean.
2. Open the lesson in the dev server. Check the card grid at desktop, the interactive card (click rows, toggle), and the Copy button.
3. Check dark mode and 375px width (no horizontal overflow, snippets scroll inside their box).
4. Run a script over the component text for hyphens and sentences over 20 words.
5. Stop the dev server.

## Report

List the files changed so the user can push them. Say what was verified and what was not, including that the Copy fallback may not work in every embedded browser.
