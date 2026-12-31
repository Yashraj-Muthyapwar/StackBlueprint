import introMongoImg from "@/images/mongodb/nosql-concepts/Introduction_to_MongoDB.jpg";
import macCommandsImg from "@/images/mongodb/nosql-concepts/MongoDB_Terminal_Commands_macOS.jpg";
import type { MongoLesson } from "../types";

export const introductionToMongoDB: MongoLesson = {
  title: "Introduction to MongoDB",
  slug: "introduction-to-mongodb",
  subtitle: "What MongoDB is, its core components and your first insert and find.",
  sections: [
    {
      kind: "prose",
      body: [
        "`MongoDB` is a general-purpose, document-oriented NoSQL database that stores data as `BSON` (Binary JSON) documents.",
        "It supports flexible schemas, rich queries, indexing, ACID transactions and distributed data storage through `replication` and `sharding`.",
      ],
    },
    {
      kind: "image",
      src: introMongoImg,
      alt: "Infographic showing a Python application using the PyMongo driver to reach a MongoDB server with a products collection, then indexes, aggregation, replication, sharding and the two deployment options",
      caption: "From an application to documents, with the core capabilities of MongoDB",
    },
    {
      kind: "prose",
      heading: "1. WHY: Modern application requirements",
      body: ["MongoDB is designed to address modern application requirements:"],
    },
    {
      kind: "list",
      items: [
        "Represent complex application objects naturally.",
        "Accommodate changing data structures.",
        "Support high availability and increasing workloads.",
        "Reduce unnecessary joins through appropriate document design.",
      ],
    },
    {
      kind: "prose",
      heading: "2. INTUITION: An online retail catalog",
      body: [
        "Think of an online retail catalog.",
        "Each product has its own document containing its name, price, specifications and other relevant information. The application can retrieve these attributes together instead of assembling them from multiple tables.",
      ],
    },
    {
      kind: "mongodb-visual",
      id: "catalog-record",
      caption: "Assemble a product from tables, or read one document",
    },
    {
      kind: "prose",
      heading: "3. HOW: Components, capabilities and deployment",
      body: ["### Core components"],
    },
    {
      kind: "table",
      caption: "Simplified architecture for a direct connection to a MongoDB server",
      headers: ["Component", "Responsibility"],
      rows: [
        ["mongod", "Core database server process"],
        ["PyMongo", "Python driver for communication with MongoDB"],
        ["mongosh", "Interactive command-line interface"],
        ["Compass", "Graphical database management interface"],
        ["MQL", "MongoDB Query Language"],
        ["WiredTiger", "Default storage engine for standard MongoDB deployments"],
      ],
    },
    {
      kind: "prose",
      body: ["### Core capabilities"],
    },
    {
      kind: "list",
      items: [
        "**Indexing:** Locates relevant documents efficiently and reduces unnecessary scanning.",
        "**Aggregation:** Processes documents to filter, transform, group and calculate results.",
        "**Replication:** Maintains copies of data across multiple servers to provide high availability.",
        "**Sharding:** Distributes data across multiple shards for horizontal scaling.",
        "**Transactions:** Permits multiple operations to execute as one atomic unit on supported deployments.",
      ],
    },
    {
      kind: "prose",
      body: [
        "We will study each capability in detail in its respective module.",
        "### Deployment options",
      ],
    },
    {
      kind: "table",
      caption: "Deployment options",
      headers: ["Self-managed MongoDB", "MongoDB Atlas"],
      rows: [
        ["Install and operate MongoDB yourself.", "Fully managed cloud database service."],
        [
          "You manage infrastructure, upgrades and backups.",
          "MongoDB manages much of the infrastructure and operational work.",
        ],
      ],
    },
    {
      kind: "prose",
      body: [
        "### Optional: run MongoDB on your Mac",
        "To practice without a cloud account, install `MongoDB Community Edition` with `Homebrew`. You need Homebrew and the Xcode Command Line Tools first.",
      ],
    },
    {
      kind: "code",
      language: "bash",
      caption: "Terminal: Install MongoDB on macOS",
      code: `brew tap mongodb/brew
brew trust mongodb/brew
brew update
brew install mongodb-community`,
    },
    {
      kind: "image",
      src: macCommandsImg,
      alt: "Reference card of macOS terminal commands to start, stop and check the MongoDB service, connect with mongosh, view the configuration file and update MongoDB",
      caption: "Everyday commands for a local MongoDB server on macOS",
    },
    {
      kind: "prose",
      body: [
        "A local install runs as a single `standalone` server. It is for learning and development, not for production.",
      ],
    },
    {
      kind: "prose",
      heading: "4. EXAMPLE: A retail inventory",
      body: ["Consider a retail inventory application."],
    },
    {
      kind: "code",
      language: "javascript",
      caption: "MongoDB: Insert a product",
      code: `db.products.insertOne({
    name: "Laptop",
    price: 899,
    stock: 25,
    specifications: {
        ram: "16 GB",
        storage: "512 GB"
    }
})`,
    },
    {
      kind: "code",
      language: "javascript",
      caption: "MongoDB: Retrieve the product",
      code: `db.products.findOne({
    name: "Laptop"
})`,
    },
    {
      kind: "prose",
      body: ["Notice that MongoDB stores the product and its specifications in one document."],
    },
    {
      kind: "mongodb-visual",
      id: "insert-find",
      caption: "Insert the product, then read it back. The ObjectId is shortened and illustrative.",
    },
    {
      kind: "prose",
      heading: "5. TRADE-OFFS: Strengths and limits",
      body: [],
    },
    {
      kind: "table",
      caption: "Comparison",
      headers: ["Advantages", "Limitations"],
      rows: [
        ["Flexible document structure", "Requires careful schema design"],
        ["Rich queries and aggregation", "Complex joins may be less efficient"],
        [
          "Built-in replication and sharding capabilities",
          "Distributed deployments introduce complexity",
        ],
        [
          "Natural integration with application objects",
          "Denormalization can create redundant data",
        ],
      ],
    },
    {
      kind: "prose",
      heading: "6. PRACTICE: Design a customer order",
      body: [
        "Design a MongoDB document for a customer order containing an order ID, customer information, multiple purchased products, a total amount and an order status. Use nested documents and arrays where appropriate.",
        "Select the document that does this best.",
      ],
    },
    {
      kind: "mongodb-choice-practice",
      summary:
        "Data that is read together sits together: a nested document for one thing, an array for many.",
      tasks: [
        {
          title: "Customer order",
          requirement:
            "Order ID, customer information, several products, total amount and order status.",
          options: [
            {
              code: `{
  "orderId": 5001,
  "customer": {
    "name": "Ana",
    "city": "Austin"
  },
  "product1": "Laptop",
  "product2": "Mouse",
  "total": 924,
  "status": "Shipped"
}`,
              feedback:
                "Numbered fields cannot grow with the order, and each product has no place for its own details. Use an array.",
            },
            {
              code: `{
  "orderId": 5001,
  "customer": {
    "name": "Ana",
    "city": "Austin"
  },
  "items": [
    {
      "name": "Laptop",
      "price": 899,
      "quantity": 1
    },
    {
      "name": "Mouse",
      "price": 25,
      "quantity": 1
    }
  ],
  "total": 924,
  "status": "Shipped"
}`,
              correct: true,
              feedback:
                "The customer is a nested document and the products are an array of documents, so one read returns the whole order.",
            },
            {
              code: `{
  "orderId": 5001,
  "customerId": 1,
  "itemIds": [11, 12],
  "total": 924
}`,
              feedback:
                "The order status is missing, and the customer and product information must be fetched from somewhere else.",
            },
          ],
        },
      ],
    },
    {
      kind: "takeaways",
      items: [
        "MongoDB is a general-purpose document database that stores `BSON` documents.",
        "`mongod` is the server, `mongosh` and `Compass` are interfaces, and `PyMongo` is the Python driver.",
        "Nested documents and arrays keep related information in one document.",
        "You can run MongoDB yourself or use `MongoDB Atlas`.",
      ],
    },
    {
      kind: "quiz",
      questions: [
        {
          id: "introduction-to-mongodb-process",
          question: "Which component is the core database server process?",
          options: ["mongosh", "mongod", "PyMongo"],
          correctIndex: 1,
          explanation:
            "`mongod` is the server. `mongosh` is a command-line interface and PyMongo is a driver.",
        },
        {
          id: "introduction-to-mongodb-result",
          question:
            'A product was inserted with a nested `specifications` object. What does `db.products.findOne({name: "Laptop"})` return?',
          options: [
            "One document that includes the specifications.",
            "The product without the specifications, which need a second query.",
            "One row for each specification.",
          ],
          correctIndex: 0,
          explanation: "The specifications are stored inside the product document.",
        },
        {
          id: "introduction-to-mongodb-insert",
          question: "Which command adds one product to the `products` collection?",
          options: [
            'db.products.findOne({name: "Laptop"})',
            'db.insert.products("Laptop")',
            'db.products.insertOne({name: "Laptop", price: 899})',
          ],
          correctIndex: 2,
          explanation: "`insertOne` takes the document to add.",
        },
        {
          id: "introduction-to-mongodb-deploy",
          question:
            "A small team does not want to manage servers, upgrades or backups. Which option fits?",
          options: ["Self-managed MongoDB", "MongoDB Atlas", "WiredTiger"],
          correctIndex: 1,
          explanation: "Atlas is a managed service that handles much of the operational work.",
        },
        {
          id: "introduction-to-mongodb-design",
          question: "An order contains a varying number of products. How do you store them?",
          options: [
            "As an array of product documents.",
            "As fields named product1, product2 and so on.",
            "As one comma-separated string.",
          ],
          correctIndex: 0,
          explanation: "An array holds any number of items, and each item can have its own fields.",
        },
      ],
    },
  ],
};
