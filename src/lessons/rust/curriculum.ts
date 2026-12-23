import {
  Braces,
  Box,
  Boxes,
  Code2,
  FileText,
  HelpCircle,
  Layers,
  List,
  ShieldAlert,
  Terminal,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { LessonContent } from "@/lessons/types";
import type { RoadmapSection } from "@/lessons/roadmap";

function rustModule(
  number: number,
  slug: string,
  title: string,
  blurb: string,
  icon: LucideIcon,
  topics: [slug: string, title: string][],
) {
  const path = `/rust/${slug}`;
  const lessons = [
    ...topics.map(([lessonSlug, lessonTitle], index) => ({
      slug: lessonSlug,
      title: `${number}.${index + 1} ${lessonTitle}`,
    })),
    { slug: `rust-${slug}-final-quiz`, title: `${title}: Final Quiz` },
    { slug: `rust-${slug}-cheatsheet`, title: `${title}: Cheatsheet` },
  ].map(
    (lesson) =>
      ({
        ...lesson,
        path: `${path}/${lesson.slug}`,
        sections: [],
      }) satisfies Omit<LessonContent, "subtitle"> & { path: string },
  );

  return { icon, module: { slug, title: `${number}. ${title}`, path, blurb, lessons } };
}

const phases = [
  {
    title: "Phase 1 — Rust Fundamentals",
    blurb:
      "Set up the Rust toolchain, read input, and learn how Rust expresses types and control flow.",
    patterns: [
      rustModule(
        1,
        "getting-started",
        "Getting Started",
        "Beginner · Install Rust, read a minimal program, and build it with Cargo.",
        Terminal,
        [
          ["introduction-to-rust", "Introduction to Rust and its features"],
          ["installation-and-rust-toolchain", "Installation and Rust toolchain"],
          ["hello-world-and-program-structure", "Hello World and program structure"],
          ["formatted-printing-and-comments", "Formatted printing and comments"],
          ["cargo-and-project-management", "Cargo and project management"],
        ],
      ),
      rustModule(
        2,
        "first-hands-on-project",
        "First Hands-on Project",
        "Beginner · Read input, import crates, and parse and compare values.",
        Terminal,
        [
          ["reading-user-input", "Reading user input"],
          ["importing-libraries-and-external-crates", "Importing libraries and external crates"],
          ["parsing-and-comparing-values", "Parsing and comparing values"],
          ["building-an-interactive-program", "Building an interactive program"],
        ],
      ),
      rustModule(
        3,
        "common-programming-concepts",
        "Common Programming Concepts",
        "Beginner · Use Rust’s types, functions, expressions, and control flow.",
        Code2,
        [
          ["variables-mutability-and-constants", "Variables, mutability, and constants"],
          ["variable-scope-and-shadowing", "Variable scope and shadowing"],
          ["scalar-data-types", "Scalar data types"],
          ["tuples-and-arrays", "Compound types: tuples and arrays"],
          ["type-inference-and-type-conversion", "Type inference and type conversion"],
          ["rust-functions", "Functions"],
          ["statements-and-expressions", "Statements and expressions"],
          ["operators-and-conditional-statements", "Operators and conditional statements"],
          ["rust-loops", "Loops: loop, while, and for"],
        ],
      ),
    ],
  },
  {
    title: "Phase 2 — Rust Core Concepts",
    blurb:
      "Work with ownership and borrowing, organize data and code, and express constraints through Rust’s type system.",
    patterns: [
      rustModule(
        4,
        "ownership",
        "Ownership",
        "Critical · Follow values through moves, borrows, and function calls.",
        ShieldAlert,
        [
          ["memory-safety-and-memory-management", "Memory safety and memory management"],
          ["stack-and-heap", "Stack and heap"],
          ["ownership-rules", "Ownership rules"],
          ["move-semantics", "Move semantics"],
          ["copy-vs-clone", "Copy vs Clone"],
          ["ownership-in-functions", "Ownership in functions"],
          ["references-and-borrowing", "References and borrowing"],
          ["mutable-and-immutable-references", "Mutable and immutable references"],
          ["borrow-checker-and-dangling-references", "Borrow checker and dangling references"],
          ["slices-and-string-slices", "Slices and string slices"],
        ],
      ),
      rustModule(
        5,
        "structs",
        "Structs",
        "Group data into structs and define operations with methods and associated functions.",
        Box,
        [
          ["defining-and-creating-structs", "Defining and creating structs"],
          ["struct-ownership", "Struct ownership"],
          ["tuple-structs-and-unit-structs", "Tuple structs and unit structs"],
          ["methods-and-associated-functions", "Methods and associated functions"],
          ["implementation-blocks", "Implementation blocks"],
        ],
      ),
      rustModule(
        6,
        "enums-and-pattern-matching",
        "Enums and Pattern Matching",
        "Represent alternatives with enums and handle them with patterns.",
        Braces,
        [
          ["enums-and-variants", "Enums and variants"],
          ["enums-with-associated-data", "Enums with associated data"],
          ["option-type", "Option type"],
          ["match-expressions", "Match expressions"],
          ["if-let-and-let-else", "if let and let else"],
        ],
      ),
      rustModule(
        7,
        "project-organization",
        "Project Organization",
        "Organize code into packages, crates, and modules with clear visibility boundaries.",
        Layers,
        [
          ["packages-and-crates", "Packages and crates"],
          ["rust-modules", "Modules"],
          ["visibility-and-privacy", "Visibility and privacy"],
          ["paths-and-use-statements", "Paths and use statements"],
        ],
      ),
      rustModule(
        8,
        "common-collections",
        "Common Collections",
        "Store sequences, UTF-8 text, key-value pairs, and unique values.",
        List,
        [
          ["rust-vectors", "Vectors"],
          ["strings-and-utf-8", "Strings and UTF-8"],
          ["rust-hashmaps", "HashMaps"],
          ["rust-hashsets", "HashSets"],
        ],
      ),
      rustModule(
        9,
        "error-handling",
        "Error Handling",
        "Decide when to panic and how to return, propagate, and model recoverable errors.",
        ShieldAlert,
        [
          ["panic-and-unrecoverable-errors", "Panic and unrecoverable errors"],
          ["result-type", "Result type"],
          ["recoverable-errors", "Recoverable errors"],
          ["error-propagation", "Error propagation and the ? operator"],
          ["custom-errors", "Custom errors"],
        ],
      ),
      rustModule(
        10,
        "generics-traits-and-lifetimes",
        "Generics, Traits and Lifetimes",
        "Critical · Write generic APIs, constrain types with traits, and describe how long borrows can live.",
        Boxes,
        [
          ["generic-functions-and-types", "Generic functions and types"],
          ["rust-traits", "Traits"],
          ["trait-bounds", "Trait bounds"],
          ["associated-types", "Associated types"],
          ["lifetime-annotations", "Lifetime annotations"],
          ["lifetimes-in-functions-and-structs", "Lifetimes in functions and structs"],
          ["lifetime-elision", "Lifetime elision"],
          ["static-lifetimes", "Static lifetimes"],
        ],
      ),
    ],
  },
];

export const RUST_MODULES = phases.flatMap((phase) => phase.patterns.map(({ module }) => module));

export const RUST_ROADMAP_SECTIONS: RoadmapSection[] = phases.map((phase) => ({
  ...phase,
  patterns: phase.patterns.map(({ icon, module }) => ({
    ...module,
    lessons: module.lessons.map(({ slug, title, path }) => ({
      slug,
      title,
      path,
      icon: slug.endsWith("-final-quiz")
        ? HelpCircle
        : slug.endsWith("-cheatsheet")
          ? FileText
          : icon,
    })),
  })),
}));
