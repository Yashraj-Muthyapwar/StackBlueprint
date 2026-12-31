import overviewImg from "@/images/mongodb/nosql-concepts/Flexible_Schemas_Nested_Documents_and_Arrays.jpg";
import type { MongoLesson } from "../types";

export const flexibleSchemas: MongoLesson = {
  title: "Flexible schemas, nested documents and arrays",
  slug: "flexible-schemas-nested-documents-and-arrays",
  subtitle: "Different shapes in one collection, and how to query inside them.",
  sections: [
    {
      kind: "prose",
      body: [
        "MongoDB uses a `flexible schema` that allows documents within the same collection to have different fields, structures and data types.",
        "`Nested documents` and `arrays` allow related information to exist within a single document.",
      ],
    },
    {
      kind: "image",
      src: overviewImg,
      alt: "Infographic showing a products collection with a laptop and a T-shirt document that share some fields and differ in others, with a nested document, arrays, dot notation and an array index",
      caption: "Common fields, distinct fields, a nested document and arrays in one collection",
    },
    {
      kind: "prose",
      heading: "1. WHY: Why flexible schemas?",
      body: [
        "Application requirements change over time. New product categories, customer attributes and business requirements can introduce new fields.",
        "MongoDB allows applications to:",
      ],
    },
    {
      kind: "list",
      items: [
        "Introduce new fields without rewriting all existing documents.",
        "Store similar entities with different attributes.",
        "Represent hierarchical data naturally.",
        "Retrieve related information within a single document.",
      ],
    },
    {
      kind: "prose",
      heading: "2. INTUITION: A personal folder",
      body: [
        "Imagine a folder that contains employee profiles.",
        "Every profile has a name and employee ID. However, a developer's profile contains programming skills, while a salesperson's profile contains sales targets.",
        "Each profile follows a common purpose but contains different information.",
      ],
    },
    {
      kind: "mongodb-visual",
      id: "employee-folder",
      caption: "Shared fields in blue, role-specific fields in green",
    },
    {
      kind: "prose",
      heading: "3. HOW: Flexible document structures",
      body: [
        "### A. Flexible schema",
        "Documents with different structures can coexist within a collection. This approach is known as `polymorphic data modeling`.",
      ],
    },
    {
      kind: "table",
      caption: "Products collection: same collection, different document structures",
      headers: ["Product", "Common attributes", "Category-specific attributes"],
      rows: [
        ["Laptop", 'name: "Laptop", category: "Electronics"', 'ram: "16GB", storage: "512GB"'],
        ["T-shirt", 'name: "T-shirt", category: "Clothing"', 'size: "L", material: "Cotton"'],
      ],
    },
    {
      kind: "prose",
      body: [
        "### B. Nested documents",
        "A nested document (embedded document) groups related attributes inside a parent document.",
      ],
    },
    {
      kind: "code",
      language: "javascript",
      caption: "MongoDB: A nested document",
      code: `{
    name: "StackBlueprint",
    address: {
        city: "BluePort",
        state: "Stack State",
        zipCode: "00000"
    }
}`,
    },
    {
      kind: "prose",
      body: ["Use `dot notation` to access an individual nested field."],
    },
    {
      kind: "code",
      language: "javascript",
      caption: "MongoDB: Query a nested field",
      code: `db.customers.find({
    "address.city": "BluePort"
})`,
    },
    {
      kind: "prose",
      body: [
        "### C. Arrays",
        "An array stores an ordered collection of values within a field. It can contain primitive values, documents or other arrays.",
      ],
    },
    {
      kind: "code",
      language: "javascript",
      caption: "MongoDB: Arrays of values and of documents",
      code: `{
    name: "StackBlueprint",
    skills: ["Python", "SQL", "MongoDB"],
    addresses: [
        { type: "Home", city: "BluePort" },
        { type: "Work", city: "DataPort" }
    ]
}`,
    },
    {
      kind: "prose",
      body: ["Query an array element:"],
    },
    {
      kind: "code",
      language: "javascript",
      caption: "MongoDB: Match any element",
      code: `db.customers.find({
    skills: "Python"
})`,
    },
    {
      kind: "prose",
      body: ["Access an element by its zero-based position:"],
    },
    {
      kind: "code",
      language: "javascript",
      caption: "MongoDB: Match the first element",
      code: `db.customers.find({
    "skills.0": "Python"
})`,
    },
    {
      kind: "prose",
      body: [
        "### D. Querying arrays of documents",
        "Use `$elemMatch` when multiple conditions must apply to the same array element.",
      ],
    },
    {
      kind: "code",
      language: "javascript",
      caption: "MongoDB: One element must match both conditions",
      code: `db.customers.find({
    addresses: {
        $elemMatch: {
            type: "Home",
            city: "BluePort"
        }
    }
})`,
    },
    {
      kind: "prose",
      body: [
        "Without `$elemMatch`, separate conditions on array fields may match different elements.",
      ],
    },
    {
      kind: "mongodb-visual",
      id: "elem-match",
      caption: "Ask the same question both ways and get different answers",
    },
    {
      kind: "prose",
      body: [
        "### E. Schema validation",
        "A flexible schema does not mean an uncontrolled schema.",
        "MongoDB supports `validation rules` to enforce required fields, allowed data types and value ranges while permitting other fields to vary.",
      ],
    },
    {
      kind: "prose",
      heading: "4. EXAMPLE: E-commerce order",
      body: [],
    },
    {
      kind: "code",
      language: "javascript",
      caption: "MongoDB: An order document",
      code: `{
    orderId: "ORD101",
    customer: {
        name: "StackBlueprint",
        email: "stackblueprint@example.com"
    },
    items: [
        { product: "Laptop", quantity: 1 },
        { product: "Mouse", quantity: 2 }
    ],
    status: "Delivered"
}`,
    },
    {
      kind: "table",
      caption: "What each field does",
      headers: ["Field", "Structure", "Purpose"],
      rows: [
        ["orderId", "String", "Order identifier"],
        ["customer", "Nested document", "Group customer details"],
        ["items", "Array of documents", "Store multiple order items"],
        ["status", "String", "Track order status"],
      ],
    },
    {
      kind: "prose",
      body: [
        "The application can retrieve the order and its embedded information in one document read.",
      ],
    },
    {
      kind: "mongodb-visual",
      id: "order-read",
      caption: "Only some fields of the order are shown",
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
        ["Easy schema evolution", "Inconsistent structures without validation"],
        ["Natural hierarchical representation", "Complex queries for deeply nested data"],
        ["Fewer separate reads for related data", "Potential data duplication"],
        [
          "Supports atomic single-document updates",
          "Unbounded arrays can exceed the 16 MiB document limit",
        ],
      ],
    },
    {
      kind: "callout",
      tone: "warn",
      title: "Watch arrays that never stop growing",
      body: "An array that gains an entry for every event makes the document larger each time, up to the `16 MiB` limit. Keep such data in its own collection.",
    },
    {
      kind: "callout",
      tone: "success",
      title: "Design principle",
      body: "Store data together when the application frequently accesses it together. Do not embed every relationship by default.",
    },
    {
      kind: "prose",
      heading: "6. PRACTICE: Build a flexible product collection",
      body: [
        "Run these commands in `mongosh`, connected to your own cluster. They write only to a practice database named `stackblueprint_practice`.",
        "### Step 1: Insert products with different structures",
        "The first line after `use` clears `flexibleProducts`, so you can run this step again.",
      ],
    },
    {
      kind: "code",
      language: "javascript",
      caption: "MongoDB: Insert two different products",
      code: `use stackblueprint_practice
db.flexibleProducts.drop()

db.flexibleProducts.insertMany([
    {
        name: "Smartphone",
        category: "Electronics",
        specs: { ram: "8GB", storage: "128GB" },
        colors: ["Black", "Silver"]
    },
    {
        name: "Running Shoes",
        category: "Footwear",
        sizes: [8, 9, 10],
        colors: ["White", "Blue"]
    }
])`,
    },
    {
      kind: "prose",
      body: ["**Check:** the result has two inserted IDs.", "### Step 2: Query nested fields"],
    },
    {
      kind: "code",
      language: "javascript",
      caption: "MongoDB: Query inside specs",
      code: `db.flexibleProducts.find({
    "specs.ram": "8GB"
})`,
    },
    {
      kind: "prose",
      body: ["**Check:** only Smartphone is returned.", "### Step 3: Query array values"],
    },
    {
      kind: "code",
      language: "javascript",
      caption: "MongoDB: Find a size",
      code: `db.flexibleProducts.find({
    sizes: 9
})`,
    },
    {
      kind: "prose",
      body: [
        "**Check:** only Running Shoes is returned.",
        "### Step 4: Experiment with schema evolution",
        "Insert another product with a new field such as `warranty`. Observe how it coexists with the existing documents.",
      ],
    },
    {
      kind: "code",
      language: "javascript",
      caption: "MongoDB: One way to do it",
      code: `db.flexibleProducts.insertOne({
    name: "Headphones",
    category: "Electronics",
    warranty: "1 year"
})

db.flexibleProducts.find()`,
    },
    {
      kind: "prose",
      body: [
        "**Check:** `find()` returns three products. Only Headphones has `warranty`, and the other two did not change.",
        "### Reset",
      ],
    },
    {
      kind: "code",
      language: "javascript",
      caption: "MongoDB: Remove the practice data",
      code: `db.flexibleProducts.drop()`,
    },
    {
      kind: "takeaways",
      items: [
        "Documents in one collection can have different fields, structures and types.",
        "Use `dot notation` to query nested fields and array positions.",
        "Use `$elemMatch` when one array element must meet every condition.",
        "`Validation rules` keep required fields and types consistent.",
        "Embed data that is read together, and keep arrays bounded.",
      ],
    },
    {
      kind: "quiz",
      questions: [
        {
          id: "flexible-schemas-nested-documents-and-arrays-new-field",
          question:
            "One new product needs a `warranty` field. What must you do to the old documents?",
          options: [
            "Add `warranty` to every one of them first.",
            "Nothing. They can stay without the field.",
            "Move them to a new collection.",
          ],
          correctIndex: 1,
          explanation: "Documents in one collection do not need the same fields.",
        },
        {
          id: "flexible-schemas-nested-documents-and-arrays-dot",
          question: 'Which filter finds customers whose nested `address.city` is "BluePort"?',
          options: [
            '{ "address.city": "BluePort" }',
            '{ address: "BluePort" }',
            '{ city: "BluePort" }',
          ],
          correctIndex: 0,
          explanation: "Dot notation reaches a field inside a nested document.",
        },
        {
          id: "flexible-schemas-nested-documents-and-arrays-elem",
          question:
            'A customer has a Home address in BluePort and a Work address in DataPort. What does `{ "addresses.type": "Home", "addresses.city": "DataPort" }` do?',
          options: [
            "Returns nothing, because no address is both.",
            "Raises an error.",
            "Returns the customer, because different elements satisfy each condition.",
          ],
          correctIndex: 2,
          explanation: "Use `$elemMatch` when one element must satisfy both.",
        },
        {
          id: "flexible-schemas-nested-documents-and-arrays-index",
          question: 'What does `{ "skills.0": "Python" }` match?',
          options: [
            "Documents with Python anywhere in `skills`.",
            "Documents whose first skill is Python.",
            "Documents with no skills.",
          ],
          correctIndex: 1,
          explanation: "Array positions start at zero.",
        },
        {
          id: "flexible-schemas-nested-documents-and-arrays-design",
          question: "A sensor sends a reading every second, forever. Where should the readings go?",
          options: [
            "In a separate collection, not in one growing array.",
            "In an array inside the sensor document.",
            "In new fields named reading1, reading2 and so on.",
          ],
          correctIndex: 0,
          explanation: "An unbounded array can exceed the 16 MiB document limit.",
        },
      ],
    },
  ],
};
