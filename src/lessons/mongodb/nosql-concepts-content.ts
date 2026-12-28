import overviewImage from "@/images/mongodb/nosql-concepts/nosql-cycle-depot.png";
import bsonImage from "@/images/mongodb/nosql-concepts/database-collection-bson.jpg";
import type { QuizQuestion } from "@/components/lesson/Quiz";
import { atlasAndDataExplorer } from "./getting-started-atlas-content";
import { capTheorem, typesOfNoSQLDatabases } from "./nosql-models-content";

export type MongoSection =
  | { kind: "image"; src: string; alt: string; caption: string }
  | { kind: "prose"; heading?: string; body: string[] }
  | { kind: "code"; caption: string; code: string }
  | { kind: "catalog-walkthrough"; caption: string }
  | { kind: "table"; caption: string; headers: string[]; rows: string[][] }
  | { kind: "callout"; tone: "warn" | "info"; title: string; body: string }
  | { kind: "takeaways"; items: string[] }
  | { kind: "quiz"; questions: QuizQuestion[] };

export type MongoLesson = {
  slug: string;
  title: string;
  subtitle: string;
  sections: MongoSection[];
};

// Teaching references: supplied Notion NoSQL notes, Basics & Data Modeling slides,
// and https://www.mongodb.com/resources/basics/databases/cap-theorem.
export const introductionToNoSQL: MongoLesson = {
  slug: "introduction-to-nosql",
  title: "Introduction to NoSQL",
  subtitle: "Follow two Cycle Depot products from rows into documents.",
  sections: [
    {
      kind: "prose",
      body: [
        "`NoSQL` is an umbrella term for database models such as document, key-value, wide-column, and graph. MongoDB is a document database. It groups records with named fields into collections, so an application can work with records whose fields and nested structure reflect what it needs to read or update together.",
      ],
    },
    {
      kind: "prose",
      heading: "1. WHY: One catalog, different product details",
      body: [
        "Cycle Depot wants one product page for every item in its catalog. The page always needs a name and a price, but some details apply only to certain products. The team has to decide which values each product carries and which ones the application can treat as optional.",
      ],
    },
    {
      kind: "prose",
      heading: "2. INTUITION: Give each product a record",
      body: [
        "Think of a shelf of product cards. Each card describes one item. Every card can have a name and price, while selected cards can also carry extra details. The shelf is the `collection` and each card is a `document`.",
      ],
    },
    {
      kind: "image",
      src: overviewImage,
      alt: "Cycle Depot product 7, Aero Sprint Pro, represented as a row and a document with the same name and price.",
      caption: "Aero Sprint Pro keeps its ID, name, and price as the row becomes a document.",
    },
    {
      kind: "prose",
      heading: "3. HOW: Read fields inside a collection",
      body: [
        "A document holds field and value pairs. In the product record, `name` identifies the field and `Aero Sprint Pro` is its value. A collection groups documents of the same business purpose. Documents in that collection can include different fields, subject to any validation rules you set.",
        "Different NoSQL models serve different access patterns. A key-value store fits a lookup by an exact cart ID. A graph fits questions about paths between connected riders. A document fits retrieving the details for one product page together.",
      ],
    },
    {
      kind: "prose",
      heading: "4. EXAMPLE: Follow the Cycle Depot products",
      body: [
        "Step through the walkthrough. Watch the name and numeric price move from the source row into the Aero Sprint Pro document. On the last step, its proposed document includes `in_stock: 99`. The Switchback Enduro source row has stock of 10, but its proposed document omits that field. From the document alone, a reader cannot infer the stock count.",
      ],
    },
    {
      kind: "catalog-walkthrough",
      caption: "Trace the source values into two product documents and compare their fields.",
    },
    {
      kind: "prose",
      heading: "5. TRADE-OFFS: Choose for the way you read",
      body: [
        "A product document keeps details together when the app usually needs them in one read. If the same changing detail appears in many documents, copies can fall out of sync. A relational design can keep that detail in one place and join it into a product view.",
        "A separate decision arises when servers hold copies of the same data. If a network partition cuts communication between them, CAP says the system cannot guarantee both that every read sees the latest completed write and that every request to a working server receives a successful response. This is a property of distributed systems across data models.",
      ],
    },
    {
      kind: "prose",
      heading: "6. PRACTICE: Decide what the page can rely on",
      body: [
        "Using the walkthrough, write down two fields the price display should require. Then write one sentence describing what the page should display if a product document omits `in_stock`. State which source row you would inspect before filling in the missing value.",
      ],
    },
    {
      kind: "callout",
      tone: "info",
      title: "Conclusion",
      body: "Keep details together when the product page reads them together. Store frequently changing shared details in one place when keeping multiple copies in sync would add work.",
    },
    {
      kind: "callout",
      tone: "warn",
      title: "Common mistake: Assuming NoSQL is always faster",
      body: "Flexible document shapes help you model a varied catalog. To judge performance, look at the queries your application runs, the available indexes, and how often the data changes.",
    },
    {
      kind: "takeaways",
      items: [
        "`NoSQL` includes several data models. MongoDB uses documents grouped into collections.",
        "Start with the values the application needs to read together.",
        "A missing field leaves the application without that value. Validation can enforce the fields the application requires.",
      ],
    },
    {
      kind: "quiz",
      questions: [
        {
          id: "mongo-nosql-intro-v2-meaning",
          question: "What does NoSQL describe?",
          options: [
            "A family of database models beyond relational tables.",
            "One query language used by every database.",
            "A guarantee that queries will run faster.",
          ],
          correctIndex: 0,
          explanation: "Document, key-value, wide-column, and graph databases are all examples of NoSQL models.",
        },
        {
          id: "mongo-nosql-intro-v2-fields",
          question: "Two Cycle Depot products share a MongoDB collection. Must they have identical fields?",
          options: [
            "Yes, a collection requires the same fields in every document.",
            "They can have different optional fields and still follow the same validation rules.",
            "They can differ only if every field is optional.",
          ],
          correctIndex: 1,
          explanation: "You can require fields such as name and price while letting details such as stock vary by document.",
        },
        {
          id: "mongo-nosql-intro-v2-rules",
          question: "Which rule supports a product page that always displays a price?",
          options: [
            "Require every optional detail on every product.",
            "Accept a text description in place of a number.",
            "Require a numeric price on each product.",
          ],
          correctIndex: 2,
          explanation: "A required numeric price gives the page a consistent value to display and compare.",
        },
      ],
    },
  ],
};

// Teaching references: supplied Basics & Data Modeling slides and the MongoDB
// manual pages on documents, BSON types, Extended JSON v2, and schema validation.
export const documentsCollectionsAndBson: MongoLesson = {
  slug: "documents-collections-and-bson",
  title: "Documents, Collections, and BSON",
  subtitle: "Read a document's shape and tell a field's value from its BSON type.",
  sections: [
    {
      kind: "prose",
      body: [
        "MongoDB organizes data into databases, collections, and documents. It represents each document as `BSON`, a binary format that records field names, values, and types. A type tells MongoDB how to interpret a value, such as a date, a number, or an array.",
      ],
    },
    {
      kind: "prose",
      heading: "1. WHY: A price needs a type",
      body: [
        "A product page can display either the number 5400 or the text 5400. A report needs to know which value it can treat as a number. Storing the price with a numeric type lets the database apply numeric operations, and a validation rule can enforce the type the catalog expects.",
      ],
    },
    {
      kind: "prose",
      heading: "2. INTUITION: Zoom in from the database to a field",
      body: [
        "Open the Cycle Depot database, then the products collection, then a single product document. The collection contains the product records. Inside each record, the values can have different types, just as a product card can contain a name, a date, and a list of options.",
      ],
    },
    {
      kind: "image",
      src: bsonImage,
      alt: "A database contains collections, a collection contains BSON documents, and document fields can have string, date, or array values.",
      caption: "Follow the hierarchy from a database to a collection, then inspect the types inside one BSON document.",
    },
    {
      kind: "prose",
      heading: "3. HOW: Read shape and type separately",
      body: [
        "In an ordinary collection, `_id` identifies a document. When an insert omits it, an `ObjectId` is usually supplied automatically. Other fields can hold strings, booleans, nulls, embedded documents, arrays, or numeric values such as `Int32`, `Int64`, `Double`, and `Decimal128`. BSON also supports types such as `Date` and binary data.",
        "`Extended JSON` is a text representation that carries BSON type information with markers. For example, `$date` marks a BSON date and `$numberDecimal` marks a decimal value. This matters when a record leaves the database as text and needs to preserve its types.",
      ],
    },
    {
      kind: "prose",
      heading: "4. EXAMPLE: Read a typed product document",
      body: [
        "Here is a teaching document that uses the Cycle Depot name and price. The ID, reviewed date, and tags are example values. The price is a decimal, the reviewed value is a date, and the tags form an array with one string.",
      ],
    },
    {
      kind: "code",
      caption: "Relaxed Extended JSON",
      code: `{
  "_id": { "$oid": "65b000000000000000000007" },
  "name": "Aero Sprint Pro",
  "price": { "$numberDecimal": "5400.00" },
  "reviewedAt": { "$date": "2025-06-01T00:00:00Z" },
  "tags": ["road"]
}`,
    },
    {
      kind: "prose",
      heading: "5. TRADE-OFFS: Give optional fields room to vary",
      body: [
        "A collection can hold documents with different shapes. Use validation for the fields that a workflow relies on, such as a numeric price. Keep fields such as tags optional if a product page can work without them. A stricter price rule can require `Decimal128` if all clients are ready to supply that type.",
      ],
    },
    {
      kind: "prose",
      heading: "6. PRACTICE: Apply a catalog rule",
      body: [
        "Assume the collection requires a string name and a numeric price. Other fields are optional. For each candidate below, predict whether an insert would pass. Record the price type and name the rule that decides the outcome. For the middle candidate, identify the smallest change that would make it pass.",
      ],
    },
    {
      kind: "code",
      caption: "Three independent candidates in Extended JSON",
      code: `{ "name": "Switchback Enduro", "price": 4150 }
{ "name": "Aero Sprint Pro", "price": "5400" }
{ "name": "Aero Sprint Pro", "price": { "$numberDecimal": "5400.00" },
  "tags": ["road"] }`,
    },
    {
      kind: "callout",
      tone: "info",
      title: "Conclusion",
      body: "Validate the types your application relies on, such as a numeric price. Leave fields optional when the application can handle their absence.",
    },
    {
      kind: "callout",
      tone: "warn",
      title: "Common mistake: Reading a quoted price as a number",
      body: "Putting quotes around `5400` gives you a BSON string. To represent a decimal price in Extended JSON, use the `$numberDecimal` wrapper.",
    },
    {
      kind: "takeaways",
      items: [
        "A database contains collections. A collection contains documents with named fields and typed values.",
        "`BSON` stores type information. `Extended JSON` can preserve it when a document is represented as text.",
        "Use validation to protect the fields your application depends on.",
      ],
    },
    {
      kind: "quiz",
      questions: [
        {
          id: "mongo-bson-hierarchy",
          question: "Which order goes from the largest grouping to one record?",
          options: [
            "Collection, database, document.",
            "Database, document, collection.",
            "Database, collection, document.",
          ],
          correctIndex: 2,
          explanation: "A database contains collections, and a collection groups related documents.",
        },
        {
          id: "mongo-bson-decimal-type",
          question: "What BSON type does the Extended JSON value { \"$numberDecimal\": \"5400.00\" } represent?",
          options: ["Decimal128", "String", "Double"],
          correctIndex: 0,
          explanation: "The $numberDecimal wrapper identifies Decimal128. The quotes are part of the Extended JSON representation.",
        },
        {
          id: "mongo-bson-optional-fields",
          question: "A validator requires a string name and a numeric price. What happens when a product has both fields but no tags?",
          options: [
            "It fails because every product must have tags.",
            "It passes because tags are optional under this rule.",
            "It passes only if tags are added as an empty array.",
          ],
          correctIndex: 1,
          explanation: "The document satisfies both required fields. This validator has no rule requiring tags.",
        },
      ],
    },
  ],
};

export const MONGODB_TOPICS: Record<string, { lessons: MongoLesson[] }> = {
  "nosql-concepts": {
    lessons: [introductionToNoSQL, typesOfNoSQLDatabases, capTheorem, documentsCollectionsAndBson],
  },
  "getting-started-atlas": { lessons: [atlasAndDataExplorer] },
};
