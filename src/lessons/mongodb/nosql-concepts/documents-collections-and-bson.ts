import overviewImg from "@/images/mongodb/nosql-concepts/BSON_and_MongoDB_Data_Types.jpg";
import orderImg from "@/images/mongodb/nosql-concepts/BSON_Comparison_Sort_Order_and_Time_Types.jpg";
import catalogImg from "@/images/mongodb/nosql-concepts/Complete_BSON_Type_Catalog.jpg";
import undefinedImg from "@/images/mongodb/nosql-concepts/Migrating_Legacy_BSON_Undefined.jpg";
import ejsonImg from "@/images/mongodb/nosql-concepts/MongoDB_Extended_JSON_EJSON.jpg";
import type { MongoLesson } from "../types";

export const bsonAndDataTypes: MongoLesson = {
  title: "BSON and MongoDB data types",
  slug: "documents-collections-and-bson",
  subtitle: "How MongoDB stores the type of every value, and why it changes your results.",
  sections: [
    {
      kind: "prose",
      body: [
        "`BSON` (Binary JSON) is a binary serialization format that MongoDB uses to represent, store and transfer documents. It extends the JSON data model with additional data types and type information.",
      ],
    },
    {
      kind: "prose",
      heading: "1. WHY: Why BSON instead of JSON?",
      body: [
        "A database must understand not only the value of a field but also how to interpret and process that value.",
        "For example, an application must distinguish between a customer ID, a monetary value and a date. Incorrect data types can cause inaccurate calculations, unexpected query results and data quality issues.",
      ],
    },
    {
      kind: "image",
      src: overviewImg,
      alt: "Infographic on BSON: how JSON is encoded into a typed binary record, the parts of an ObjectId, the number types, common types, Date and Timestamp, and Extended JSON",
      caption: "BSON keeps the type of every value next to the value",
    },
    {
      kind: "prose",
      heading: "2. INTUITION: A labelled container",
      body: ["Imagine two containers labelled `100`."],
    },
    {
      kind: "list",
      items: ["The first contains the number `100`.", 'The second contains the text `"100"`.'],
    },
    {
      kind: "prose",
      body: [
        "Although their values look similar, their purposes are different. BSON stores type information so MongoDB knows how to process each value.",
      ],
    },
    {
      kind: "mongodb-visual",
      id: "labelled-containers",
      caption: "The same digits, two types, two different results",
    },
    {
      kind: "prose",
      heading: "3. HOW: BSON type system",
      body: [
        "### A. Data type selection",
        "MongoDB drivers `serialize` application objects into BSON before sending them to the server. When an application retrieves a document, the driver `deserializes` it into language-specific objects.",
        "Select data types based on their intended operations, required precision and expected range of values.",
      ],
    },
    {
      kind: "image",
      src: catalogImg,
      alt: "Table of all BSON types with their numeric IDs, $type aliases and purpose, grouped into numeric, structural, specialized, temporal, comparison and legacy types",
      caption: "Every BSON type with its ID and the alias that $type uses",
    },
    {
      kind: "callout",
      tone: "info",
      title: "Flexible does not mean untyped",
      body: "A flexible schema does not mean MongoDB has no data types. Each stored value has a BSON type, even when documents in the same collection have different structures.",
    },
    {
      kind: "prose",
      body: [
        "### B. BSON comparison and sort order",
        "MongoDB can store different data types in the same field across multiple documents. To sort these values consistently, MongoDB uses a predefined comparison order.",
      ],
    },
    {
      kind: "image",
      src: orderImg,
      alt: "Infographic comparing Date and Timestamp, then listing the 15 BSON comparison ranks from MinKey to MaxKey and the rules for objects, arrays, binary data and missing fields",
      caption: "The order MongoDB uses to compare values of different types",
    },
    {
      kind: "prose",
      body: [
        "**Mnemonic:** remember the BSON comparison order with this sentence.",
        "**My New Number System Organizes All Binary Objects Before Dating To Run JavaScript.**",
      ],
    },
    {
      kind: "table",
      caption: "BSON comparison order, lowest first",
      headers: ["Order", "Mnemonic word", "BSON type"],
      rows: [
        [1, "My", "MinKey"],
        [2, "New", "Null"],
        [3, "Number", "Numbers"],
        [4, "System", "Symbol / String"],
        [5, "Organizes", "Object"],
        [6, "All", "Array"],
        [7, "Binary", "BinData"],
        [8, "Objects", "ObjectId"],
        [9, "Before", "Boolean"],
        [10, "Dating", "Date"],
        [11, "To", "Timestamp"],
        [12, "Run", "Regular Expression"],
        [13, "JavaScript", "JavaScript Code, then Code with Scope"],
        [14, "(End)", "MaxKey"],
      ],
    },
    {
      kind: "prose",
      body: [
        "The mnemonic combines JavaScript Code and JavaScript Code with Scope into one word for easier recall. They have separate positions in the official comparison order.",
        "**Type bracketing:** query comparison operators such as `$gt` and `$lt` generally compare values within the corresponding BSON type bracket. Numeric types are treated as a common numeric category. Sorting and aggregation comparisons can compare different types.",
        "### C. Handling legacy BSON types",
        "Database upgrades can introduce compatibility issues when applications depend on deprecated data types.",
        "MongoDB 8.0 introduced a change in how equality comparisons against `null` handle legacy `undefined` values. Existing applications must account for this change.",
      ],
    },
    {
      kind: "image",
      src: undefinedImg,
      alt: "Infographic showing which documents match a null query before and after MongoDB 8.0, with two update commands that clean up undefined values and one temporary query rewrite",
      caption: "What changes in MongoDB 8.0, and three ways to handle old undefined values",
    },
    {
      kind: "prose",
      body: [
        "From a data engineering perspective, this is a data quality and backward compatibility problem. Identify affected records, define the expected representation, migrate the data and validate dependent queries.",
        "### D. Extended JSON (EJSON)",
        "Applications frequently exchange data through APIs, files and messaging systems that use JSON.",
        "`Extended JSON` provides a mechanism for representing BSON values in JSON-compatible text.",
      ],
    },
    {
      kind: "image",
      src: ejsonImg,
      alt: "Infographic comparing canonical and relaxed Extended JSON for ObjectId, Date and number types, with a mongosh round trip",
      caption: "Canonical and relaxed Extended JSON side by side",
    },
    {
      kind: "prose",
      body: [
        "Use **Canonical EJSON** when preserving data types is important, particularly in data migration and cross-system data exchange. Use **Relaxed EJSON** when readability is more important than exact type preservation.",
      ],
    },
    {
      kind: "prose",
      heading: "4. EXAMPLE: Retail product document",
      body: ["Consider an e-commerce application that stores product information."],
    },
    {
      kind: "code",
      language: "javascript",
      caption: "MongoDB: A typed product document",
      code: `{
    _id: ObjectId(),
    name: "Laptop",
    price: Decimal128("899.99"),
    stock: Int32(25),
    totalViews: Long("5000000000"),
    available: true,
    categories: ["Electronics", "Computers"],
    specifications: {
        ram: "16GB",
        storage: "512GB"
    },
    createdAt: new Date(),
    discontinuedAt: null
}`,
    },
    {
      kind: "prose",
      body: ["The application selects each type based on its business requirements:"],
    },
    {
      kind: "list",
      items: [
        "`price` requires decimal precision.",
        "`stock` represents a whole-number quantity.",
        "`totalViews` must support large values.",
        "`specifications` groups related attributes.",
        "`discontinuedAt` explicitly represents the absence of a discontinuation date.",
      ],
    },
    {
      kind: "mongodb-visual",
      id: "typed-document",
      caption: "Each value is stored with a type. Only some fields are shown.",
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
        ["Rich and expressive type system", "Additional type management"],
        ["Preservation of data types", "Conversion required for standard JSON systems"],
        ["Efficient machine processing", "Not directly human-readable"],
        [
          "Flexible document structures",
          "Risk of inconsistent field types without schema validation",
        ],
      ],
    },
    {
      kind: "callout",
      tone: "warn",
      title: "A wrong type hides data without an error",
      body: 'If one price is stored as the string `"199.99"`, the filter `{ price: { $gt: 10 } }` leaves it out and reports nothing.',
    },
    {
      kind: "callout",
      tone: "success",
      title: "Best practice",
      body: "Define consistent data types for business-critical fields, even when MongoDB does not require a fixed schema.",
    },
    {
      kind: "prose",
      heading: "6. PRACTICE: Identify inconsistent data types",
      body: [
        "**Objective:** understand how inconsistent data types can affect queries and sorting.",
        "Run these commands in `mongosh`, connected to your own cluster. They write only to a practice database named `stackblueprint_practice`.",
        "### Step 1: Insert sample data",
        "The first line after `use` clears `bsonPractice`, so you can run this step again.",
      ],
    },
    {
      kind: "code",
      language: "javascript",
      caption: "MongoDB: Insert five products",
      code: `use stackblueprint_practice
db.bsonPractice.drop()

db.bsonPractice.insertMany([
    { product: "Mouse", price: Int32(20) },
    { product: "Keyboard", price: Decimal128("49.99") },
    { product: "Monitor", price: "199.99" },
    { product: "Cable", price: null },
    { product: "Adapter" }
])`,
    },
    {
      kind: "prose",
      body: [
        "**Check:** the result has five inserted IDs.",
        "### Step 2: Identify the stored types",
      ],
    },
    {
      kind: "code",
      language: "javascript",
      caption: "MongoDB: Show the type of each price",
      code: `db.bsonPractice.aggregate([
    {
        $project: {
            _id: 0,
            product: 1,
            price: 1,
            priceType: { $type: "$price" }
        }
    }
])`,
    },
    {
      kind: "table",
      caption: "Expected types",
      headers: ["product", "price", "priceType"],
      rows: [
        ["Mouse", "20", "int"],
        ["Keyboard", "Decimal128('49.99')", "decimal"],
        ["Monitor", "'199.99'", "string"],
        ["Cable", "null", "null"],
        ["Adapter", "(no field)", "missing"],
      ],
    },
    {
      kind: "prose",
      body: [
        "The aggregation operator `$type` also identifies absent fields as `missing`.",
        "### Step 3: Compare sorting and filtering",
      ],
    },
    {
      kind: "code",
      language: "javascript",
      caption: "MongoDB: Sort by price",
      code: `db.bsonPractice.find().sort({ price: 1 })`,
    },
    {
      kind: "prose",
      body: [
        "**Check:** Cable and Adapter come first, in either order, because `null` and a missing field sort together. Then come Mouse, Keyboard and Monitor. The string `'199.99'` sorts after every number.",
      ],
    },
    {
      kind: "code",
      language: "javascript",
      caption: "MongoDB: Filter prices above 10",
      code: `db.bsonPractice.find({
    price: { $gt: 10 }
})`,
    },
    {
      kind: "prose",
      body: [
        "**Check:** only Mouse and Keyboard are returned. Monitor is left out because its price is a string.",
        "Observe the difference between sorting all stored values and filtering numeric values.",
        "This demonstrates why consistent data types are important in production databases and data engineering pipelines.",
        "### Reset",
      ],
    },
    {
      kind: "code",
      language: "javascript",
      caption: "MongoDB: Remove the practice data",
      code: `db.bsonPractice.drop()`,
    },
    {
      kind: "takeaways",
      items: [
        "BSON is the typed binary format that MongoDB uses to store and transfer documents.",
        "Choose a type by the operations, precision and range that a field needs.",
        "Query operators such as `$gt` compare within a type bracket, while sorting orders all types.",
        "`Canonical EJSON` preserves BSON types in JSON text. `Relaxed EJSON` is easier to read.",
        "Keep one type for each business-critical field.",
      ],
    },
    {
      kind: "quiz",
      questions: [
        {
          id: "documents-collections-and-bson-money",
          question: "A `price` field needs exact decimal arithmetic. Which type do you use?",
          options: ["Double", "Decimal128", "String"],
          correctIndex: 1,
          explanation:
            "`Decimal128` holds decimal values exactly. A Double is binary floating point and a String is not a number.",
        },
        {
          id: "documents-collections-and-bson-filter",
          question:
            'Three documents have `price` values `20`, `"30"` and `null`. How many does `find({ price: { $gt: 10 } })` return?',
          options: ["One", "Two", "Three"],
          correctIndex: 0,
          explanation: "Only the number `20` is in the numeric type bracket and above 10.",
        },
        {
          id: "documents-collections-and-bson-sort",
          question: "In an ascending sort, which value comes first?",
          options: ['The string `"5"`', "The number `100`", "`null`"],
          correctIndex: 2,
          explanation: "`null` sorts before numbers, and numbers sort before strings.",
        },
        {
          id: "documents-collections-and-bson-find-strings",
          question: "Which filter finds the documents that store `price` as text?",
          options: [
            '{ price: { $type: "string" } }',
            '{ price: "string" }',
            "{ price: { $gt: 0 } }",
          ],
          correctIndex: 0,
          explanation: "The `$type` operator matches on the stored BSON type.",
        },
        {
          id: "documents-collections-and-bson-ejson",
          question:
            "You move data between systems and a 64-bit integer must stay a 64-bit integer. Which format do you use?",
          options: ["Plain JSON", "Canonical EJSON", "Relaxed EJSON"],
          correctIndex: 1,
          explanation: "Canonical EJSON writes the type with the value, as `$numberLong`.",
        },
      ],
    },
  ],
};
