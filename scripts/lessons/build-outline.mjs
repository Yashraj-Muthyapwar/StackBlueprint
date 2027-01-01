#!/usr/bin/env node
/**
 * Writes a light copy of the lesson files, without the lesson text, to
 * src/lessons/outline. The sidebar, the search, the track pages and the page
 * titles read that copy, so a visitor downloads the text of a lesson only when
 * a lesson page opens.
 *
 * Lessons are still written in one place, their content file. This runs by
 * itself when the dev server starts, when a lesson file changes and before a
 * build. Run it by hand with `npm run lessons:outline`.
 *
 * In a route file, `head`, `loader` and `beforeLoad` always load with the first
 * page of the site. Import the outline there, and the full content only in the
 * component.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as lucide from "lucide-react";
import { runnerImport } from "vite";

const root = fileURLToPath(new URL("../../", import.meta.url));
const lessonsDir = join(root, "src/lessons");
const outDir = join(lessonsDir, "outline");

/** Content file under src/lessons -> what to copy from it, and the type of each copy. */
const SOURCES = {
  patterns: { patterns: "PatternOutline[]" },
  "ai-engineering/core-concepts-content": { AI_ENGINEERING_TOPICS: "LessonGroups" },
  "aws-cloud-practitioner/introduction-to-the-cloud-content": { AWS_TOPICS: "LessonGroups" },
  "databricks/curriculum": {
    DATABRICKS_MODULES: "ModuleOutline[]",
    DATABRICKS_SECTIONS: "RoadmapSection[]",
  },
  "git-github/curriculum": { GIT_MODULES: "ModuleOutline[]", GIT_SECTIONS: "RoadmapSection[]" },
  "mongodb/curriculum": { MONGODB_CURRICULUM: "CurriculumOutline[]" },
  "mongodb/nosql-concepts-content": { MONGODB_TOPICS: "TopicOutlines" },
  "rust/curriculum": { RUST_MODULES: "ModuleOutline[]", RUST_ROADMAP_SECTIONS: "RoadmapSection[]" },
  "sql/foundations-content": { FOUNDATION_TOPICS: "Outlined" },
  "sql/querying-content": { QUERYING_TOPICS: "Outlined" },
  "sql/specialized-content": { SPECIALIZED_TOPICS: "Outlined" },
  "sql/window-functions-content": { WINDOW_FUNCTION_TOPICS: "Outlined" },
  "system-design/distributed-systems": { DISTRIBUTED_SYSTEMS_TOPICS: "Outlined" },
  "system-design/foundations-content": { FOUNDATIONS_TOPICS: "Outlined" },
  "transformers/foundations-content": { TRANSFORMER_TOPICS: "LessonGroups" },
  "web-scraping/automation-content": { AUTOMATION_TOPICS: "Outlined" },
  "web-scraping/foundations-content": { FOUNDATION_TOPICS: "Outlined" },
  "web-scraping/scale-content": { SCALE_TOPICS: "Outlined" },
};

/** The only fields of a lesson that menus, search and page titles need. */
const LESSON_FIELDS = ["slug", "title", "subtitle", "tag", "kind", "path", "icon", "spotIt"];

const iconName = (value) =>
  value?.displayName && lucide[value.displayName] === value ? value.displayName : undefined;

/** Turns a value into source code, with lessons cut down to LESSON_FIELDS. */
function print(value, icons, where) {
  const icon = iconName(value);
  if (icon) {
    icons.add(icon);
    return icon;
  }
  if (Array.isArray(value)) {
    return `[${value.map((item, i) => print(item, icons, `${where}[${i}]`)).join(",\n")}]`;
  }
  if (value && typeof value === "object") {
    const isLesson = Array.isArray(value.sections) || typeof value.build === "function";
    const entries = Object.entries(value).filter(
      ([key, item]) => item !== undefined && (!isLesson || LESSON_FIELDS.includes(key)),
    );
    const parts = entries.map(
      ([key, item]) => `${JSON.stringify(key)}: ${print(item, icons, `${where}.${key}`)}`,
    );
    if (isLesson) {
      const quiz = value.sections?.find((section) => section.kind === "quiz");
      parts.push(`"ready": ${typeof value.build === "function" || value.sections.length > 0}`);
      if (quiz?.questions) parts.push(`"quizQuestions": ${quiz.questions.length}`);
    }
    return `{ ${parts.join(", ")} }`;
  }
  if (typeof value === "function") throw new Error(`${where} is a function that is not an icon`);
  return JSON.stringify(value);
}

/** Loads the content files as real modules, so computed titles and paths are right. */
export async function generateOutline() {
  const names = Object.keys(SOURCES);
  const entry = "\0lesson-outline-entry";
  const { module } = await runnerImport(entry, {
    root,
    configFile: false,
    logLevel: "error",
    resolve: { tsconfigPaths: true },
    plugins: [
      {
        name: "lesson-outline-entry",
        resolveId: (id) => (id === entry ? entry : undefined),
        load: (id) =>
          id === entry
            ? names
                .map(
                  (name, i) => `export * as m${i} from ${JSON.stringify(join(lessonsDir, name))};`,
                )
                .join("\n")
            : undefined,
      },
    ],
  });

  let changed = 0;
  names.forEach((name, i) => {
    const icons = new Set();
    const exported = Object.entries(SOURCES[name]).map(([key, type]) => {
      const value = module[`m${i}`][key];
      if (!value) throw new Error(`${name} does not export ${key}`);
      const annotation = type === "Outlined" ? `Outlined<typeof ${key}_FULL>` : type;
      return `export const ${key}: ${annotation} = ${print(value, icons, key)};\n`;
    });
    const types = [...new Set(Object.values(SOURCES[name]).map((type) => type.replace("[]", "")))];
    const up = "../".repeat(name.split("/").length);
    const outlineTypes = types.filter((type) => type !== "RoadmapSection");
    const text = [
      "// Generated by scripts/lessons/build-outline.mjs. Do not edit by hand.",
      `// Edit src/lessons/${name}.ts instead.`,
      icons.size ? `import { ${[...icons].sort().join(", ")} } from "lucide-react";` : "",
      outlineTypes.length
        ? `import type { ${outlineTypes.join(", ")} } from "${up}outline-types";`
        : "",
      ...Object.entries(SOURCES[name])
        .filter(([, type]) => type === "Outlined")
        .map(([key]) => `import type { ${key} as ${key}_FULL } from "${up}${name}";`),
      types.includes("RoadmapSection") ? `import type { RoadmapSection } from "${up}roadmap";` : "",
    ]
      .filter(Boolean)
      .concat("", exported)
      .join("\n");
    const file = join(outDir, `${name}.ts`);
    if (existsSync(file) && readFileSync(file, "utf8") === text) return;
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
    changed++;
  });
  return { files: names.length, changed };
}

/** Vite plugin: writes the outline before a build, on dev-server start and after lesson edits. */
export function lessonOutline() {
  let started;
  let serving = false;
  return {
    name: "lesson-outline",
    configResolved(config) {
      serving = config.command === "serve";
    },
    async buildStart() {
      // The client and server builds share one run.
      started ??= generateOutline();
      try {
        await started;
      } catch (error) {
        // A build must not ship menus that are out of date. The dev server can wait for a fix.
        if (!serving) throw error;
        console.warn("[lessons] could not update the outline:", error);
      }
    },
    configureServer(server) {
      let timer;
      const onFileEvent = (file) => {
        if (!file.startsWith(lessonsDir) || file.startsWith(outDir) || !file.endsWith(".ts"))
          return;
        clearTimeout(timer);
        timer = setTimeout(() => {
          generateOutline().catch((error) =>
            console.warn("[lessons] could not update the outline:", error.message),
          );
        }, 200);
      };
      for (const event of ["change", "add", "unlink"]) server.watcher.on(event, onFileEvent);
    },
  };
}

// Run directly: `npm run lessons:outline`
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { files, changed } = await generateOutline();
  console.log(`${files} outline files in ${relative(root, outDir)}, ${changed} updated`);
}
