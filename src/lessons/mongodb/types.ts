import type { Section } from "../types";

export type ChoiceTask = {
  title: string;
  requirement: string;
  /** Exactly one option is correct. Give each a `code` block or a short `label`. */
  options: { code?: string; label?: string; correct?: boolean; feedback: string }[];
};

export type MongoSection =
  | Section
  | {
      kind: "mongodb-visual";
      id:
        | "forms-and-folders"
        | "shared-collection"
        | "four-analogies"
        | "four-queries"
        | "order-records"
        | "order-queries"
        | "catalog-record"
        | "insert-find"
        | "filing-cabinet"
        | "implicit-create"
        | "labelled-containers"
        | "typed-document"
        | "employee-folder"
        | "elem-match"
        | "order-read"
        | "warehouse-network"
        | "replica-set"
        | "sharded-cluster"
        | "order-routing";
      caption: string;
    }
  | { kind: "cheatsheet"; cheatsheetId: "nosql-concepts" }
  | { kind: "mongodb-choice-practice"; tasks: ChoiceTask[]; summary: string };

export type MongoLesson = {
  title: string;
  slug: string;
  kind?: "quiz" | "cheatsheet";
  subtitle?: string;
  /** An empty array marks a lesson that is not written yet. */
  sections: MongoSection[];
};
