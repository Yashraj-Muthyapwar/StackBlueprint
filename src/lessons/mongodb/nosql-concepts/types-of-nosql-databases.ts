import typesImg from "@/images/mongodb/nosql-concepts/Four_Types_of_NoSQL_Databases.jpg";
import type { MongoLesson } from "../types";

export const typesOfNoSQLDatabases: MongoLesson = {
  title: "Four types of NoSQL databases",
  slug: "types-of-nosql-databases",
  subtitle: "Key-value, document, wide-column and graph databases, and the workload each one fits.",
  sections: [
    {
      kind: "prose",
      body: [
        "NoSQL databases are classified into four major categories based on their data model and access patterns.",
      ],
    },
    {
      kind: "list",
      items: [
        "`Key-Value` databases",
        "`Document` databases",
        "`Wide-Column` databases",
        "`Graph` databases",
      ],
    },
    {
      kind: "image",
      src: typesImg,
      alt: "Infographic comparing Redis key-value pairs, a MongoDB users collection, an Apache Cassandra table split by device, and a Neo4j graph of two users and a product, each with a use case and a limitation",
      caption: "Four NoSQL models and the access pattern each one serves",
    },
    {
      kind: "prose",
      heading: "1. WHY: Different access patterns",
      body: [
        "Different applications have different data access patterns. These database models exist to optimize specific workloads, such as fast lookups, flexible data storage, large-scale ingestion and relationship traversal.",
      ],
    },
    {
      kind: "prose",
      heading: "2. INTUITION: One analogy for each model",
      body: [],
    },
    {
      kind: "table",
      caption: "Database and analogy",
      headers: ["Database", "Analogy"],
      rows: [
        ["Key-Value", "A locker with a unique key"],
        ["Document", "A folder containing different records"],
        ["Wide-Column", "A spreadsheet with groups of related rows"],
        ["Graph", "A network of connected people"],
      ],
    },
    {
      kind: "mongodb-visual",
      id: "four-analogies",
      caption: "Each model, pictured",
    },
    {
      kind: "prose",
      heading: "3. HOW: How each model works",
      body: [
        "### A. Key-Value Database: Redis",
        "Stores data as key-value pairs. Each key uniquely identifies its associated value.",
      ],
    },
    {
      kind: "table",
      caption: "Key-value pairs",
      headers: ["Key", "Value"],
      rows: [
        ["user:12:name", "Carol"],
        ["user:12:city", "New York"],
        ["session:101", "active"],
      ],
    },
    {
      kind: "prose",
      body: ["The primary operations are:"],
    },
    {
      kind: "list",
      items: [
        "**PUT:** Create or update a key-value pair.",
        "**GET:** Retrieve a value by its key.",
        "**DELETE:** Remove a key-value pair.",
      ],
    },
    {
      kind: "prose",
      body: [
        "In Redis, the matching commands are `SET`, `GET` and `DEL`.",
        "Redis primarily stores data in memory, supports optional persistence and provides data structures such as strings, lists, hashes and sets.",
      ],
    },
    {
      kind: "prose",
      body: ["### B. Document Database: MongoDB", "Stores data as documents within collections."],
    },
    {
      kind: "table",
      caption: "Parts of a document database",
      headers: ["Component", "Description"],
      rows: [
        ["Document", "Individual data record"],
        ["Collection", "Group of documents"],
        ["Field", "Named value within a document"],
        ["Embedded document", "Document inside another document"],
      ],
    },
    {
      kind: "prose",
      body: [
        "MongoDB supports a `polymorphic` data model, which permits documents with different structures within the same collection.",
        "Unlike basic key-value databases, MongoDB supports queries on individual document fields.",
      ],
    },
    {
      kind: "prose",
      body: [
        "### C. Wide-Column Database: Apache Cassandra",
        "Organizes data into distributed tables based on application query patterns.",
      ],
    },
    {
      kind: "list",
      items: [
        "**Partition key:** Controls data distribution across nodes.",
        "**Clustering key:** Controls row ordering within a partition.",
        "**CQL:** Cassandra Query Language.",
      ],
    },
    {
      kind: "prose",
      body: [
        "`Cassandra` follows a query-first design because it does not support traditional SQL joins.",
      ],
    },
    {
      kind: "prose",
      body: [
        "### D. Graph Database: Neo4j",
        "Stores entities and relationships as first-class components.",
      ],
    },
    {
      kind: "list",
      items: [
        "**Node:** Represents an entity.",
        "**Edge:** Represents a relationship.",
        "**Property:** Describes a node or edge.",
        "**Path:** Connects nodes through relationships.",
      ],
    },
    {
      kind: "prose",
      body: ["`Neo4j` uses the `Cypher` query language to traverse relationships."],
    },
    {
      kind: "prose",
      heading: "4. EXAMPLE: One shop, four databases",
      body: ["Consider an e-commerce application that uses all four database models."],
    },
    {
      kind: "code",
      language: "bash",
      caption: "Redis: Retrieve a user session",
      code: `GET session:101`,
    },
    {
      kind: "code",
      language: "javascript",
      caption: "MongoDB: Retrieve products by category",
      code: `db.products.find({category: "electronics"})`,
    },
    {
      kind: "code",
      language: "sql",
      caption: "Cassandra: Retrieve sensor readings by device",
      code: `SELECT *
FROM sensor_readings
WHERE device_id = 'D001';`,
    },
    {
      kind: "code",
      language: "cypher",
      caption: "Neo4j: Retrieve products purchased by Carol",
      code: `MATCH (:User {name: 'Carol'})
      -[:PURCHASED]->(p:Product)
RETURN p;`,
    },
    {
      kind: "mongodb-visual",
      id: "four-queries",
      caption: "The four queries and the data each one returns. The sample data is illustrative.",
    },
    {
      kind: "prose",
      heading: "5. TRADE-OFFS: Strengths and limits",
      body: [],
    },
    {
      kind: "table",
      caption: "Comparison",
      headers: ["Database", "Advantage", "Limitation", "Use cases"],
      rows: [
        ["Redis", "Efficient key lookups", "Complex field queries", "Caching, sessions"],
        [
          "MongoDB",
          "Flexible schema and rich queries",
          "Data redundancy management",
          "Catalogs, profiles",
        ],
        [
          "Cassandra",
          "High write throughput and scalability",
          "Query-driven schema design",
          "IoT, event logs",
        ],
        ["Neo4j", "Relationship traversal", "Specialized data modeling", "Fraud, recommendations"],
      ],
    },
    {
      kind: "prose",
      heading: "6. PRACTICE: Match the database to the job",
      body: [
        "Select a suitable NoSQL database for each requirement. Consider why each database model is suitable for its respective workload.",
      ],
    },
    {
      kind: "mongodb-choice-practice",
      summary:
        "Start from the access pattern: a key lookup, flexible records, heavy ingestion or relationships.",
      tasks: [
        {
          title: "Authentication sessions",
          requirement: "Store temporary authentication sessions.",
          options: [
            {
              label: "Redis (key-value)",
              correct: true,
              feedback:
                "A session is read by its ID, which is a direct key lookup. Sessions are a typical Redis use case.",
            },
            {
              label: "MongoDB (document)",
              feedback:
                "MongoDB can store sessions, but this need is a fast lookup by one key. Rich field queries are not required.",
            },
            {
              label: "Cassandra (wide-column)",
              feedback:
                "Cassandra is designed for high write throughput across many nodes, not for small temporary session lookups.",
            },
            {
              label: "Neo4j (graph)",
              feedback: "A session has no relationships to traverse.",
            },
          ],
        },
        {
          title: "Customer profiles",
          requirement: "Store customer profiles with different attributes.",
          options: [
            {
              label: "Redis (key-value)",
              feedback:
                "Redis is efficient for key lookups, but complex queries on profile fields are its limitation.",
            },
            {
              label: "MongoDB (document)",
              correct: true,
              feedback: "Documents can hold different fields, and MongoDB can query those fields.",
            },
            {
              label: "Cassandra (wide-column)",
              feedback:
                "Cassandra needs its tables designed around known queries. Varied profile attributes fit documents better.",
            },
            {
              label: "Neo4j (graph)",
              feedback: "A graph focuses on relationships, not on the attributes of one profile.",
            },
          ],
        },
        {
          title: "Sensor readings",
          requirement: "Ingest millions of sensor readings.",
          options: [
            {
              label: "Redis (key-value)",
              feedback:
                "Redis keeps data primarily in memory and is used here for caching and sessions.",
            },
            {
              label: "MongoDB (document)",
              feedback:
                "MongoDB can store readings, but the main need is very high write throughput for a known query pattern.",
            },
            {
              label: "Cassandra (wide-column)",
              correct: true,
              feedback:
                "Cassandra offers high write throughput and scalability. IoT data is a typical use case.",
            },
            {
              label: "Neo4j (graph)",
              feedback: "Sensor readings are not a relationship problem.",
            },
          ],
        },
        {
          title: "Suspicious bank accounts",
          requirement: "Identify relationships between suspicious bank accounts.",
          options: [
            {
              label: "Redis (key-value)",
              feedback:
                "A key lookup returns one value. It does not follow connections between accounts.",
            },
            {
              label: "MongoDB (document)",
              feedback:
                "You can store account references in documents, but following many hops is what a graph is built for.",
            },
            {
              label: "Cassandra (wide-column)",
              feedback: "Cassandra does not support joins and needs the query designed in advance.",
            },
            {
              label: "Neo4j (graph)",
              correct: true,
              feedback:
                "Neo4j stores relationships directly and traverses them, which suits fraud detection.",
            },
          ],
        },
      ],
    },
    {
      kind: "takeaways",
      items: [
        "The four major NoSQL models are key-value, document, wide-column and graph.",
        "Choose a model from the access pattern of the application.",
        "One application can use more than one database, each for the workload it fits.",
      ],
    },
    {
      kind: "quiz",
      questions: [
        {
          id: "types-of-nosql-databases-key-value",
          question: "Which operation fits a key-value database best?",
          options: [
            "Retrieve the value stored under `session:101`.",
            "Find every user connected to Carol within three steps.",
            "Filter products on several fields.",
          ],
          correctIndex: 0,
          explanation: "A key-value database is built to retrieve a value by its key.",
        },
        {
          id: "types-of-nosql-databases-document",
          question: "What can MongoDB do that a basic key-value database does not?",
          options: ["Store data.", "Query individual fields inside documents.", "Delete records."],
          correctIndex: 1,
          explanation:
            "Unlike basic key-value databases, MongoDB supports queries on individual document fields.",
        },
        {
          id: "types-of-nosql-databases-keys",
          question: "In Cassandra, what does the partition key control?",
          options: [
            "The order of rows inside a partition.",
            "The relationships between tables.",
            "How data is distributed across nodes.",
          ],
          correctIndex: 2,
          explanation:
            "The partition key controls distribution. The clustering key controls row order within a partition.",
        },
        {
          id: "types-of-nosql-databases-cypher",
          question:
            "What does this query return? `MATCH (:User {name: 'Carol'})-[:PURCHASED]->(p:Product) RETURN p;`",
          options: [
            "The products that Carol purchased.",
            "The users who purchased the same products as Carol.",
            "All products in the database.",
          ],
          correctIndex: 0,
          explanation:
            "The pattern starts at Carol and follows PURCHASED relationships to Product nodes.",
        },
        {
          id: "types-of-nosql-databases-choice",
          question:
            "A team must load millions of device readings and always reads them by device. Which model fits?",
          options: ["Graph", "Wide-column", "Key-value"],
          correctIndex: 1,
          explanation:
            "Wide-column databases suit large-scale ingestion with a known query pattern, such as readings by device.",
        },
      ],
    },
  ],
};
