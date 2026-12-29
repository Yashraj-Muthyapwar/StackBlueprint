import type { JourneyTheme } from "@/components/journey/types";

/** Regions match the curriculum sections in order; modules are keyed by slug. */
export const MONGODB_JOURNEY: JourneyTheme = {
  id: "mongodb",
  regions: [
    { place: "Seedling Shore", biome: "meadow" },
    { place: "Document Woods", biome: "forest" },
    { place: "Index Canyon", biome: "canyon" },
    { place: "Replica Peaks", biome: "summit" },
  ],
  destination: {
    name: "Evergreen Citadel",
    blurb: "Clear every level to finish the climb and raise your banner here.",
  },
  modules: {
    "nosql-concepts": {
      landmark: "book",
      objectives: [
        "Compare the four NoSQL models and decide when SQL is the better fit",
        "Explain how databases, collections and documents relate",
        "Describe how BSON differs from JSON",
      ],
    },
    "getting-started-atlas": {
      landmark: "camp",
      objectives: [
        "Create an Atlas cluster and configure access to it",
        "Explore data with Compass, Data Explorer and mongosh",
        "Connect to MongoDB from Python with PyMongo",
      ],
    },
    "create-update-and-delete-operations": {
      landmark: "workshop",
      objectives: [
        "Insert, update, replace and delete documents",
        "Change fields and arrays with update operators",
        "Use upserts, atomic find-and-modify and bulk writes",
      ],
    },
    "querying-documents": {
      landmark: "lookout",
      objectives: [
        "Filter with comparison, logical and membership operators",
        "Query nested documents and arrays precisely",
        "Shape results with projection, sorting and pagination",
      ],
    },
    "data-modeling-and-schema-design": {
      landmark: "blocks",
      objectives: [
        "Design a schema around how the application reads and writes",
        "Choose between embedding and referencing",
        "Apply schema patterns, validation and migrations",
      ],
    },
    "aggregation-framework": {
      landmark: "windmill",
      objectives: [
        "Build pipelines that filter, reshape and group documents",
        "Join collections and unwind arrays",
        "Optimize a pipeline and store its results",
      ],
    },
    "indexes-and-query-optimization": {
      landmark: "signpost",
      objectives: [
        "Explain how B-tree indexes avoid collection scans",
        "Design compound indexes with the ESR guideline",
        "Read explain() output and fix slow queries",
      ],
    },
    "mongodb-search": {
      landmark: "observatory",
      objectives: [
        "Explain how an inverted index powers full-text search",
        "Create search indexes and run $search",
        "Tune relevance, fuzzy matching and autocomplete",
      ],
    },
    "mongodb-with-python-pymongo": {
      landmark: "serpents",
      objectives: [
        "Manage MongoClient, connection pools and timeouts",
        "Run CRUD, bulk and aggregation work from Python",
        "Build a REST API with FastAPI and PyMongo",
      ],
    },
    "transactions-and-data-consistency": {
      landmark: "scales",
      objectives: [
        "Decide when single-document atomicity is enough",
        "Run multi-document transactions with sessions",
        "Choose read concern, write concern and read preference",
      ],
    },
    "replication-and-high-availability": {
      landmark: "triplets",
      objectives: [
        "Describe how a replica set copies data through the oplog",
        "Explain elections and automatic failover",
        "Reason about replication lag and failure scenarios",
      ],
    },
    "sharding-and-distributed-architecture": {
      landmark: "shards",
      objectives: [
        "Describe the parts of a sharded cluster",
        "Choose a shard key that avoids hotspots",
        "Predict how queries are routed and data is balanced",
      ],
    },
    "mongodb-in-production-and-data-engineering": {
      landmark: "airship",
      objectives: [
        "Secure, back up and monitor a production deployment",
        "Explain how WiredTiger stores, caches and journals data",
        "Stream changes to Kafka, Spark and Databricks",
      ],
    },
  },
};
