import introImg from "@/images/mongodb/nosql-concepts/Introduction_to_NoSQL_Databases.jpg";
import type { MongoLesson } from "../types";

export const introductionToNoSQL: MongoLesson = {
  title: "Introduction to NoSQL databases",
  slug: "introduction-to-nosql",
  subtitle: "What NoSQL means, why it exists and how MongoDB stores documents.",
  sections: [
    {
      kind: "prose",
      body: [
        "`NoSQL` (Not Only SQL) refers to non-relational databases that use alternative data models, such as documents, key-value pairs, wide columns and graphs, instead of primarily using relational tables.",
        "`MongoDB` is a **document-oriented NoSQL database** that stores data as `BSON` documents.",
      ],
    },
    {
      kind: "image",
      src: introImg,
      alt: "Infographic showing the four NoSQL models, a relational product model beside a MongoDB products collection, and the path from application to driver, MongoDB and storage engine",
      caption: "Relational tables and MongoDB documents for the same products",
    },
    {
      kind: "prose",
      heading: "1. WHY: Why does NoSQL exist?",
      body: ["NoSQL databases address common application requirements:"],
    },
    {
      kind: "list",
      items: [
        "**Flexible schemas:** Support data with different attributes.",
        "**Scalability:** Distribute data across multiple servers.",
        "**Performance:** Optimize specific data access patterns.",
        "**Complex structures:** Store nested objects and arrays naturally in document databases.",
      ],
    },
    {
      kind: "prose",
      heading: "2. INTUITION: Forms and folders",
      body: [
        "**Relational database:** Standardized forms with predefined fields.",
        "**Document database:** Documents that can have different fields and structures.",
      ],
    },
    {
      kind: "mongodb-visual",
      id: "forms-and-folders",
      caption: "Standard forms match table rows. Personal folders match documents.",
    },
    {
      kind: "prose",
      heading: "3. HOW: How does MongoDB work?",
      body: [
        "**Step 1:** The application creates a data object.",
        "**Step 2:** The `driver` converts the object into `BSON`.",
        "**Step 3:** MongoDB processes the request.",
        "**Step 4:** The `storage engine` stores or retrieves the data.",
      ],
    },
    {
      kind: "prose",
      heading: "4. EXAMPLE: An e-commerce product collection",
      body: ["Consider an e-commerce product collection."],
    },
    {
      kind: "code",
      language: "json",
      caption: "Document 1: Electronics",
      code: `{
    "name": "Smartphone",
    "price": 699,
    "ram": "8 GB"
}`,
    },
    {
      kind: "code",
      language: "json",
      caption: "Document 2: Clothing",
      code: `{
    "name": "T-shirt",
    "price": 25,
    "size": "L",
    "color": "Black"
}`,
    },
    {
      kind: "prose",
      body: [
        "Both documents can exist in the same `collection`, even though they have different fields.",
      ],
    },
    {
      kind: "mongodb-visual",
      id: "shared-collection",
      caption: "Both products live in one collection with different fields",
    },
    { kind: "prose", heading: "5. TRADE-OFFS: Relational or document", body: [] },
    {
      kind: "table",
      headers: ["Feature", "Relational (PostgreSQL)", "Document (MongoDB)"],
      rows: [
        ["Storage model", "Rows and tables", "Documents"],
        ["Schema", "Typically predefined", "Flexible by default"],
        ["Relationships", "Joins", "Embedding or references"],
        ["Data duplication", "Typically minimized", "Sometimes intentional"],
        ["ACID transactions", "Supported", "Supported"],
      ],
    },
    {
      kind: "callout",
      tone: "warn",
      title: "Important",
      body: "A flexible schema does not mean a schema-free database. MongoDB supports `schema validation` to enforce data structure.",
    },
    {
      kind: "prose",
      heading: "6. PRACTICE: Hands-on learning",
      body: [
        "Design a `vehicles` collection with three JSON documents. Each document must also contain a name and price.",
        "For each vehicle, select the correct document. Observe how documents can share common fields while containing different vehicle-specific fields.",
      ],
    },
    {
      kind: "mongodb-choice-practice",
      summary:
        "All three documents share name and price. Each one adds only the fields that apply to its vehicle.",
      tasks: [
        {
          title: "Car",
          requirement: "A car needs a name, price, number of doors and fuel type.",
          options: [
            {
              code: `{
  "name": "City Car",
  "price": 18500,
  "doors": 5
}`,
              feedback: "The fuel type is missing.",
            },
            {
              code: `{
  "name": "City Car",
  "price": 18500,
  "doors": 5,
  "fuelType": "Petrol"
}`,
              correct: true,
              feedback: "It has the shared fields and both car fields.",
            },
            {
              code: `{
  "name": "City Car",
  "doors": 5,
  "fuelType": "Petrol"
}`,
              feedback: "Every vehicle also needs a price.",
            },
          ],
        },
        {
          title: "Motorcycle",
          requirement: "A motorcycle needs a name, price and engine capacity.",
          options: [
            {
              code: `{
  "name": "Street 300",
  "price": 5200,
  "engineCc": 300
}`,
              correct: true,
              feedback: "It holds only the fields that apply to a motorcycle.",
            },
            {
              code: `{
  "name": "Street 300",
  "price": 5200,
  "doors": 0,
  "engineCc": 300
}`,
              feedback: "A motorcycle has no doors. A document does not need the car's fields.",
            },
            {
              code: `{
  "name": "Street 300",
  "price": 5200
}`,
              feedback: "The engine capacity is missing.",
            },
          ],
        },
        {
          title: "Electric car",
          requirement: "An electric car needs a name, price, battery capacity and driving range.",
          options: [
            {
              code: `{
  "name": "Volt Sedan",
  "price": 39000,
  "engineCc": 300
}`,
              feedback:
                "Engine capacity belongs to the motorcycle. The battery capacity and driving range are missing.",
            },
            {
              code: `{
  "name": "Volt Sedan",
  "batteryKwh": 60,
  "rangeKm": 420
}`,
              feedback: "Every vehicle also needs a price.",
            },
            {
              code: `{
  "name": "Volt Sedan",
  "price": 39000,
  "batteryKwh": 60,
  "rangeKm": 420
}`,
              correct: true,
              feedback: "It has the shared fields and both electric car fields.",
            },
          ],
        },
      ],
    },
    {
      kind: "takeaways",
      items: [
        "`NoSQL` provides alternative data models for different application requirements.",
        "MongoDB uses a flexible document model to represent data naturally.",
      ],
    },
    {
      kind: "quiz",
      questions: [
        {
          id: "introduction-to-nosql-meaning",
          question: "Which statement describes NoSQL databases?",
          options: [
            "They use data models such as documents, key-value pairs, wide columns and graphs.",
            "They are databases that never support transactions.",
            "They are relational databases with a different query syntax.",
          ],
          correctIndex: 0,
          explanation:
            "NoSQL covers several non-relational data models. Transaction support depends on the database, and MongoDB supports ACID transactions.",
        },
        {
          id: "introduction-to-nosql-driver",
          question:
            "An application creates a data object and sends it to MongoDB. What converts the object into BSON?",
          options: ["The storage engine", "The driver", "The collection"],
          correctIndex: 1,
          explanation:
            "The driver converts the object into BSON before MongoDB processes the request.",
        },
        {
          id: "introduction-to-nosql-fields",
          question:
            "A `products` collection holds a phone with a `ram` field and a shirt with a `size` field. What is true?",
          options: [
            "MongoDB needs one collection for each set of fields.",
            "The shirt must also have a `ram` field.",
            "Both documents can exist in the same collection.",
          ],
          correctIndex: 2,
          explanation:
            "Documents in one collection can have different fields, subject to any validation rules you set.",
        },
        {
          id: "introduction-to-nosql-validation",
          question:
            "Every product must have a price. A teammate says MongoDB cannot enforce this because its schema is flexible. What do you use?",
          options: ["Schema validation", "A join", "A second collection for each product"],
          correctIndex: 0,
          explanation:
            "A flexible schema does not mean a schema-free database. Schema validation enforces data structure.",
        },
        {
          id: "introduction-to-nosql-vehicles",
          question:
            "You store a car, a motorcycle and an electric car in one `vehicles` collection. Which design is correct?",
          options: [
            "Give every document every possible field with an empty value.",
            "Put `name` and `price` in every document and add the fields that apply to each vehicle.",
            "Store only the fields that all three vehicles share.",
          ],
          correctIndex: 1,
          explanation:
            "The documents share common fields and keep their own vehicle-specific fields.",
        },
      ],
    },
  ],
};
