type MongoLesson = {
  title: string;
  slug: string;
  kind?: "quiz" | "cheatsheet";
  sections: [];
};

type MongoModule = {
  number: number;
  title: string;
  slug: string;
  blurb: string;
  lessons: MongoLesson[];
};

const curriculum: { title: string; blurb: string; modules: MongoModule[] }[] = [
  {
    title: "MongoDB Foundations",
    blurb: "Explore the document model and set up the tools you’ll use to work with MongoDB.",
    modules: [
      {
        number: 1,
        title: "NoSQL and the Document Model",
        slug: "nosql-concepts",
        blurb: "NoSQL models, BSON, flexible schemas, and MongoDB architecture.",
        lessons: [
          {
            title: "Introduction to NoSQL databases",
            slug: "introduction-to-nosql",
            sections: [],
          },
          {
            title: "Four types of NoSQL databases",
            slug: "types-of-nosql-databases",
            sections: [],
          },
          {
            title: "SQL vs. NoSQL: When to use each",
            slug: "sql-vs-nosql-when-to-use-each",
            sections: [],
          },
          {
            title: "Introduction to MongoDB",
            slug: "introduction-to-mongodb",
            sections: [],
          },
          {
            title: "Databases, collections and documents",
            slug: "databases-collections-and-documents",
            sections: [],
          },
          {
            title: "JSON vs. BSON and BSON data types",
            slug: "documents-collections-and-bson",
            sections: [],
          },
          {
            title: "Flexible schemas, nested documents and arrays",
            slug: "flexible-schemas-nested-documents-and-arrays",
            sections: [],
          },
          {
            title: "MongoDB architecture overview",
            slug: "mongodb-architecture-overview",
            sections: [],
          },
          {
            title: "Final Quiz",
            slug: "module-1-final-quiz",
            kind: "quiz",
            sections: [],
          },
          {
            title: "Cheatsheet",
            slug: "module-1-cheatsheet",
            kind: "cheatsheet",
            sections: [],
          },
        ],
      },
      {
        number: 2,
        title: "Environment Setup and Developer Tools",
        slug: "getting-started-atlas",
        blurb: "Atlas, Compass, mongosh, sample data, and the first PyMongo connection.",
        lessons: [
          {
            title: "MongoDB Atlas vs. self-managed MongoDB",
            slug: "mongodb-atlas-vs-self-managed-mongodb",
            sections: [],
          },
          {
            title: "Create an Atlas cluster and configure access",
            slug: "create-an-atlas-cluster-and-configure-access",
            sections: [],
          },
          {
            title: "MongoDB Compass and Atlas Data Explorer",
            slug: "atlas-and-data-explorer",
            sections: [],
          },
          {
            title: "MongoDB Shell (mongosh)",
            slug: "mongodb-shell-mongosh",
            sections: [],
          },
          {
            title: "Databases, collections and basic commands",
            slug: "databases-collections-and-basic-commands",
            sections: [],
          },
          {
            title: "Load and explore sample datasets",
            slug: "load-and-explore-sample-datasets",
            sections: [],
          },
          {
            title: "Introduction to PyMongo and connection strings",
            slug: "introduction-to-pymongo-and-connection-strings",
            sections: [],
          },
          {
            title: "Final Quiz",
            slug: "module-2-final-quiz",
            kind: "quiz",
            sections: [],
          },
          {
            title: "Cheatsheet",
            slug: "module-2-cheatsheet",
            kind: "cheatsheet",
            sections: [],
          },
        ],
      },
    ],
  },
  {
    title: "Core MongoDB",
    blurb: "Write and query documents, design schemas, and build aggregation pipelines.",
    modules: [
      {
        number: 3,
        title: "Create, Update and Delete Operations",
        slug: "create-update-and-delete-operations",
        blurb: "Document writes, update operators, atomic changes, and bulk operations.",
        lessons: [
          {
            title: "Insert documents: insertOne(), insertMany()",
            slug: "insert-documents-insertone-insertmany",
            sections: [],
          },
          {
            title: "Document identity, _id and ObjectId",
            slug: "document-identity-id-and-objectid",
            sections: [],
          },
          {
            title: "Update documents: updateOne(), updateMany()",
            slug: "update-documents-updateone-updatemany",
            sections: [],
          },
          {
            title: "Update operators: $set, $unset, $inc",
            slug: "update-operators-set-unset-inc",
            sections: [],
          },
          {
            title: "Replace vs. update operations",
            slug: "replace-vs-update-operations",
            sections: [],
          },
          {
            title: "Upserts",
            slug: "upserts",
            sections: [],
          },
          {
            title: "Array update operators: $push, $pull, $addToSet",
            slug: "array-update-operators-push-pull-addtoset",
            sections: [],
          },
          {
            title: "Atomic find-and-modify operations",
            slug: "atomic-find-and-modify-operations",
            sections: [],
          },
          {
            title: "Delete operations",
            slug: "delete-operations",
            sections: [],
          },
          {
            title: "Bulk write operations and write results",
            slug: "bulk-write-operations-and-write-results",
            sections: [],
          },
          {
            title: "Final Quiz",
            slug: "module-3-final-quiz",
            kind: "quiz",
            sections: [],
          },
          {
            title: "Cheatsheet",
            slug: "module-3-cheatsheet",
            kind: "cheatsheet",
            sections: [],
          },
        ],
      },
      {
        number: 4,
        title: "Querying Documents",
        slug: "querying-documents",
        blurb: "Filters, arrays, projection, sorting, and cursors.",
        lessons: [
          {
            title: "find() vs. findOne()",
            slug: "find-vs-findone",
            sections: [],
          },
          {
            title: "Comparison operators: $eq, $ne, $gt, $gte, $lt, $lte",
            slug: "comparison-operators-eq-ne-gt-gte-lt-lte",
            sections: [],
          },
          {
            title: "Logical operators: $and, $or, $not, $nor",
            slug: "logical-operators-and-or-not-nor",
            sections: [],
          },
          {
            title: "Membership operators: $in, $nin",
            slug: "membership-operators-in-nin",
            sections: [],
          },
          {
            title: "Query nested documents with dot notation",
            slug: "query-nested-documents-with-dot-notation",
            sections: [],
          },
          {
            title: "Query arrays: $all, $size and array equality",
            slug: "query-arrays-all-size-and-array-equality",
            sections: [],
          },
          {
            title: "Query arrays with $elemMatch",
            slug: "query-arrays-with-elemmatch",
            sections: [],
          },
          {
            title: "Field existence, null values and BSON type queries",
            slug: "field-existence-null-values-and-bson-type-queries",
            sections: [],
          },
          {
            title: "Projection",
            slug: "projection",
            sections: [],
          },
          {
            title: "Sorting, limiting and pagination",
            slug: "sorting-limiting-and-pagination",
            sections: [],
          },
          {
            title: "Cursors, iteration and retrieving results",
            slug: "cursors-iteration-and-retrieving-results",
            sections: [],
          },
          {
            title: "Counting documents and retrieving distinct values",
            slug: "counting-documents-and-retrieving-distinct-values",
            sections: [],
          },
          {
            title: "Final Quiz",
            slug: "module-4-final-quiz",
            kind: "quiz",
            sections: [],
          },
          {
            title: "Cheatsheet",
            slug: "module-4-cheatsheet",
            kind: "cheatsheet",
            sections: [],
          },
        ],
      },
      {
        number: 5,
        title: "Data Modeling and Schema Design",
        slug: "data-modeling-and-schema-design",
        blurb: "Relationships, schema patterns, validation, and migration.",
        lessons: [
          {
            title: "Access-pattern-driven schema design",
            slug: "access-pattern-driven-schema-design",
            sections: [],
          },
          {
            title: "Embedding vs. referencing",
            slug: "embedding-vs-referencing",
            sections: [],
          },
          {
            title: "One-to-one relationships",
            slug: "one-to-one-relationships",
            sections: [],
          },
          {
            title: "One-to-many relationships",
            slug: "one-to-many-relationships",
            sections: [],
          },
          {
            title: "Many-to-many relationships",
            slug: "many-to-many-relationships",
            sections: [],
          },
          {
            title: "Normalization vs. denormalization",
            slug: "normalization-vs-denormalization",
            sections: [],
          },
          {
            title: "Schema design patterns: Bucket, Subset, Computed and Extended Reference",
            slug: "schema-design-patterns-bucket-subset-computed-and-extended-reference",
            sections: [],
          },
          {
            title: "Schema anti-patterns and document growth",
            slug: "schema-anti-patterns-and-document-growth",
            sections: [],
          },
          {
            title: "Schema validation with $jsonSchema",
            slug: "schema-validation-with-jsonschema",
            sections: [],
          },
          {
            title: "Schema evolution and migration",
            slug: "schema-evolution-and-migration",
            sections: [],
          },
          {
            title: "Final Quiz",
            slug: "module-5-final-quiz",
            kind: "quiz",
            sections: [],
          },
          {
            title: "Cheatsheet",
            slug: "module-5-cheatsheet",
            kind: "cheatsheet",
            sections: [],
          },
        ],
      },
      {
        number: 6,
        title: "Aggregation Framework",
        slug: "aggregation-framework",
        blurb: "Pipeline stages, expressions, joins, and aggregation performance.",
        lessons: [
          {
            title: "Aggregation pipeline fundamentals",
            slug: "aggregation-pipeline-fundamentals",
            sections: [],
          },
          {
            title: "Filtering with $match",
            slug: "filtering-with-match",
            sections: [],
          },
          {
            title: "Reshaping with $project and $addFields",
            slug: "reshaping-with-project-and-addfields",
            sections: [],
          },
          {
            title: "Grouping with $group",
            slug: "grouping-with-group",
            sections: [],
          },
          {
            title: "Accumulators: $sum, $avg, $min, $max",
            slug: "accumulators-sum-avg-min-max",
            sections: [],
          },
          {
            title: "Sorting and limiting pipeline results",
            slug: "sorting-and-limiting-pipeline-results",
            sections: [],
          },
          {
            title: "Processing arrays with $unwind",
            slug: "processing-arrays-with-unwind",
            sections: [],
          },
          {
            title: "Joining collections with $lookup",
            slug: "joining-collections-with-lookup",
            sections: [],
          },
          {
            title: "Conditional and date expressions",
            slug: "conditional-and-date-expressions",
            sections: [],
          },
          {
            title: "Multiple aggregations with $facet",
            slug: "multiple-aggregations-with-facet",
            sections: [],
          },
          {
            title: "Writing results with $out and $merge",
            slug: "writing-results-with-out-and-merge",
            sections: [],
          },
          {
            title: "Window functions with $setWindowFields",
            slug: "window-functions-with-setwindowfields",
            sections: [],
          },
          {
            title: "Aggregation pipeline optimization",
            slug: "aggregation-pipeline-optimization",
            sections: [],
          },
          {
            title: "Final Quiz",
            slug: "module-6-final-quiz",
            kind: "quiz",
            sections: [],
          },
          {
            title: "Cheatsheet",
            slug: "module-6-cheatsheet",
            kind: "cheatsheet",
            sections: [],
          },
        ],
      },
    ],
  },
  {
    title: "Optimization and Application Development",
    blurb: "Tune queries with indexes, add search, and build Python applications with PyMongo.",
    modules: [
      {
        number: 7,
        title: "Indexes and Query Optimization",
        slug: "indexes-and-query-optimization",
        blurb: "Index types, execution plans, and slow query troubleshooting.",
        lessons: [
          {
            title: "Collection scans vs. index scans",
            slug: "collection-scans-vs-index-scans",
            sections: [],
          },
          {
            title: "B-tree indexes and their internal working",
            slug: "b-tree-indexes-and-their-internal-working",
            sections: [],
          },
          {
            title: "Single-field indexes",
            slug: "single-field-indexes",
            sections: [],
          },
          {
            title: "Compound indexes and index prefixes",
            slug: "compound-indexes-and-index-prefixes",
            sections: [],
          },
          {
            title: "Equality, Sort, Range (ESR) guideline",
            slug: "equality-sort-range-esr-guideline",
            sections: [],
          },
          {
            title: "Multikey indexes",
            slug: "multikey-indexes",
            sections: [],
          },
          {
            title: "Unique, partial and sparse indexes",
            slug: "unique-partial-and-sparse-indexes",
            sections: [],
          },
          {
            title: "TTL, hashed and wildcard indexes",
            slug: "ttl-hashed-and-wildcard-indexes",
            sections: [],
          },
          {
            title: "Covered queries",
            slug: "covered-queries",
            sections: [],
          },
          {
            title: "Query execution plans with explain()",
            slug: "query-execution-plans-with-explain",
            sections: [],
          },
          {
            title: "Index management and trade-offs",
            slug: "index-management-and-trade-offs",
            sections: [],
          },
          {
            title: "Slow query troubleshooting and optimization",
            slug: "slow-query-troubleshooting-and-optimization",
            sections: [],
          },
          {
            title: "Final Quiz",
            slug: "module-7-final-quiz",
            kind: "quiz",
            sections: [],
          },
          {
            title: "Cheatsheet",
            slug: "module-7-cheatsheet",
            kind: "cheatsheet",
            sections: [],
          },
        ],
      },
      {
        number: 8,
        title: "MongoDB Search",
        slug: "mongodb-search",
        blurb: "Text search, index mappings, scoring, and autocomplete.",
        lessons: [
          {
            title: "Traditional queries vs. full-text search",
            slug: "traditional-queries-vs-full-text-search",
            sections: [],
          },
          {
            title: "Inverted indexes",
            slug: "inverted-indexes",
            sections: [],
          },
          {
            title: "MongoDB text indexes and $text",
            slug: "mongodb-text-indexes-and-text",
            sections: [],
          },
          {
            title: "MongoDB Search indexes and field mappings",
            slug: "mongodb-search-indexes-and-field-mappings",
            sections: [],
          },
          {
            title: "The $search aggregation stage",
            slug: "the-search-aggregation-stage",
            sections: [],
          },
          {
            title: "Analyzers, relevance scoring and fuzzy search",
            slug: "analyzers-relevance-scoring-and-fuzzy-search",
            sections: [],
          },
          {
            title: "Autocomplete and compound search",
            slug: "autocomplete-and-compound-search",
            sections: [],
          },
          {
            title: "Final Quiz",
            slug: "module-8-final-quiz",
            kind: "quiz",
            sections: [],
          },
          {
            title: "Cheatsheet",
            slug: "module-8-cheatsheet",
            kind: "cheatsheet",
            sections: [],
          },
        ],
      },
      {
        number: 9,
        title: "MongoDB with Python (PyMongo)",
        slug: "mongodb-with-python-pymongo",
        blurb: "PyMongo drivers, connection pools, CRUD, and a FastAPI project.",
        lessons: [
          {
            title: "MongoDB drivers and client-server communication",
            slug: "mongodb-drivers-and-client-server-communication",
            sections: [],
          },
          {
            title: "MongoClient and connection URI components",
            slug: "mongoclient-and-connection-uri-components",
            sections: [],
          },
          {
            title: "Connection pooling and client lifecycle",
            slug: "connection-pooling-and-client-lifecycle",
            sections: [],
          },
          {
            title: "Insert operations in Python",
            slug: "insert-operations-in-python",
            sections: [],
          },
          {
            title: "Query operations and cursors in Python",
            slug: "query-operations-and-cursors-in-python",
            sections: [],
          },
          {
            title: "Update, replace and delete operations",
            slug: "update-replace-and-delete-operations",
            sections: [],
          },
          {
            title: "Aggregation pipelines in Python",
            slug: "aggregation-pipelines-in-python",
            sections: [],
          },
          {
            title: "Bulk operations and batch processing",
            slug: "bulk-operations-and-batch-processing",
            sections: [],
          },
          {
            title: "Exception handling, timeouts and retries",
            slug: "exception-handling-timeouts-and-retries",
            sections: [],
          },
          {
            title: "Asynchronous MongoDB operations",
            slug: "asynchronous-mongodb-operations",
            sections: [],
          },
          {
            title: "Build a REST API with FastAPI and PyMongo",
            slug: "build-a-rest-api-with-fastapi-and-pymongo",
            sections: [],
          },
          {
            title: "Final Quiz",
            slug: "module-9-final-quiz",
            kind: "quiz",
            sections: [],
          },
          {
            title: "Cheatsheet",
            slug: "module-9-cheatsheet",
            kind: "cheatsheet",
            sections: [],
          },
        ],
      },
    ],
  },
  {
    title: "Advanced MongoDB Engineering",
    blurb: "Design for consistency, availability, and scale, then operate MongoDB in production.",
    modules: [
      {
        number: 10,
        title: "Transactions and Data Consistency",
        slug: "transactions-and-data-consistency",
        blurb: "Atomicity, transactions, read and write concerns, and retries.",
        lessons: [
          {
            title: "ACID properties in MongoDB",
            slug: "acid-properties-in-mongodb",
            sections: [],
          },
          {
            title: "Single-document atomicity",
            slug: "single-document-atomicity",
            sections: [],
          },
          {
            title: "Concurrent writes and race conditions",
            slug: "concurrent-writes-and-race-conditions",
            sections: [],
          },
          {
            title: "Sessions and multi-document transactions",
            slug: "sessions-and-multi-document-transactions",
            sections: [],
          },
          {
            title: "Read concern",
            slug: "read-concern",
            sections: [],
          },
          {
            title: "Write concern",
            slug: "write-concern",
            sections: [],
          },
          {
            title: "Read preference",
            slug: "read-preference",
            sections: [],
          },
          {
            title: "Retryable reads and writes",
            slug: "retryable-reads-and-writes",
            sections: [],
          },
          {
            title: "Transaction performance and limitations",
            slug: "transaction-performance-and-limitations",
            sections: [],
          },
          {
            title: "Final Quiz",
            slug: "module-10-final-quiz",
            kind: "quiz",
            sections: [],
          },
          {
            title: "Cheatsheet",
            slug: "module-10-cheatsheet",
            kind: "cheatsheet",
            sections: [],
          },
        ],
      },
      {
        number: 11,
        title: "Replication and High Availability",
        slug: "replication-and-high-availability",
        blurb: "Replica sets, elections, failover, and replication lag.",
        lessons: [
          {
            title: "Replication fundamentals",
            slug: "replication-fundamentals",
            sections: [],
          },
          {
            title: "Replica set architecture",
            slug: "replica-set-architecture",
            sections: [],
          },
          {
            title: "Primary and secondary nodes",
            slug: "primary-and-secondary-nodes",
            sections: [],
          },
          {
            title: "Operation log (oplog)",
            slug: "operation-log-oplog",
            sections: [],
          },
          {
            title: "Elections and automatic failover",
            slug: "elections-and-automatic-failover",
            sections: [],
          },
          {
            title: "Replication lag",
            slug: "replication-lag",
            sections: [],
          },
          {
            title: "Majority acknowledgement and consistency",
            slug: "majority-acknowledgement-and-consistency",
            sections: [],
          },
          {
            title: "Replica set failure scenarios",
            slug: "replica-set-failure-scenarios",
            sections: [],
          },
          {
            title: "Final Quiz",
            slug: "module-11-final-quiz",
            kind: "quiz",
            sections: [],
          },
          {
            title: "Cheatsheet",
            slug: "module-11-cheatsheet",
            kind: "cheatsheet",
            sections: [],
          },
        ],
      },
      {
        number: 12,
        title: "Sharding and Distributed Architecture",
        slug: "sharding-and-distributed-architecture",
        blurb: "Shard keys, balancing, query routing, and consistency trade-offs.",
        lessons: [
          {
            title: "Vertical vs. horizontal scaling",
            slug: "vertical-vs-horizontal-scaling",
            sections: [],
          },
          {
            title: "Sharded cluster architecture",
            slug: "sharded-cluster-architecture",
            sections: [],
          },
          {
            title: "Shard keys and their selection",
            slug: "shard-keys-and-their-selection",
            sections: [],
          },
          {
            title: "Range-based vs. hashed sharding",
            slug: "range-based-vs-hashed-sharding",
            sections: [],
          },
          {
            title: "Data ranges, migration and balancing",
            slug: "data-ranges-migration-and-balancing",
            sections: [],
          },
          {
            title: "Query routing and scatter-gather queries",
            slug: "query-routing-and-scatter-gather-queries",
            sections: [],
          },
          {
            title: "Hotspots and uneven data distribution",
            slug: "hotspots-and-uneven-data-distribution",
            sections: [],
          },
          {
            title: "CAP theorem and consistency trade-offs",
            slug: "the-cap-theorem",
            sections: [],
          },
          {
            title: "Distributed MongoDB system design",
            slug: "distributed-mongodb-system-design",
            sections: [],
          },
          {
            title: "Final Quiz",
            slug: "module-12-final-quiz",
            kind: "quiz",
            sections: [],
          },
          {
            title: "Cheatsheet",
            slug: "module-12-cheatsheet",
            kind: "cheatsheet",
            sections: [],
          },
        ],
      },
      {
        number: 13,
        title: "MongoDB in Production and Data Engineering",
        slug: "mongodb-in-production-and-data-engineering",
        blurb: "Security, recovery, monitoring, change streams, and data integrations.",
        lessons: [
          {
            title: "Authentication and role-based access control",
            slug: "authentication-and-role-based-access-control",
            sections: [],
          },
          {
            title: "Encryption and network security",
            slug: "encryption-and-network-security",
            sections: [],
          },
          {
            title: "Backup, restore and disaster recovery",
            slug: "backup-restore-and-disaster-recovery",
            sections: [],
          },
          {
            title: "Monitoring, profiling and performance metrics",
            slug: "monitoring-profiling-and-performance-metrics",
            sections: [],
          },
          {
            title: "WiredTiger storage engine fundamentals",
            slug: "wiredtiger-storage-engine-fundamentals",
            sections: [],
          },
          {
            title: "Caching, compression and journaling",
            slug: "caching-compression-and-journaling",
            sections: [],
          },
          {
            title: "Change streams and real-time data processing",
            slug: "change-streams-and-real-time-data-processing",
            sections: [],
          },
          {
            title: "MongoDB integration with Apache Kafka",
            slug: "mongodb-integration-with-apache-kafka",
            sections: [],
          },
          {
            title: "MongoDB integration with Apache Spark and Databricks",
            slug: "mongodb-integration-with-apache-spark-and-databricks",
            sections: [],
          },
          {
            title: "Incremental data ingestion and CDC",
            slug: "incremental-data-ingestion-and-cdc",
            sections: [],
          },
          {
            title: "Time-series collections",
            slug: "time-series-collections",
            sections: [],
          },
          {
            title: "Introduction to vector search",
            slug: "introduction-to-vector-search",
            sections: [],
          },
          {
            title: "Final Quiz",
            slug: "module-13-final-quiz",
            kind: "quiz",
            sections: [],
          },
          {
            title: "Cheatsheet",
            slug: "module-13-cheatsheet",
            kind: "cheatsheet",
            sections: [],
          },
        ],
      },
    ],
  },
];

export const MONGODB_CURRICULUM = curriculum.map((section) => ({
  ...section,
  modules: section.modules.map(({ number, ...module }) => ({
    ...module,
    title: `${number}. ${module.title}`,
    lessons: module.lessons.map((lesson, index) => ({
      ...lesson,
      title: lesson.kind
        ? `${module.title}: ${lesson.title}`
        : `${number}.${index + 1} ${lesson.title}`,
    })),
  })),
}));
