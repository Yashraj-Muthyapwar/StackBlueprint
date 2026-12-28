import type { MongoLesson } from "./nosql-concepts-content";

// Teaching references: supplied CRUD slides on the client/server boundary and
// equality filters, and the current Atlas Free cluster, sample data, and filter docs.
export const atlasAndDataExplorer: MongoLesson = {
  slug: "atlas-and-data-explorer",
  title: "Atlas and Data Explorer",
  subtitle: "Load a sample database and verify your first query in the browser.",
  sections: [
    {
      kind: "prose",
      body: [
        "`MongoDB Atlas` is a managed service that runs MongoDB deployments. Its `Data Explorer` is a browser interface for opening collections, applying filters, and inspecting documents. In this lesson you will query a real sample database using an Atlas Free cluster.",
      ],
    },
    {
      kind: "prose",
      heading: "1. WHY: Test a query against actual data",
      body: [
        "A written example can show the shape of a filter. Running it against a live collection gives you evidence that the field names, value types, and result match what you intended. The Atlas movie sample gives everyone the same known document to look for.",
      ],
    },
    {
      kind: "prose",
      heading: "2. INTUITION: The browser is the workbench",
      body: [
        "Think of Data Explorer as the workbench where you write a request and read the result. The cluster stores the documents and processes the query. You choose where to search by opening one database and one collection in the browser.",
      ],
    },
    {
      kind: "prose",
      heading: "3. HOW: Locate the sample collection",
      body: [
        "Sign in to `cloud.mongodb.com` and open a practice project. On its overview page, choose **Create** and select the Free cluster option (`M0`). If the practice project already has a Free cluster, use it. Wait until the cluster is ready.",
        "From **Clusters**, open the cluster's actions menu and choose **Load Sample Dataset**. Select `sample_mflix` and confirm. Loading sample data requires the **Project Owner** role. If the sample is already loaded, go straight to **Data Explorer** and open the `movies` collection under `sample_mflix`. Use its **Documents** view.",
      ],
    },
    {
      kind: "prose",
      heading: "4. EXAMPLE: Find the 1903 film",
      body: [
        "Paste the filter below into the **Filter** field and apply it. The two fields require the same document to match both the title and release year. Open the result and check for `The Great Train Robbery` and `year: 1903`. MongoDB's documented sample record has the `ObjectId` shown in the practice task.",
      ],
    },
    {
      kind: "code",
      caption: "Atlas Data Explorer filter",
      code: '{ "title": "The Great Train Robbery", "year": 1903 }',
    },
    {
      kind: "prose",
      heading: "5. TRADE-OFFS: Use the right tool for the job",
      body: [
        "Data Explorer is useful when you want to inspect a document and adjust a filter quickly. For a query you plan to run repeatedly or include in application tests, save it in a script and run it through a shell or driver. If the sample collection does not appear yet, check the selected project and cluster, then confirm the data load finished.",
      ],
    },
    {
      kind: "prose",
      heading: "6. PRACTICE: Find the same film by its ID",
      body: [
        "Replace your title and year filter with the ID filter below. Record the result count and verify the title and year. Next, keep the same digits but replace the `ObjectId(...)` value with a plain quoted string. Compare the result counts and explain the difference using the types from the previous lesson.",
      ],
    },
    {
      kind: "code",
      caption: "Atlas Data Explorer filter using ObjectId",
      code: '{ "_id": ObjectId("573a1390f29313caabcd42e8") }',
    },
    {
      kind: "callout",
      tone: "info",
      title: "Conclusion",
      body: "Use Data Explorer to check a filter against real documents. Save a working filter in a script when you need to run it repeatedly.",
    },
    {
      kind: "callout",
      tone: "warn",
      title: "Common mistake: Pasting an ObjectId as plain text",
      body: "When a document stores an `ObjectId` in `_id`, use `ObjectId(...)` in the filter. Quoting the same digits as a plain string changes the value's type and the filter will miss that document.",
    },
    {
      kind: "takeaways",
      items: [
        "Atlas hosts the database. Data Explorer sends requests to it from your browser.",
        "Check the cluster, database, and collection before you interpret a result.",
        "A filter must use the right field names and value types, including `ObjectId` when that is the stored type.",
      ],
    },
    {
      kind: "quiz",
      questions: [
        {
          id: "mongo-atlas-sample-location",
          question: "Where do you open the sample movie documents in Data Explorer?",
          options: [
            "The sample_mflix database, in the movies collection.",
            "The movies database, in the sample_mflix collection.",
            "The project overview, in the cluster actions menu.",
          ],
          correctIndex: 0,
          explanation: "Data Explorer lists the sample_mflix database, and its movies collection contains the movie records.",
        },
        {
          id: "mongo-atlas-filter-fields",
          question: "What must a document match when your filter contains both title and year?",
          options: ["Either field.", "Both fields.", "Only the first field."],
          correctIndex: 1,
          explanation: "Both equality conditions apply to the same document.",
        },
        {
          id: "mongo-atlas-filter-id-type",
          question: "You replace the movie's ObjectId value in the _id filter with a string of the same digits. What happens to that movie?",
          options: [
            "It still matches because the digits are identical.",
            "It matches if you sort the results by title.",
            "It no longer matches because the stored ID has a different type.",
          ],
          correctIndex: 2,
          explanation: "The stored value is an ObjectId. A string with the same characters does not equal that ObjectId.",
        },
      ],
    },
  ],
};
