import type { MongoLesson } from "./nosql-concepts-content";

// References: supplied Notion NoSQL notes and the MongoDB NoSQL and CAP guides.
export const typesOfNoSQLDatabases: MongoLesson = {
  slug: "types-of-nosql-databases",
  title: "Types of NoSQL Databases",
  subtitle: "Choose a data model by looking at what the application reads most often.",
  sections: [
    {
      kind: "prose",
      body: [
        "The four common NoSQL families are document, key-value, wide-column, and graph. Each gives an application a different way to organize and access data. Start with the requests the application must answer, then consider which model makes those requests straightforward.",
      ],
    },
    {
      kind: "prose",
      heading: "1. WHY: The catalog and the cart ask different questions",
      body: [
        "Cycle Depot needs to load a product page, retrieve a shopper's cart, chart sensor readings from a repair stand, and find related accessories. All four features handle records, but they start from different information: a product field, a cart key, a device and time range, or a chain of relationships.",
      ],
    },
    {
      kind: "prose",
      heading: "2. INTUITION: Start with the information you have",
      body: [
        "Before choosing storage, write down the input and the result for one request. If the input is an exact cart ID, you need to retrieve a value by key. If the input is a product and the result depends on following several compatibility links, those links are part of the query.",
      ],
    },
    {
      kind: "prose",
      heading: "3. HOW: Recognize each model",
      body: [
        "A `document database` stores records with named fields and can query those fields. A `key-value store` organizes values by key. A `wide-column store` organizes rows into partitions and can efficiently read ranges within a partition when its keys match the query. A `graph database` represents entities as nodes and relationships as edges that a query can follow.",
      ],
    },
    {
      kind: "prose",
      heading: "4. EXAMPLE: Match four Cycle Depot requests",
      body: [
        "Use the input to explain each choice. For the repair stand, a partition key can include the stand and the day. A time key can then order the readings in that partition for range queries.",
      ],
    },
    {
      kind: "table",
      caption: "What each request reads",
      headers: ["Request", "What the app starts with", "Model to consider"],
      rows: [
        ["Find products by category and price", "Named product fields", "Document"],
        ["Retrieve one active cart", "Exact cart ID", "Key-value"],
        ["Read one stand's measurements for an hour", "Stand, day, and time range", "Wide-column"],
        ["Follow links from a bicycle to adapters and racks", "A bicycle and its relationships", "Graph"],
      ],
    },
    {
      kind: "prose",
      heading: "5. TRADE-OFFS: The next query matters too",
      body: [
        "A key-value design is simple when the app knows the key. Searching every cart by a field inside its value may require an index or a separate data structure. A wide-column design can suit a known range query, but a new way of grouping the same readings may require a different table layout.",
      ],
    },
    {
      kind: "prose",
      heading: "6. PRACTICE: Pick a model for two requests",
      body: [
        "Choose a model for looking up a reservation by confirmation code. Then choose one for finding all accessories reachable through at most two compatibility links. Write the input and expected result for each request before you explain your choices.",
      ],
    },
    {
      kind: "callout",
      tone: "info",
      title: "Conclusion",
      body: "Choose a model that fits the main queries, then check what it would take to support the next likely query.",
    },
    {
      kind: "callout",
      tone: "warn",
      title: "Common mistake: Choosing by the shape of the input file",
      body: "The same JSON file could supply cart values, product documents, or graph nodes. Decide how the application needs to retrieve the data before choosing how to store it.",
    },
    {
      kind: "takeaways",
      items: [
        "A document model supports queries on named fields. A key-value model begins with a lookup key.",
        "A wide-column model can serve range queries that align with partition and ordering keys.",
        "A graph model suits queries that follow relationships.",
      ],
    },
    {
      kind: "quiz",
      questions: [
        {
          id: "mongodb-types-cart-lookup",
          question: "Which model is the simplest fit for retrieving a cart by its exact ID?",
          options: ["Graph", "Key-value", "Wide-column"],
          correctIndex: 1,
          explanation: "The request already has a key and needs a single associated value.",
        },
        {
          id: "mongodb-types-relationship-path",
          question: "Which model represents compatibility links as edges that queries can follow?",
          options: ["Graph", "Document", "Key-value"],
          correctIndex: 0,
          explanation: "A graph stores entities as nodes and their relationships as edges, which a query can traverse.",
        },
        {
          id: "mongodb-types-partition-range",
          question: "What makes a wide-column table a good fit for the repair stand's time-range query?",
          options: [
            "Every reading is stored as an independent graph edge.",
            "All readings are kept in a single value under one key.",
            "The partition identifies the stand and day, with readings ordered by time within it.",
          ],
          correctIndex: 2,
          explanation: "Those keys let the query select the right partition and read only the relevant time range.",
        },
      ],
    },
  ],
};

export const capTheorem: MongoLesson = {
  slug: "the-cap-theorem",
  title: "The CAP Theorem",
  subtitle: "Predict what a distributed database can promise when servers lose contact.",
  sections: [
    {
      kind: "prose",
      body: [
        "The `CAP theorem` states that a distributed system cannot guarantee both strong consistency and availability during a network partition. A partition happens when working servers cannot exchange messages. CAP helps you reason about what a read or write can promise while that failure is in progress.",
      ],
    },
    {
      kind: "prose",
      heading: "1. WHY: Two stores share the same inventory",
      body: [
        "Cycle Depot has one bike left. Two stores read copies of the inventory record from different servers. If the servers lose contact, a store may receive a number that predates a sale at the other store. At checkout, that stale value can lead to a reservation the business cannot fulfill.",
      ],
    },
    {
      kind: "prose",
      heading: "2. INTUITION: Both sides are still open",
      body: [
        "Imagine two employees keeping inventory sheets while their phone line is down. One employee records a sale. The other can read their own sheet, but the sheet alone cannot tell them whether a new sale occurred at the first store. Both employees are working. The missing link is the failure.",
      ],
    },
    {
      kind: "prose",
      heading: "3. HOW: Separate the three guarantees",
      body: [
        "In CAP, `consistency` means operations behave as if they used one up-to-date copy. In particular, a read that starts after a write has completed must reflect that write or a later one. `Availability` requires a successful response to each request sent to a working server. A `network partition` prevents messages from reaching some servers, even when the servers themselves are still running.",
      ],
    },
    {
      kind: "prose",
      heading: "4. EXAMPLE: Ask the isolated server for stock",
      body: [
        "Both servers last saw stock of 1. During the partition, server A accepts and acknowledges a sale, bringing stock to 0. A read then reaches server B. B has received no update. If B returns 1 from its local copy, the read succeeds but is stale. If B refuses the read while it cannot verify the value, the client receives an error and the availability guarantee is lost for that request.",
      ],
    },
    {
      kind: "prose",
      heading: "5. TRADE-OFFS: Browsing and checkout need different answers",
      body: [
        "A product listing may accept a stock estimate that can lag. Confirming a reservation needs tighter control because the business is promising an item to a customer. In a design that protects that operation, a side of the partition that cannot safely complete the reservation can reject or delay it.",
      ],
    },
    {
      kind: "prose",
      heading: "6. PRACTICE: Decide how each request should respond",
      body: [
        "During the same partition, one customer opens the listing and another tries to reserve the bike. State what each request should return. For each answer, explain whether you are accepting stale information or giving up a successful response.",
      ],
    },
    {
      kind: "callout",
      tone: "info",
      title: "Conclusion",
      body: "Decide what each operation can promise during a network partition. Base that decision on the cost of a stale answer or a failed request.",
    },
    {
      kind: "callout",
      tone: "warn",
      title: "Common mistake: Treating CAP as a permanent choice of two properties",
      body: "The consistency and availability conflict arises when the network is partitioned. While servers can communicate, that specific failure does not force a choice.",
    },
    {
      kind: "takeaways",
      items: [
        "A network partition can isolate servers that are still running.",
        "During a partition, a distributed system cannot guarantee both strong consistency and availability.",
        "A stale product listing and an unsafe reservation have different business consequences.",
      ],
    },
    {
      kind: "quiz",
      questions: [
        {
          id: "mongodb-cap-network-partition",
          question: "What does a network partition mean in the inventory example?",
          options: [
            "The inventory collection holds two kinds of product documents.",
            "The servers are still running but cannot exchange messages.",
            "The database automatically deletes duplicate inventory records.",
          ],
          correctIndex: 1,
          explanation: "A partition disrupts communication between servers. The servers on either side can continue running.",
        },
        {
          id: "mongodb-cap-stale-read",
          question: "A sale on server A reduced stock to 0. Server B then returns its older count of 1. Which guarantee did that read fail to meet?",
          options: ["Strong consistency", "Availability", "Both guarantees"],
          correctIndex: 0,
          explanation: "B answered successfully, but the answer did not reflect a write that had already completed.",
        },
        {
          id: "mongodb-cap-refused-read",
          question: "Server B refuses a read because it cannot verify whether the stock count changed. What does that choice give up for the request?",
          options: [
            "The ability to store another inventory record.",
            "The completed sale on server A.",
            "Availability, because the request did not receive a successful read.",
          ],
          correctIndex: 2,
          explanation: "Refusing the read avoids returning an unverified count, but an error does not fulfill CAP availability for that request.",
        },
      ],
    },
  ],
};
