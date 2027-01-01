import overviewImg from "@/images/mongodb/nosql-concepts/MongoDB_Architecture_and_Data_Hierarchy_Combined.jpg";
import type { MongoLesson } from "../types";

export const architectureOverview: MongoLesson = {
  title: "MongoDB architecture overview",
  slug: "mongodb-architecture-overview",
  subtitle: "Replica sets, sharded clusters and the trade-offs between them.",
  sections: [
    {
      kind: "prose",
      body: [
        "MongoDB supports a `distributed database architecture` that enables data storage and processing across multiple nodes to provide high availability, fault tolerance and horizontal scalability.",
        "Its two fundamental distributed mechanisms are `replication` and `sharding`.",
      ],
    },
    {
      kind: "image",
      src: overviewImg,
      alt: "Infographic showing the path from a client application through the driver to standalone, replica set and sharded cluster deployments, the internals of mongod, and a pyramid of cluster, node, database, collection and document",
      caption: "Three deployment topologies, the inside of mongod and the data hierarchy",
    },
    {
      kind: "prose",
      heading: "1. WHY: Why a distributed architecture?",
      body: ["A database that operates on a single server has several limitations:"],
    },
    {
      kind: "list",
      items: [
        "Server failure can interrupt application operations.",
        "Storage and processing capacity are limited by the server.",
        "Increasing workloads can reduce performance.",
        "Geographically distant users may experience higher latency.",
      ],
    },
    {
      kind: "prose",
      body: [
        "MongoDB addresses these limitations through multiple cooperating database instances.",
      ],
    },
    {
      kind: "prose",
      heading: "2. INTUITION: A retail warehouse network",
      body: [
        "Imagine an online retailer that operates multiple warehouses.",
        "**Replication:** same information, multiple copies. Each warehouse maintains a copy of the same inventory records. If one fails, another can take over.",
        "**Sharding:** different parts of the information. Different warehouses manage different portions of the inventory. More warehouses increase total capacity.",
        "Replication provides redundancy. Sharding distributes workload and data.",
      ],
    },
    {
      kind: "mongodb-visual",
      id: "warehouse-network",
      caption: "Copies protect against failure, parts add capacity",
    },
    {
      kind: "prose",
      heading: "3. HOW: MongoDB architecture",
      body: ["### A. Architecture components"],
    },
    {
      kind: "table",
      caption: "Architecture components",
      headers: ["Component", "Responsibility"],
      rows: [
        ["Client application", "Sends database requests"],
        ["MongoDB driver", "Provides application connectivity"],
        ["mongod", "Core database server process"],
        ["Node", "An individual MongoDB server instance"],
        ["Cluster", "Multiple coordinated database instances"],
        ["mongos", "Routes queries in a sharded cluster"],
        ["Config servers", "Maintain sharded cluster metadata"],
      ],
    },
    {
      kind: "prose",
      body: ["MongoDB supports three fundamental deployment architectures."],
    },
    {
      kind: "table",
      caption: "Deployment architectures",
      headers: ["Deployment", "Made of", "Used for"],
      rows: [
        ["Standalone", "One mongod", "Development and testing"],
        ["Replica set", "A primary and secondaries", "High availability"],
        ["Sharded cluster", "mongos, config servers and shards", "Horizontal scalability"],
      ],
    },
    {
      kind: "prose",
      body: [
        "### B. CAP theorem",
        "The `CAP theorem` explains the fundamental trade-off between consistency and availability in distributed systems during a network partition.",
      ],
    },
    {
      kind: "table",
      caption: "The three CAP properties",
      headers: ["Property", "Meaning"],
      rows: [
        ["C: Consistency", "Reads observe a single consistent, up-to-date view of data."],
        [
          "A: Availability",
          "Every request to a non-failed node eventually receives a successful response.",
        ],
        ["P: Partition tolerance", "The system tolerates communication failures between nodes."],
      ],
    },
    {
      kind: "prose",
      body: [
        "During a network partition, a distributed system cannot guarantee both full CAP consistency and full CAP availability.",
        "MongoDB replica sets prioritize maintaining one primary capable of acknowledging majority writes. Read and write settings affect the consistency and availability guarantees that applications receive.",
      ],
    },
    {
      kind: "prose",
      body: [
        "### C. Replication: high availability",
        "A `replica set` is a group of MongoDB server instances that maintain copies of the same dataset. Writes and default reads go to the primary node.",
        "**Internal working:**",
      ],
    },
    {
      kind: "list",
      items: [
        "The primary receives write operations.",
        "It records changes in the operation log (`oplog`).",
        "Secondary nodes asynchronously replicate and apply these changes.",
        "If the primary becomes unavailable, eligible members can elect a new primary when a voting majority is available.",
      ],
    },
    {
      kind: "mongodb-visual",
      id: "replica-set",
      caption: "One write, two copies, then a failover",
    },
    {
      kind: "prose",
      body: [
        "Replication reduces downtime but does not guarantee uninterrupted operations during an election.",
      ],
    },
    {
      kind: "prose",
      body: [
        "### D. Read preference, read concern and write concern",
        "These three settings control how applications interact with distributed MongoDB deployments.",
      ],
    },
    {
      kind: "table",
      caption: "Three settings",
      headers: ["Setting", "Controls", "Default"],
      rows: [
        ["Read preference", "Which replica set member serves a read", "primary"],
        ["Read concern", "Which version or level of committed data can be read", "local"],
        ["Write concern", "When MongoDB acknowledges a write", "Generally majority"],
      ],
    },
    {
      kind: "table",
      caption: "Common settings",
      headers: ["Setting", "Behavior"],
      rows: [
        ["Read concern local", "Reads locally available data, which may be subject to rollback."],
        ["Read concern majority", "Reads majority-committed data."],
        ["Write concern w: 1", "Waits for primary acknowledgment."],
        [
          'Write concern w: "majority"',
          "Waits for acknowledgment from the calculated majority of the replica set.",
        ],
      ],
    },
    {
      kind: "prose",
      body: [
        "Global configuration can override defaults. Some replica sets that contain `arbiters` have an implicit write concern of `w: 1`.",
      ],
    },
    {
      kind: "prose",
      body: [
        "### E. Sharding: horizontal scalability",
        "`Sharding` distributes the data of sharded collections across multiple shards.",
      ],
    },
    {
      kind: "mongodb-visual",
      id: "sharded-cluster",
      caption: "A driver talks to mongos, and mongos chooses the shard",
    },
    {
      kind: "table",
      caption: "Parts of a sharded cluster",
      headers: ["Component", "Purpose"],
      rows: [
        ["Shard", "Stores a portion of the sharded data"],
        ["Shard key", "Field or combination of fields used to determine data distribution"],
        ["mongos", "Routes operations to the appropriate shards"],
        ["Config servers", "Store cluster configuration and distribution metadata"],
      ],
    },
    {
      kind: "prose",
      body: [
        "Each shard is itself a replica set. This allows sharding and replication to work together.",
        "Starting with MongoDB 8.0, a `config shard` can also store application data as an alternative to dedicated config servers.",
      ],
    },
    {
      kind: "prose",
      heading: "4. EXAMPLE: Global e-commerce application",
      body: [
        "Consider an e-commerce platform with millions of customers and orders.",
        "An illustrative distributed `orders` collection:",
      ],
    },
    {
      kind: "table",
      caption: "Illustrative distributed orders collection",
      headers: ["Shard", "Data", "Replica set"],
      rows: [
        ["Shard A", "US orders", "3 data-bearing nodes"],
        ["Shard B", "Europe orders", "3 data-bearing nodes"],
        ["Shard C", "Asia orders", "3 data-bearing nodes"],
      ],
    },
    {
      kind: "list",
      items: [
        "Sharding distributes orders across multiple shards.",
        "Replication maintains redundant copies of each shard's data.",
        "The query router directs client requests to the appropriate shards.",
      ],
    },
    {
      kind: "mongodb-visual",
      id: "order-routing",
      caption: "A simplified picture of zone-based placement by region",
    },
    {
      kind: "prose",
      body: [
        "Regional placement is an illustrative example of `zone-based sharding`; it requires appropriate configuration and shard key selection.",
      ],
    },
    {
      kind: "prose",
      heading: "5. TRADE-OFFS: Replication and sharding",
      body: [],
    },
    {
      kind: "table",
      caption: "Comparison",
      headers: ["Factor", "Replication", "Sharding"],
      rows: [
        ["Primary objective", "High availability", "Horizontal scalability"],
        ["Data distribution", "Copies of the same dataset", "Different data partitions"],
        [
          "Write capacity",
          "Limited by the primary of the replica set",
          "Distributed across shard primaries",
        ],
        ["Storage overhead", "Additional copies", "Additional infrastructure and replication"],
        [
          "Main challenge",
          "Replication lag and elections",
          "Shard key selection and uneven distribution",
        ],
      ],
    },
    {
      kind: "callout",
      tone: "warn",
      title: "Adding shards does not fix a poor shard key",
      body: "If most documents or requests land on one shard, that shard stays overloaded while the others sit idle.",
    },
    {
      kind: "callout",
      tone: "success",
      title: "Best practice",
      body: "Use replication for fault tolerance. Introduce sharding when workload or storage requirements justify its additional complexity.",
    },
    {
      kind: "prose",
      heading: "6. PRACTICE: Inspect a MongoDB deployment",
      body: [
        "Connect to an existing MongoDB deployment using `mongosh`. An Atlas Free cluster works. These commands only read, so there is nothing to reset.",
        "### Step 1: Verify connectivity",
      ],
    },
    {
      kind: "code",
      language: "javascript",
      caption: "MongoDB: Ping the deployment",
      code: `db.runCommand({ ping: 1 })`,
    },
    {
      kind: "prose",
      body: [
        "**Check:** the reply includes `ok: 1`.",
        "### Step 2: Inspect the deployment topology",
      ],
    },
    {
      kind: "code",
      language: "javascript",
      caption: "MongoDB: Describe the server you reached",
      code: `db.hello()`,
    },
    {
      kind: "prose",
      body: ["Look for the following fields:"],
    },
    {
      kind: "table",
      caption: "Fields in the reply",
      headers: ["Field", "Meaning"],
      rows: [
        ["isWritablePrimary", "Indicates whether the responding instance accepts writes"],
        ["setName", "Replica set name, when applicable"],
        ["secondary", "Indicates whether the responding member is a secondary"],
        ["hosts", "Discovered replica set member addresses, when present"],
        ['msg: "isdbgrid"', "Indicates a connection to a mongos router"],
      ],
    },
    {
      kind: "prose",
      body: [
        "The response depends on the deployment type. These read-only commands help you identify the architecture without modifying the database.",
        "**Check:** an Atlas Free cluster is a replica set. Expect `setName`, several entries in `hosts`, `isWritablePrimary: true` with the default connection, and no `msg` field.",
      ],
    },
    {
      kind: "takeaways",
      items: [
        "`Replication` keeps copies of the same data for high availability.",
        "`Sharding` splits data across shards for horizontal scale, and each shard is a replica set.",
        "Writes go to the primary. Secondaries copy its `oplog` asynchronously.",
        "A new primary needs a voting majority, and writes wait during the election.",
        "Read preference picks the member, read concern picks the data, write concern decides when a write is acknowledged.",
        "A sharded cluster needs `mongos`, config servers and a well chosen `shard key`.",
      ],
    },
    {
      kind: "quiz",
      questions: [
        {
          id: "mongodb-architecture-overview-failover",
          question:
            "The primary of a three-member replica set fails. The other two can reach each other. What happens?",
          options: [
            "All members become read-only until an operator acts.",
            "The two members can elect a new primary.",
            "The data is redistributed across two shards.",
          ],
          correctIndex: 1,
          explanation: "Two of three members are a voting majority.",
        },
        {
          id: "mongodb-architecture-overview-scale",
          question: "Write traffic is more than one primary can handle. Which change helps?",
          options: [
            "Add more secondaries.",
            "Change the read preference to `secondary`.",
            "Shard the collection with a suitable shard key.",
          ],
          correctIndex: 2,
          explanation: "Sharding spreads writes across several shard primaries.",
        },
        {
          id: "mongodb-architecture-overview-settings",
          question: "Which setting decides when MongoDB acknowledges a write?",
          options: ["Write concern", "Read preference", "Read concern"],
          correctIndex: 0,
          explanation: "Write concern controls the acknowledgment.",
        },
        {
          id: "mongodb-architecture-overview-hello",
          question: 'You run `db.hello()` and the reply has `msg: "isdbgrid"`. What did you reach?',
          options: ["A standalone server", "A mongos router", "A secondary"],
          correctIndex: 1,
          explanation: "Only `mongos` reports `isdbgrid`.",
        },
        {
          id: "mongodb-architecture-overview-shard-key",
          question:
            "After sharding, one shard gets almost all the writes. What is the likely cause?",
          options: [
            "Too many secondaries",
            "A poorly chosen shard key",
            "A read concern of `local`",
          ],
          correctIndex: 1,
          explanation: "The shard key decides how data and writes are distributed.",
        },
      ],
    },
  ],
};
