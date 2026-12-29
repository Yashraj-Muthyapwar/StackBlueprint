import hierarchyImg from "@/images/mongodb/nosql-concepts/documents_databases_collections.jpg";
import type { MongoLesson } from "../types";

export const databasesCollectionsAndDocuments: MongoLesson = {
  title: "Databases, collections and documents",
  slug: "databases-collections-and-documents",
  subtitle: "The three levels of MongoDB data, and when each one is created.",
  sections: [
    {
      kind: "prose",
      body: ["MongoDB organizes its data into three primary levels."],
    },
    {
      kind: "table",
      caption: "MongoDB terms and their PostgreSQL equivalents",
      headers: ["MongoDB", "Description", "PostgreSQL equivalent"],
      rows: [
        ["Database", "Logical container for collections", "Database"],
        ["Collection", "Group of documents", "Table"],
        ["Document", "Individual BSON data record", "Row"],
        ["Field", "Named value within a document", "Column, approximately"],
        ["_id", "Document identifier", "Primary key"],
      ],
    },
    {
      kind: "image",
      src: hierarchyImg,
      alt: "Infographic showing a MongoDB deployment that holds a retail database, with products and customers collections and their documents",
      caption:
        "A deployment holds databases, a database holds collections, and each holds documents",
    },
    {
      kind: "prose",
      heading: "1. WHY: A place for every record",
      body: ["This hierarchy helps applications:"],
    },
    {
      kind: "list",
      items: [
        "Separate data by application or business domain.",
        "Organize related data into collections.",
        "Manage access permissions and indexes.",
        "Retrieve and modify individual records.",
      ],
    },
    {
      kind: "prose",
      heading: "2. INTUITION: A filing cabinet",
      body: ["Think of a filing cabinet:"],
    },
    {
      kind: "list",
      items: [
        "**Database:** The cabinet.",
        "**Collection:** A folder inside the cabinet.",
        "**Document:** An individual record inside a folder.",
        "**Field:** A piece of information within a record.",
      ],
    },
    {
      kind: "mongodb-visual",
      id: "filing-cabinet",
      caption: "Each level sits inside the one before it",
    },
    {
      kind: "prose",
      heading: "3. HOW: The MongoDB data hierarchy",
      body: [
        "A database contains collections. Each collection contains documents.",
        "### A. Database",
        "A MongoDB deployment can contain multiple databases. Each database provides a separate logical `namespace` for its collections.",
        "### B. Collection",
        "A collection groups documents. By default, the documents do not need identical fields or data types.",
        "The combination of a database name and collection name is called a **namespace**.",
      ],
    },
    {
      kind: "code",
      language: "text",
      caption: "MongoDB: A namespace",
      code: `retail.products
   ↑       ↑
Database  Collection`,
    },
    {
      kind: "prose",
      body: ["### C. Document", "A document consists of field-value pairs."],
    },
    {
      kind: "code",
      language: "json",
      caption: "MongoDB: A document",
      code: `{
    "_id": 101,
    "name": "Laptop",
    "price": 899
}`,
    },
    {
      kind: "list",
      items: [
        "`_id`: Identifies the document.",
        "`name`, `price`: Field names.",
        '`"Laptop"`, `899`: Field values.',
      ],
    },
    {
      kind: "prose",
      body: [
        "MongoDB requires an `_id` field in standard collections. If you omit it during insertion, an `ObjectId` is normally generated automatically.",
      ],
    },
    {
      kind: "prose",
      heading: "4. EXAMPLE: A retail database",
      body: ["The following commands use `mongosh`.", "Select a database:"],
    },
    {
      kind: "code",
      language: "javascript",
      caption: "MongoDB: Select a database",
      code: `use retail`,
    },
    {
      kind: "prose",
      body: ["Insert a document into a collection:"],
    },
    {
      kind: "code",
      language: "javascript",
      caption: "MongoDB: Insert a document",
      code: `db.products.insertOne({
    _id: 101,
    name: "Laptop",
    price: 899
})`,
    },
    {
      kind: "prose",
      body: [
        "MongoDB creates the `retail` database and `products` collection if they do not already exist.",
        "Retrieve documents:",
      ],
    },
    {
      kind: "code",
      language: "javascript",
      caption: "MongoDB: Retrieve documents",
      code: `db.products.find()`,
    },
    {
      kind: "prose",
      body: ["View databases and collections:"],
    },
    {
      kind: "code",
      language: "javascript",
      caption: "MongoDB: List databases and collections",
      code: `show dbs
show collections`,
    },
    {
      kind: "prose",
      body: [
        "A database is not created merely by executing `use retail`. It is created when an operation creates a collection or writes data.",
      ],
    },
    {
      kind: "mongodb-visual",
      id: "implicit-create",
      caption: "The first write creates the database and collection. Output is simplified.",
    },
    {
      kind: "prose",
      heading: "5. TRADE-OFFS: What to watch",
      body: [],
    },
    {
      kind: "table",
      caption: "Important considerations",
      headers: ["Feature", "Important consideration"],
      rows: [
        ["Flexible collections", "Use schema validation when consistent structure is required."],
        [
          "Document identifiers",
          "Duplicate _id values are rejected in ordinary unsharded collections.",
        ],
        ["Large documents", "Maximum BSON document size is 16 MiB."],
        [
          "Implicit creation",
          "Incorrect collection names can accidentally create new collections during writes.",
        ],
      ],
    },
    {
      kind: "callout",
      tone: "warn",
      title: "A typo creates a new collection",
      body: "`db.product.insertOne(...)` writes to a new `product` collection, not to `products`, and reports no error.",
    },
    {
      kind: "prose",
      body: [
        "The document size limit is important when designing embedded documents and arrays. Use `GridFS` when you need MongoDB-based storage for files that exceed this limit.",
      ],
    },
    {
      kind: "prose",
      heading: "6. PRACTICE: A healthcare database",
      body: [
        "Design a MongoDB database named `healthcare` with three collections: `patients`, `doctors` and `appointments`. Each has two sample documents, every document has an `_id`, and each collection has a namespace.",
        "Select the right design for each part.",
      ],
    },
    {
      kind: "mongodb-choice-practice",
      summary:
        "One database, three collections, a unique _id for every document and a namespace of the form database.collection.",
      tasks: [
        {
          title: "Patients",
          requirement: "Two documents for the patients collection, each with its own _id.",
          options: [
            {
              code: `// document 1
{ "_id": 1,
  "name": "Ana" }

// document 2
{ "_id": 1,
  "name": "Ben" }`,
              feedback:
                "Both documents use _id 1. The second insert is rejected because the _id is already taken.",
            },
            {
              code: `// document 1
{ "_id": 1,
  "name": "Ana" }

// document 2
{ "_id": 2,
  "name": "Ben",
  "allergy": "Latex" }`,
              correct: true,
              feedback:
                "Each patient is one document with a unique _id. The extra field on one of them is allowed.",
            },
            {
              code: `// one document
{ "_id": 1,
  "patient1": "Ana",
  "patient2": "Ben" }`,
              feedback:
                "Two patients are packed into one document. Each patient should be a separate document.",
            },
          ],
        },
        {
          title: "Doctors",
          requirement: "Two documents for the doctors collection. Assign every _id yourself.",
          options: [
            {
              code: `// document 1
{ "_id": 201,
  "name": "Dr. Rao" }

// document 2
{ "_id": 202,
  "name": "Dr. Kim" }`,
              correct: true,
              feedback: "Two separate documents, each with an _id that you chose.",
            },
            {
              code: `// document 1
{ "name": "Dr. Rao" }

// document 2
{ "name": "Dr. Kim" }`,
              feedback:
                "MongoDB would generate an ObjectId for each, but the task asks you to assign the _id.",
            },
            {
              code: `// one document
{ "_id": 201,
  "doctors": [
    "Dr. Rao",
    "Dr. Kim"
  ] }`,
              feedback:
                "The collection already groups the doctors. Store one document for each doctor.",
            },
          ],
        },
        {
          title: "Appointments",
          requirement:
            "Two appointments for the same patient, with two different doctors, in the appointments collection.",
          options: [
            {
              code: `// document 1
{ "_id": 1,
  "doctorId": 201 }

// document 2
{ "_id": 1,
  "doctorId": 202 }`,
              feedback:
                "The patient's ID is used as the appointment _id, so a second visit is a duplicate.",
            },
            {
              code: `// one document
{ "_id": 5001,
  "patientId": 1,
  "doctorIds": [201, 202] }`,
              feedback:
                "Two appointments are merged into one document. Each may have its own date and status.",
            },
            {
              code: `// document 1
{ "_id": 5001,
  "patientId": 1,
  "doctorId": 201 }

// document 2
{ "_id": 5002,
  "patientId": 1,
  "doctorId": 202 }`,
              correct: true,
              feedback:
                "Each appointment has its own _id and points to the patient and doctor by their _id.",
            },
          ],
        },
        {
          title: "Namespaces",
          requirement: "Which list gives the namespace of each collection?",
          options: [
            {
              label: "healthcare.patients, healthcare.doctors, healthcare.appointments",
              correct: true,
              feedback: "A namespace is the database name, a dot, then the collection name.",
            },
            {
              label: "patients.healthcare, doctors.healthcare, appointments.healthcare",
              feedback: "The order is reversed. The database name comes first.",
            },
            {
              label: "healthcare.patients.1, healthcare.doctors.201, healthcare.appointments.5001",
              feedback: "A namespace names a collection, not a single document.",
            },
          ],
        },
      ],
    },
    {
      kind: "takeaways",
      items: [
        "A database holds collections, and a collection holds documents made of fields.",
        "A namespace is written as `database.collection`, such as `retail.products`.",
        "Every document in a standard collection has an `_id`.",
        "`use` only selects a database. The first write creates it.",
        "A BSON document can be at most 16 MiB.",
      ],
    },
    {
      kind: "quiz",
      questions: [
        {
          id: "databases-collections-and-documents-row",
          question: "Which MongoDB term is closest to a PostgreSQL row?",
          options: ["Collection", "Document", "Field"],
          correctIndex: 1,
          explanation: "A document is one record, as a row is in a table.",
        },
        {
          id: "databases-collections-and-documents-namespace",
          question: "In the namespace `retail.products`, what is `products`?",
          options: ["The collection", "The database", "A field"],
          correctIndex: 0,
          explanation: "The database name comes first, then the collection name.",
        },
        {
          id: "databases-collections-and-documents-use",
          question: "You run `use clinic` and then `show dbs`, with no writes. What do you see?",
          options: [
            "clinic appears with no collections.",
            "An error, because clinic does not exist.",
            "clinic does not appear in the list.",
          ],
          correctIndex: 2,
          explanation: "`use` only selects the name. A write or a new collection creates it.",
        },
        {
          id: "databases-collections-and-documents-id",
          question: "What happens if you insert a document without an `_id` in `mongosh`?",
          options: [
            "The insert is rejected.",
            "An ObjectId is generated for it.",
            "The document is stored with no identifier.",
          ],
          correctIndex: 1,
          explanation: "An `ObjectId` is normally generated when you omit `_id`.",
        },
        {
          id: "databases-collections-and-documents-typo",
          question:
            "Your collection is `products`. What does `db.prodcuts.insertOne({_id: 102})` do?",
          options: [
            "Creates a new `prodcuts` collection and inserts into it.",
            "Fails, because the collection does not exist.",
            "Inserts into `products`.",
          ],
          correctIndex: 0,
          explanation: "A write to a missing collection creates it, so check names carefully.",
        },
      ],
    },
  ],
};
