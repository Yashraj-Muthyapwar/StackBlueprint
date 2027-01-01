import type { QuizQuestion } from "../../types";
import type { MongoLesson } from "../types";

/**
 * Questions for module 1, covering lessons 1.1 to 1.8. Each id starts with the
 * slug of the lesson that teaches the answer, so a learner who misses a question can
 * be sent back to the right lesson.
 */
const questions: QuizQuestion[] = [
  {
    id: "introduction-to-nosql--final-3",
    question: "Every product must have a price of the correct type. What enforces this in MongoDB?",
    options: [
      "Schema validation",
      "BSON conversion",
      "Embedding",
      "Nothing, because the schema is flexible",
    ],
    correctIndex: 0,
    explanation:
      "Schema validation enforces structure. BSON conversion changes the format of the data but does not require a field to exist.",
  },
  {
    id: "types-of-nosql-databases--final-1",
    question:
      "A fraud team must follow chains of transfers between accounts, often several steps long. Which model fits best?",
    options: ["Key-value", "Document", "Wide-column", "Graph"],
    correctIndex: 3,
    explanation:
      "A graph database stores relationships as first-class components and traverses them. The other models would need repeated lookups to follow each step.",
  },
  {
    id: "types-of-nosql-databases--final-2",
    question:
      "In Cassandra, readings for one device must be returned in time order. Which key controls that order inside the partition?",
    options: ["The partition key", "The foreign key", "The clustering key", "The session key"],
    correctIndex: 2,
    explanation:
      "The clustering key controls row order inside a partition. The partition key controls which nodes hold the data.",
  },
  {
    id: "sql-vs-nosql-when-to-use-each--final-1",
    question:
      "Orders embed the customer's city. The customer moves to a new city. What must happen before old orders show the new city?",
    options: [
      "Nothing. MongoDB updates each embedded copy.",
      "The collection must be indexed again.",
      "The application must update the embedded copies.",
      "The orders must be moved to a new collection.",
    ],
    correctIndex: 2,
    explanation:
      "An embedded copy is a snapshot. It changes only when the application updates it, which is the cost of denormalization.",
  },
  {
    id: "sql-vs-nosql-when-to-use-each--final-2",
    question: "Which application is the strongest case for a relational database?",
    options: [
      "A product catalog in which every category has different attributes",
      "A payroll system with foreign-key constraints and complex relational reports",
      "A content site whose articles have different nested structures",
      "A profile store in which each profile is read as one unit",
    ],
    correctIndex: 1,
    explanation:
      "Constraints between tables and complex relational queries are relational strengths. The other three need variable or nested data that is read together.",
  },
  {
    id: "introduction-to-mongodb--final-1",
    question: "Which pair matches each tool to its job?",
    options: [
      "`mongod` is the database server and `mongosh` is the command-line interface.",
      "`mongosh` is the database server and `mongod` is the command-line interface.",
      "`Compass` is the storage engine and `WiredTiger` is the graphical interface.",
      "`PyMongo` is the database server and `mongod` is the Python driver.",
    ],
    correctIndex: 0,
    explanation:
      "`mongod` runs the database. `mongosh` and `Compass` are interfaces, `PyMongo` is a driver and `WiredTiger` is the default storage engine.",
  },
  {
    id: "introduction-to-mongodb--final-4",
    question: "An order can hold any number of products. Which field design is correct?",
    options: [
      "`product1: 'Laptop', product2: 'Mouse'`",
      "`items: 'Laptop, Mouse'`",
      "`items: [{name: 'Laptop', price: 899}, {name: 'Mouse', price: 25}]`",
      "`items: {name: 'Laptop', name: 'Mouse'}`",
    ],
    correctIndex: 2,
    explanation:
      "An array of documents can grow, and each product keeps its own fields. Numbered fields and joined text cannot do both.",
  },
  {
    id: "databases-collections-and-documents--final-1",
    question:
      "A new script runs `use shop` and then `db.prodcuts.insertOne({name: 'Pen'})`. The team meant `products`. What happens?",
    options: [
      "The insert fails because `prodcuts` does not exist.",
      "MongoDB corrects the name to `products`.",
      "MongoDB creates `shop` if needed, creates `prodcuts` and stores the document there.",
      "The document waits until someone creates the collection.",
    ],
    correctIndex: 2,
    explanation:
      "A write to a missing collection creates it, so a typo makes a second collection without an error.",
  },
  {
    id: "databases-collections-and-documents--final-2",
    question:
      "You insert two documents with `_id: 1` into the same unsharded collection. What happens to the second insert?",
    options: [
      "It is rejected with a duplicate key error.",
      "It replaces the first document.",
      "It is stored with a new `ObjectId`.",
      "Both documents are stored under `_id: 1`.",
    ],
    correctIndex: 0,
    explanation: "`_id` identifies a document, so a duplicate value is rejected.",
  },
  {
    id: "documents-collections-and-bson--final-1",
    question:
      'Three documents store `price` as `20`, `"199.99"` and `null`. Which documents does `find({ price: { $gt: 10 } })` return?',
    options: [
      "All three documents",
      "Only the document with `20`",
      'The documents with `20` and `"199.99"`',
      "None of them",
    ],
    correctIndex: 1,
    explanation:
      "A numeric comparison matches values in the numeric type bracket. The string and the null are skipped without an error.",
  },
  {
    id: "documents-collections-and-bson--final-2",
    question:
      "A ledger must add money values without binary floating point rounding. Which type do you use?",
    options: ["Double", "String", "Decimal128", "Int64 holding 49.99"],
    correctIndex: 2,
    explanation:
      "`Decimal128` holds decimal values exactly. Double is binary floating point and Int64 cannot hold a fraction.",
  },
  {
    id: "flexible-schemas-nested-documents-and-arrays--final-1",
    question:
      "A customer has a `Home` address in BluePort and a `Work` address in DataPort. Which filter returns the customer only if one address is both `Home` and in DataPort?",
    options: [
      '`{ "addresses.type": "Home", "addresses.city": "DataPort" }`',
      '`{ addresses: { type: "Home" }, city: "DataPort" }`',
      '`{ "addresses.0": "Home" }`',
      '`{ addresses: { $elemMatch: { type: "Home", city: "DataPort" } } }`',
    ],
    correctIndex: 3,
    explanation:
      "`$elemMatch` requires one array element to meet every condition. Separate dotted conditions can match different elements.",
  },
  {
    id: "flexible-schemas-nested-documents-and-arrays--final-2",
    question:
      "A device document gains a new array entry every second, with no end. What is the main risk and the fix?",
    options: [
      "The document can pass the `16 MiB` limit, so store readings in their own collection.",
      "The collection needs one schema, so remove the array.",
      "Arrays cannot be queried, so join the values into a string.",
      "There is no risk, because the schema is flexible.",
    ],
    correctIndex: 0,
    explanation: "An unbounded array keeps growing toward the document size limit.",
  },
  {
    id: "mongodb-architecture-overview--final-1",
    question:
      "The primary of a three-member replica set fails and the other two can reach each other. What happens?",
    options: [
      "The data moves to another shard.",
      "The two members can elect a new primary, and writes wait until the election ends.",
      "Both members accept writes at the same time.",
      "The set stays read-only until the old primary returns.",
    ],
    correctIndex: 1,
    explanation: "Two of three members are a voting majority. Writes need a primary.",
  },
  {
    id: "mongodb-architecture-overview--final-2",
    question: "Write traffic is more than one primary can handle. Which change addresses this?",
    options: [
      "Add more secondaries.",
      "Set the read preference to `secondary`.",
      "Raise the write concern to `majority`.",
      "Shard the collection with a suitable shard key.",
    ],
    correctIndex: 3,
    explanation:
      "Sharding spreads writes across several shard primaries. Secondaries add copies, not write capacity.",
  },
];

export const module1FinalQuiz: MongoLesson = {
  title: "Final Quiz",
  slug: "mongodb-module-1-final-quiz",
  kind: "quiz",
  subtitle:
    "15 questions on the eight lessons of this module. Answer at least 12 correctly to pass.",
  sections: [{ kind: "quiz", questions, isFinalQuiz: true }],
};
