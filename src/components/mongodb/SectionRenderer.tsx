import { lazy, Suspense } from "react";
import { ClientOnly } from "@tanstack/react-router";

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
import { ElemMatchFlow } from "./nosql-concepts/ElemMatchFlow";
import { EmployeeFolderFlow } from "./nosql-concepts/EmployeeFolderFlow";
import { OrderReadFlow } from "./nosql-concepts/OrderReadFlow";
import { OrderRoutingFlow } from "./nosql-concepts/OrderRoutingFlow";
import { ReplicaSetFlow } from "./nosql-concepts/ReplicaSetFlow";
import { ShardedClusterFlow } from "./nosql-concepts/ShardedClusterFlow";
import { WarehouseNetworkFlow } from "./nosql-concepts/WarehouseNetworkFlow";
import { FormsAndFoldersFlow } from "./nosql-concepts/FormsAndFoldersFlow";
import { CatalogRecordFlow } from "./nosql-concepts/CatalogRecordFlow";
import { InsertFindFlow } from "./nosql-concepts/InsertFindFlow";
import { OrderQueriesFlow } from "./nosql-concepts/OrderQueriesFlow";
import { OrderRecordsFlow } from "./nosql-concepts/OrderRecordsFlow";
import { SharedCollectionFlow } from "./nosql-concepts/SharedCollectionFlow";

const NoSqlCheatsheet = lazy(() => import("./nosql-concepts/NoSqlCheatsheet"));

const VISUALS = {
  "employee-folder": EmployeeFolderFlow,
  "elem-match": ElemMatchFlow,
  "order-read": OrderReadFlow,
  "warehouse-network": WarehouseNetworkFlow,
  "replica-set": ReplicaSetFlow,
  "sharded-cluster": ShardedClusterFlow,
  "order-routing": OrderRoutingFlow,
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
  if (section.kind === "cheatsheet") {
    const loading = <div className="h-96 animate-pulse rounded-2xl bg-surface-2/40" />;
    return (
      <ClientOnly fallback={loading}>
        <Suspense fallback={loading}>
          <NoSqlCheatsheet />
        </Suspense>
      </ClientOnly>
    );
  }
  if (section.kind === "mongodb-choice-practice") {
    return <ChoicePractice tasks={section.tasks} summary={section.summary} />;
  }
  if (section.kind === "code") {
    return <CodeBlock code={section.code} caption={section.caption} language={section.language} />;
  }
  return <DataSectionRenderer section={section} onQuizActiveChange={onQuizActiveChange} />;
}
