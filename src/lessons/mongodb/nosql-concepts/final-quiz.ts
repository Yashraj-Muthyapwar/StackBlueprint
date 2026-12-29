import type { QuizQuestion } from "../../types";
import type { MongoLesson } from "../types";

/**
 * Questions for module 1, limited to the published lessons. Each id starts with the
 * slug of the lesson that teaches the answer, so a learner who misses a question can
 * be sent back to the right lesson.
 */
const questions: QuizQuestion[] = [
  {
    id: "introduction-to-nosql--final-1",
    question: "Which statement about NoSQL is correct?",
    options: [
      "It means a database that cannot process structured data.",
      "It means Not Only SQL and covers several non-relational data models.",
      "It is another name for the document model.",
      "It is a query language that replaces SQL.",
    ],
    correctIndex: 1,
    explanation:
      "NoSQL stands for Not Only SQL. The document model is one of its models, together with key-value, wide-column and graph.",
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
    id: "introduction-to-nosql--final-2",
    question:
      "A Python application saves an object to MongoDB. In which order do these parts handle it?",
    options: [
      "Storage engine, driver, MongoDB server",
      "Driver, MongoDB server, storage engine",
      "MongoDB server, driver, storage engine",
      "Driver, storage engine, MongoDB server",
    ],
    correctIndex: 1,
    explanation:
      "The driver converts the object into BSON, the server processes the request, and the storage engine stores the data.",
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
    id: "introduction-to-mongodb--final-2",
    question:
      "`users` contains one document: `{name: 'Ana', address: {city: 'Austin'}}`. What does `db.users.findOne({name: 'Ana'})` return?",
    options: [
      "Only the name, because address is a nested document",
      "Two documents, one for the user and one for the address",
      "The address without the name",
      "One document that includes the address",
    ],
    correctIndex: 3,
    explanation:
      "The nested document is stored inside the user document, so one read returns both.",
  },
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
    id: "types-of-nosql-databases--final-3",
    question:
      "An application reads a session by its ID thousands of times per second and never searches inside it. Which database is the best fit?",
    options: ["Neo4j", "Cassandra", "Redis", "PostgreSQL"],
    correctIndex: 2,
    explanation:
      "This is a direct lookup by one key. Redis keeps data primarily in memory and is typically used for sessions and caching.",
  },
  {
    id: "sql-vs-nosql-when-to-use-each--final-3",
    question: "Which statement about ACID transactions is correct?",
    options: [
      "Only PostgreSQL supports them.",
      "Only MongoDB supports them.",
      "PostgreSQL and MongoDB both support them.",
      "A database must be normalized to support them.",
    ],
    correctIndex: 2,
    explanation:
      "Both databases support ACID transactions, so transaction support alone does not decide between them.",
  },
  {
    id: "introduction-to-mongodb--final-3",
    question:
      "One server can no longer hold all the data, so it must be spread across several. Which capability does this?",
    options: ["Replication", "Sharding", "Aggregation", "Indexing"],
    correctIndex: 1,
    explanation:
      "Sharding distributes different parts of the data across shards. Replication keeps copies of the same data for high availability.",
  },
  {
    id: "types-of-nosql-databases--final-4",
    question: "Which query needs more than a basic key-value database can offer?",
    options: [
      "Read the value stored under `user:12:city`",
      "Replace the value stored under `session:101`",
      "Delete the key `session:101`",
      "Find every product in the electronics category with a price below 500",
    ],
    correctIndex: 3,
    explanation:
      "Filtering on fields inside the value needs a richer query model, such as MongoDB documents. The other three work with one known key.",
  },
  {
    id: "sql-vs-nosql-when-to-use-each--final-4",
    question: "What is the main reason to denormalize data in a document model?",
    options: [
      "To serve a known read with fewer lookups",
      "To remove every duplicate value",
      "To let the database enforce foreign keys",
      "To avoid choosing a schema",
    ],
    correctIndex: 0,
    explanation:
      "Denormalization combines or copies data to serve an access pattern. Removing duplicate data is the goal of normalization.",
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
];

export const module1FinalQuiz: MongoLesson = {
  title: "Final Quiz",
  slug: "mongodb-module-1-final-quiz",
  kind: "quiz",
  subtitle:
    "15 questions on the published lessons of this module. Answer at least 12 correctly to pass.",
  sections: [{ kind: "quiz", questions, isFinalQuiz: true }],
};
