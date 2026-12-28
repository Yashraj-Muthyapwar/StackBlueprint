import overviewImage from "@/images/mongodb/nosql-concepts/nosql-cycle-depot.png";
import bsonImage from "@/images/mongodb/nosql-concepts/database-collection-bson.jpg";
import type { QuizQuestion } from "@/components/lesson/Quiz";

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

// Teaching references: supplied CRUD slides on the client/server boundary and
// equality filters, and the current Atlas Free cluster, sample data, and filter docs.
export const atlasAndDataExplorer: MongoLesson = {
  slug: "atlas-and-data-explorer",
  title: "Atlas and Data Explorer",
  subtitle: "Load a sample database and verify your first query in the browser.",
  sections: [
    {
      kind: "prose",
      body: [
        "`MongoDB Atlas` is a managed service that runs MongoDB deployments. Its `Data Explorer` is a browser interface for opening collections, applying filters, and inspecting documents. In this lesson you will query a real sample database using an Atlas Free cluster.",
      ],
    },
    {
      kind: "prose",
      heading: "1. WHY: Test a query against actual data",
      body: [
        "A written example can show the shape of a filter. Running it against a live collection gives you evidence that the field names, value types, and result match what you intended. The Atlas movie sample gives everyone the same known document to look for.",
      ],
    },
    {
      kind: "prose",
      heading: "2. INTUITION: The browser is the workbench",
      body: [
        "Think of Data Explorer as the workbench where you write a request and read the result. The cluster stores the documents and processes the query. You choose where to search by opening one database and one collection in the browser.",
      ],
    },
    {
      kind: "prose",
      heading: "3. HOW: Locate the sample collection",
      body: [
        "Sign in to `cloud.mongodb.com` and open a practice project. On its overview page, choose **Create** and select the Free cluster option (`M0`). If the practice project already has a Free cluster, use it. Wait until the cluster is ready.",
        "From **Clusters**, open the cluster's actions menu and choose **Load Sample Dataset**. Select `sample_mflix` and confirm. Loading sample data requires the **Project Owner** role. If the sample is already loaded, go straight to **Data Explorer** and open the `movies` collection under `sample_mflix`. Use its **Documents** view.",
      ],
    },
    {
      kind: "prose",
      heading: "4. EXAMPLE: Find the 1903 film",
      body: [
        "Paste the filter below into the **Filter** field and apply it. The two fields require the same document to match both the title and release year. Open the result and check for `The Great Train Robbery` and `year: 1903`. MongoDB's documented sample record has the `ObjectId` shown in the practice task.",
      ],
    },
    {
      kind: "code",
      caption: "Atlas Data Explorer filter",
      code: '{ "title": "The Great Train Robbery", "year": 1903 }',
    },
    {
      kind: "prose",
      heading: "5. TRADE-OFFS: Use the right tool for the job",
      body: [
        "Data Explorer is useful when you want to inspect a document and adjust a filter quickly. For a query you plan to run repeatedly or include in application tests, save it in a script and run it through a shell or driver. If the sample collection does not appear yet, check the selected project and cluster, then confirm the data load finished.",
      ],
    },
    {
      kind: "prose",
      heading: "6. PRACTICE: Find the same film by its ID",
      body: [
        "Replace your title and year filter with the ID filter below. Record the result count and verify the title and year. Next, keep the same digits but replace the `ObjectId(...)` value with a plain quoted string. Compare the result counts and explain the difference using the types from the previous lesson.",
      ],
    },
    {
      kind: "code",
      caption: "Atlas Data Explorer filter using ObjectId",
      code: '{ "_id": ObjectId("573a1390f29313caabcd42e8") }',
    },
    {
      kind: "callout",
      tone: "info",
      title: "Conclusion",
      body: "Use Data Explorer to check a filter against real documents. Save a working filter in a script when you need to run it repeatedly.",
    },
    {
      kind: "callout",
      tone: "warn",
      title: "Common mistake: Pasting an ObjectId as plain text",
      body: "When a document stores an `ObjectId` in `_id`, use `ObjectId(...)` in the filter. Quoting the same digits as a plain string changes the value's type and the filter will miss that document.",
    },
    {
      kind: "takeaways",
      items: [
        "Atlas hosts the database. Data Explorer sends requests to it from your browser.",
        "Check the cluster, database, and collection before you interpret a result.",
        "A filter must use the right field names and value types, including `ObjectId` when that is the stored type.",
      ],
    },
    {
      kind: "quiz",
      questions: [
        {
          id: "mongo-atlas-sample-location",
          question: "Where do you open the sample movie documents in Data Explorer?",
          options: [
            "The sample_mflix database, in the movies collection.",
            "The movies database, in the sample_mflix collection.",
            "The project overview, in the cluster actions menu.",
          ],
          correctIndex: 0,
          explanation: "Data Explorer lists the sample_mflix database, and its movies collection contains the movie records.",
        },
        {
          id: "mongo-atlas-filter-fields",
          question: "What must a document match when your filter contains both title and year?",
          options: ["Either field.", "Both fields.", "Only the first field."],
          correctIndex: 1,
          explanation: "Both equality conditions apply to the same document.",
        },
        {
          id: "mongo-atlas-filter-id-type",
          question: "You replace the movie's ObjectId value in the _id filter with a string of the same digits. What happens to that movie?",
          options: [
            "It still matches because the digits are identical.",
            "It matches if you sort the results by title.",
            "It no longer matches because the stored ID has a different type.",
          ],
          correctIndex: 2,
          explanation: "The stored value is an ObjectId. A string with the same characters does not equal that ObjectId.",
        },
      ],
    },
  ],
};

export const MONGODB_TOPICS: Record<string, { lessons: MongoLesson[] }> = {
  "nosql-concepts": {
    lessons: [introductionToNoSQL, documentsCollectionsAndBson, atlasAndDataExplorer],
  },
};
