import sqlVsNoSqlImg from "@/images/mongodb/nosql-concepts/SQL_vs_NoSQL.jpg";
import type { MongoLesson } from "../types";

export const sqlVsNoSQL: MongoLesson = {
  title: "SQL vs. NoSQL: When to use each",
  slug: "sql-vs-nosql-when-to-use-each",
  subtitle: "Compare relational and document models on the same order, then choose between them.",
  sections: [
    {
      kind: "prose",
      body: [
        "`Relational` databases store data in tables and manage relationships through keys and constraints. `NoSQL` databases use alternative data models, such as documents, key-value pairs, wide columns and graphs.",
      ],
    },
    {
      kind: "list",
      items: [
        "**Relational:** PostgreSQL, MySQL, SQL Server.",
        "**NoSQL:** MongoDB, Redis, Cassandra, Neo4j.",
      ],
    },
    {
      kind: "image",
      src: sqlVsNoSqlImg,
      alt: "Infographic comparing PostgreSQL customers and orders tables joined by a foreign key with one MongoDB order document that embeds the customer, and when to choose each",
      caption: "One order stored as related tables and as one document",
    },
    {
      kind: "prose",
      heading: "1. WHY: The choice has consequences",
      body: ["The choice of database directly affects:"],
    },
    {
      kind: "list",
      items: [
        "Data consistency and integrity.",
        "Query performance.",
        "Schema management.",
        "Application scalability.",
      ],
    },
    {
      kind: "prose",
      body: [
        "Understanding the differences helps engineers select the database that matches their application requirements.",
      ],
    },
    {
      kind: "prose",
      heading: "2. INTUITION: One order, two ways to store it",
      body: ["Imagine a customer places an order."],
    },
    {
      kind: "list",
      items: [
        "**Relational approach:** Store customer and order information in separate tables. Connect them through a `foreign key`.",
        "**Document approach:** Store relevant customer information directly inside the order document.",
      ],
    },
    {
      kind: "prose",
      body: ["The main distinction is how related data is organized and retrieved."],
    },
    {
      kind: "mongodb-visual",
      id: "order-records",
      caption: "Separate records with a key, or one record with a copy",
    },
    {
      kind: "prose",
      heading: "3. HOW: Normalization vs. denormalization",
      body: [
        "### Relational model",
        "Separate related entities and connect them with keys.",
        "### Document model",
        "Embed related information that the application accesses together.",
      ],
    },
    {
      kind: "list",
      items: [
        "**Normalization:** Separates data into related tables to reduce redundancy and update anomalies.",
        "**Denormalization:** Intentionally combines or duplicates data to optimize specific access patterns.",
      ],
    },
    {
      kind: "prose",
      body: [
        "MongoDB recommends designing documents around application access patterns. However, MongoDB also supports references and joins with `$lookup`.",
      ],
    },
    {
      kind: "prose",
      heading: "4. EXAMPLE: Retrieve an order with its customer",
      body: ["Retrieve an order with its customer information."],
    },
    {
      kind: "code",
      language: "sql",
      caption: "PostgreSQL: Join the order to its customer",
      code: `SELECT o.id, c.name, o.total
FROM orders o
JOIN customers c
    ON o.customer_id = c.id
WHERE o.id = 101;`,
    },
    {
      kind: "code",
      language: "javascript",
      caption: "MongoDB: Find the order (embedded customer model)",
      code: `db.orders.findOne({_id: 101})`,
    },
    {
      kind: "code",
      language: "json",
      caption: "Result: The order document",
      code: `{
    "_id": 101,
    "customer": {
        "id": 1,
        "name": "Ana"
    },
    "total": 80
}`,
    },
    {
      kind: "prose",
      body: [
        "The MongoDB query retrieves the embedded customer information without requiring a join.",
      ],
    },
    {
      kind: "mongodb-visual",
      id: "order-queries",
      caption: "The same order, read by each database",
    },
    {
      kind: "callout",
      tone: "warn",
      title: "An embedded copy does not update itself",
      body: "If the customer's name changes, the embedded snapshot does not automatically change. This is an important data modeling trade-off.",
    },
    {
      kind: "prose",
      heading: "5. TRADE-OFFS: Relational or document",
      body: [],
    },
    {
      kind: "table",
      caption: "Comparison",
      headers: ["Feature", "Relational (PostgreSQL)", "Document (MongoDB)"],
      rows: [
        ["Data structure", "Tables", "BSON documents"],
        ["Schema", "Predefined, supports JSONB", "Flexible, supports validation"],
        ["Relationships", "Joins and foreign keys", "Embedding, references, $lookup"],
        ["Scalability", "Vertical and horizontal", "Vertical and horizontal"],
        ["Transactions", "ACID supported", "ACID supported"],
        ["Referential integrity", "Foreign-key constraints", "Generally application-managed"],
        ["Query language", "SQL", "MQL"],
      ],
    },
    {
      kind: "table",
      caption: "When to choose each",
      headers: ["Prefer relational", "Prefer MongoDB"],
      rows: [
        ["Complex relational queries", "Variable document structures"],
        ["Foreign-key constraints", "Nested, hierarchical data"],
        ["Highly interconnected entities", "Data frequently accessed together"],
        ["Structured financial ledgers", "Product catalogs and profiles"],
      ],
    },
    {
      kind: "prose",
      heading: "6. PRACTICE: Choose the database",
      body: ["Choose `PostgreSQL` or `MongoDB` for each application and identify your reason."],
    },
    {
      kind: "mongodb-choice-practice",
      summary:
        "Relationships and constraints point to PostgreSQL. Varied, nested data read together points to MongoDB.",
      tasks: [
        {
          title: "Banking ledger",
          requirement: "A banking ledger requiring strong consistency and relationships.",
          options: [
            {
              label: "PostgreSQL",
              correct: true,
              feedback:
                "A structured ledger with relationships benefits from foreign-key constraints.",
            },
            {
              label: "MongoDB",
              feedback:
                "MongoDB supports ACID transactions, but it has no foreign-key constraints, so the application manages the relationships.",
            },
          ],
        },
        {
          title: "Retail catalog",
          requirement: "A retail catalog with frequently changing product attributes.",
          options: [
            {
              label: "PostgreSQL",
              feedback:
                "Changing attributes fit a flexible schema better than a predefined set of columns.",
            },
            {
              label: "MongoDB",
              correct: true,
              feedback:
                "Each product document can hold the attributes that apply to it, and validation can protect the required ones.",
            },
          ],
        },
        {
          title: "Content management",
          requirement: "A content management application with different article structures.",
          options: [
            {
              label: "PostgreSQL",
              feedback: "PostgreSQL can hold JSONB, but here the whole record varies in structure.",
            },
            {
              label: "MongoDB",
              correct: true,
              feedback: "Articles with different and nested structures fit documents.",
            },
          ],
        },
        {
          title: "Employee payroll",
          requirement: "An employee payroll system with complex relational reporting.",
          options: [
            {
              label: "PostgreSQL",
              correct: true,
              feedback:
                "Complex reporting across related tables is what joins and constraints are built for.",
            },
            {
              label: "MongoDB",
              feedback:
                "MongoDB can join with $lookup, but complex relational reporting is the relational strength.",
            },
          ],
        },
      ],
    },
    {
      kind: "takeaways",
      items: [
        "Relational databases connect tables with keys. Document databases can embed related data in one record.",
        "`Normalization` reduces redundancy. `Denormalization` copies data to serve an access pattern.",
        "Choose from the requirements. Both PostgreSQL and MongoDB support ACID transactions and can scale.",
      ],
    },
    {
      kind: "quiz",
      questions: [
        {
          id: "sql-vs-nosql-when-to-use-each-result",
          question:
            "What does `db.orders.findOne({_id: 101})` return in the embedded customer model?",
          options: [
            "One order document that contains the customer object.",
            "Only the customer id, which needs a second query.",
            "One row for the order and one row for the customer.",
          ],
          correctIndex: 0,
          explanation:
            "The customer information is embedded, so one document holds the order and the customer.",
        },
        {
          id: "sql-vs-nosql-when-to-use-each-normalization",
          question: "What is the main purpose of normalization?",
          options: [
            "To copy data so each read needs one record.",
            "To reduce redundancy and update anomalies.",
            "To remove the need for keys.",
          ],
          correctIndex: 1,
          explanation: "Normalization separates data into related tables.",
        },
        {
          id: "sql-vs-nosql-when-to-use-each-query",
          question: "Which SQL clause connects each order to its customer?",
          options: [
            "JOIN customers c ON o.id = c.id",
            "WHERE o.customer_id = 101",
            "JOIN customers c ON o.customer_id = c.id",
          ],
          correctIndex: 2,
          explanation: "The order's customer_id refers to the customer's id.",
        },
        {
          id: "sql-vs-nosql-when-to-use-each-snapshot",
          question:
            "An order embeds the customer name `Ana`. The customer later changes their name. What happens to the order?",
          options: [
            "It still shows `Ana` until the application updates it.",
            "MongoDB updates it automatically.",
            "The order is deleted.",
          ],
          correctIndex: 0,
          explanation: "An embedded snapshot does not change by itself.",
        },
        {
          id: "sql-vs-nosql-when-to-use-each-choice",
          question:
            "An application needs variable, nested product data that it reads together. Which should you prefer?",
          options: ["A relational database", "MongoDB", "Neither can store it"],
          correctIndex: 1,
          explanation:
            "Variable, nested data that is read together fits documents. PostgreSQL can also hold JSONB.",
        },
      ],
    },
  ],
};
