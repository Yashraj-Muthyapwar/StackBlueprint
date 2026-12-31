import { SectionRenderer as DataSectionRenderer } from "@/components/data-engineering/SectionRenderer";
import type { MongoSection } from "@/lessons/mongodb/types";

import { ChoicePractice } from "./ChoicePractice";
import { CodeBlock } from "./CodeBlock";
import { FourAnalogiesFlow } from "./nosql-concepts/FourAnalogiesFlow";
import { FourQueriesFlow } from "./nosql-concepts/FourQueriesFlow";
import { FilingCabinetFlow } from "./nosql-concepts/FilingCabinetFlow";
import { ImplicitCreateFlow } from "./nosql-concepts/ImplicitCreateFlow";
import { LabelledContainersFlow } from "./nosql-concepts/LabelledContainersFlow";
import { TypedDocumentFlow } from "./nosql-concepts/TypedDocumentFlow";
import { FormsAndFoldersFlow } from "./nosql-concepts/FormsAndFoldersFlow";
import { CatalogRecordFlow } from "./nosql-concepts/CatalogRecordFlow";
import { InsertFindFlow } from "./nosql-concepts/InsertFindFlow";
import { OrderQueriesFlow } from "./nosql-concepts/OrderQueriesFlow";
import { OrderRecordsFlow } from "./nosql-concepts/OrderRecordsFlow";
import { SharedCollectionFlow } from "./nosql-concepts/SharedCollectionFlow";

const VISUALS = {
  "labelled-containers": LabelledContainersFlow,
  "typed-document": TypedDocumentFlow,
  "filing-cabinet": FilingCabinetFlow,
  "implicit-create": ImplicitCreateFlow,
  "catalog-record": CatalogRecordFlow,
  "insert-find": InsertFindFlow,
  "order-records": OrderRecordsFlow,
  "order-queries": OrderQueriesFlow,
  "four-analogies": FourAnalogiesFlow,
  "four-queries": FourQueriesFlow,
  "forms-and-folders": FormsAndFoldersFlow,
  "shared-collection": SharedCollectionFlow,
};

export function SectionRenderer({
  section,
  onQuizActiveChange,
}: {
  section: MongoSection;
  onQuizActiveChange: (active: boolean) => void;
}) {
  if (section.kind === "mongodb-visual") {
    const Visual = VISUALS[section.id];
    return <Visual caption={section.caption} />;
  }
  if (section.kind === "mongodb-choice-practice") {
    return <ChoicePractice tasks={section.tasks} summary={section.summary} />;
  }
  if (section.kind === "code") {
    return <CodeBlock code={section.code} caption={section.caption} language={section.language} />;
  }
  return <DataSectionRenderer section={section} onQuizActiveChange={onQuizActiveChange} />;
}
