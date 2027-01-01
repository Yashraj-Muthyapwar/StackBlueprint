# StackBlueprint: Full System Architecture

This document serves as the comprehensive architectural reference for the StackBlueprint repository. It covers the technology stack, project structure, core domains, state management, and build processes.

---

## 1. Technology Stack
The project is a modern, client-side heavy web application built with the following technologies:
- **Core Framework**: React 19 + TypeScript
- **Framework and Routing**: `@tanstack/react-start` with `@tanstack/react-router` (server rendering and file-based routing)
- **State Management**: React Hooks + `@tanstack/react-query`
- **Styling**: TailwindCSS v4 + `class-variance-authority` + `clsx` + `tailwind-merge`
- **UI Components**: Radix UI primitives (`@radix-ui/*`) + shadcn/ui
- **3D Roadmaps**: three.js, loaded only by the 3D track pages
- **Code Editor**: CodeMirror 6 (`@uiw/react-codemirror`)
- **In-Browser Databases (WASM)**: DuckDB-WASM, PGLite, and sql.js
- **Build Tooling**: Vite + npm
- **Linting & Formatting**: ESLint + Prettier

---

## 2. Directory Structure

```text
/
├── .agents/skills/      # Rules for creating tracks and lessons
├── docs/                # Project documentation and architectural specs
├── public/              # Static assets (favicons, manifest)
├── scripts/             # Node.js scripts (e.g., datasets/build.mjs for processing CSVs)
├── src/                 # Main application source code
│   ├── components/      # React components (UI, Playgrounds, Domain-specific)
│   ├── hooks/           # Custom React hooks (e.g., user progress)
│   ├── images/          # Image assets and logos
│   ├── lessons/         # Curriculum data source (roadmap.ts, text, quizzes)
│   ├── lib/             # Utilities, formatters, and helpers
│   ├── routes/          # TanStack file-based route definitions
│   └── styles.css       # Global stylesheet (Tailwind directives)
├── package.json         # Dependencies and NPM scripts
├── vite.config.ts       # Vite bundler configuration
└── package-lock.json    # Locked npm dependency versions
```

---

## 3. System Architecture Diagram

```mermaid
flowchart TD
    %% Tooling Layer
    subgraph Build["Build & Tooling"]
        V["Vite Bundler"]
        S["scripts/datasets"]
        O["scripts/lessons<br/>Outline generator"]
    end

    %% Data Layer
    subgraph Data["Curriculum Data Layer (src/lessons/)"]
        R["roadmap.ts<br/>Source of Truth"] 
        L["Lesson Data & Quizzes"]
        OL["outline/<br/>Generated titles and paths"]
    end

    %% UI Layer
    subgraph UI["UI Components (src/components/)"]
        AS["app-sidebar.tsx<br/>Navigation Menu"]
        C["ui/<br/>Radix + shadcn/ui"]
        D["Domain UI<br/>SQL Animations, etc."]
        J["journey/<br/>3D roadmaps and level pages"]
    end

    %% Playgrounds Layer (WASM)
    subgraph Playgrounds["In-Browser Playgrounds"]
        CodeM["CodeMirror Editor"]
        WASM["WASM Engines<br/>DuckDB, PGLite, sql.js"]
        DS["Dataset Managers"]
    end

    %% Routing Layer
    subgraph Routing["Routing (src/routes/)"]
        TR(("TanStack Router"))
        Root["__root.tsx<br/>Global Layout"]
        Dyn["Dynamic Routes<br/>$topic/$lesson.tsx"]
        PRoute["Playground Routes<br/>/sql-playground"]
    end

    %% State Layer
    subgraph State["State & Utilities"]
        H["src/hooks/<br/>useProgress"]
        RQ["TanStack Query"]
        Lib["src/lib/<br/>Helpers"]
    end

    %% Relationships
    V -.-> |Compiles| Routing
    S -.-> |Generates| DS
    
    L --> |Read by| O
    O -.-> |Generates| OL
    OL -.-> |Titles and paths| R
    R -.-> |Feeds Menu Links| AS
    R -.-> |Feeds levels| J
    AS --> |Clicking navigates| TR
    TR --> Root
    Root --> Dyn
    Root --> PRoute
    
    Dyn --> |Reads content from| L
    Dyn --> |Renders using| C
    Dyn --> |Renders using| D
    Dyn -.-> |Tracks progress| H
    
    PRoute --> |Mounts| Playgrounds
    Playgrounds --> |Uses| CodeM
    Playgrounds --> |Executes queries on| WASM
    WASM --> |Loads data from| DS
```

---

## 4. Core Domains & Workflows

### A. Curriculum & Lesson Rendering
The application strictly separates content (data) from presentation (UI).
- **`src/lessons/roadmap.ts`**: The central configuration file. It defines every course track, section, pattern, and lesson. It dictates the URL paths, sidebar titles, icons, and descriptions.
- **Rendering Workflow**: 
  1. `app-sidebar.tsx` maps over `roadmap.ts` to build the navigation.
  2. When a user clicks a lesson, TanStack router loads a dynamic route. SQL lessons use one route folder per module group, for example `src/routes/sql/querying/$topic/$lesson.tsx` and `src/routes/sql/window-functions/$topic/$lesson.tsx`.
  3. The route fetches the specific text, quiz data, and component references from `src/lessons/` (for example `src/lessons/sql/window-functions-content.ts`) and renders them using `src/components/sql/` components.
  4. SQL lessons follow the fixed structure in `.agents/skills/sql-lesson-revamp/SKILL.md`: numbered sections, an intuition visual, a step-by-step SQL animation, an inline SQL sandbox practice, takeaways, and a quiz.

- **Lesson outline**: `scripts/lessons/build-outline.mjs` writes a light copy of the content files, without the lesson text, to `src/lessons/outline/`. The sidebar, search, track pages and page titles read that copy, so the full text loads only on a lesson page. It is generated, so do not edit it by hand.

### B. Interactive Playgrounds (WASM)
Playgrounds bypass the standard lesson structure to provide full-screen, interactive coding environments entirely in the browser.
- **CodeMirror Integration**: Used heavily for syntax-highlighted SQL and Python editors (`@uiw/react-codemirror`).
- **WASM Databases**: The SQL playground (`src/components/sql-playground`) spins up local WebAssembly databases (DuckDB-WASM, PGLite, or sql.js) so users can execute real SQL queries against datasets without needing a backend server.
- **Inline SQL Practice**: lessons can embed a checked exercise (`sql-practice` section). It runs in an isolated Web Worker with its own in-memory PostgreSQL, a read-only transaction and a 5 second timeout. See `docs/sql-playground-query-challenges-feature-note.md`, section 5.
- **Dataset Generation**: `scripts/datasets/build.mjs` is run via `npm run datasets` to process CSV files into a format the WASM databases can easily ingest on the client side.

### C. UI Component Architecture (`src/components/`)
Components are strictly categorized to prevent massive, bloated files:
- **`ui/`**: Purely presentational, generic components built on top of Radix UI primitives (buttons, dialogs, dropdowns). They have no business logic.
- **`app-sidebar.tsx`, `Footer.tsx`, `ThemeToggle.tsx`**: Global layout components.
- **Domain Folders (`sql/`, `python/`, `mongodb/`)**: Specialized components containing the heavy logic for specific topics (e.g., custom animations for database joins, or interactive binary tree visualizers).

- **`learning-paths/`**: Layouts shared by every track, such as `TrackIndexLayout` (track list page) and `LessonLayout` (lesson page).
- **`journey/`**: Everything the 3D tracks share: progress rules, level and gate UI, the module page (`LevelPage`), and scroll and loading helpers in `journey/world/`.

### D. 3D Track Roadmaps
SQL, Databricks and MongoDB open on a 3D view, with the plain track page as the List view.

| Track | Place | Roadmap page |
| --- | --- | --- |
| `/sql` | The Great Archive | `src/components/sql/journey/archive/GreatArchive.tsx` |
| `/databricks` | The Lakehouse Run | `src/components/databricks/journey/LakehouseRun.tsx` |
| `/mongodb` | A climb to the Evergreen Citadel | `src/components/journey/JourneyRoadmap.tsx` |

- A module is a level. Passing its final quiz with 80% opens the gate to the next one.
- Module and lesson pages show the same place as a flat drawing. They do not load three.js.
- All three share one scroll motion in `src/components/journey/world/scroll.ts`.
- The rules for these pages are in `.agents/skills/track-creation/SKILL.md`.

### E. Routing (`src/routes/`)
Using **TanStack Router**, the filesystem dictates the URL structure.
- `__root.tsx` is the outermost wrapper providing Context Providers, the Sidebar, and the overall application layout.
- The route tree is automatically generated into `src/routeTree.gen.ts`.

## 5. Scripts and Tooling
- **`npm run dev`**: Starts the Vite development server.
- **`npm run build`**: Compiles the application for production deployment.
- **`npm run datasets`**: Executes the Node.js script `scripts/datasets/build.mjs` to prepare static dataset files for the SQL playgrounds.
- **`npm run lessons:outline`**: Rebuilds `src/lessons/outline/`. The dev server and the build also do this.
- **`npm run rivet:lessons`**: Rebuilds the list of lessons that Rivet can link to.
- **`npm run typecheck`**: Checks types.
- **`npm run lint` / `format`**: Ensures code quality using ESLint and Prettier.
