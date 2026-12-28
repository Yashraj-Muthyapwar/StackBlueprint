# StackBlueprint MongoDB track roadmap

## Where the track stands

The `/mongodb` track has three sections and 12 topic cards. Only **Introduction to NoSQL** has published lesson content. It gives learners a useful starting point: they follow a real Cycle Depot product from a relational row into a document, see fields vary across documents, and connect document shape to access patterns. The shared track layout, chapter layout, and progress controls already support the course.

The next step is to take the learner from that visual example to a real query on the same catalog. Today, two follow-up NoSQL lesson titles have no content, the other 11 topic cards are locked, and broad cards such as **Insert and Find Documents** leave array matching, projections, cursors, and counts without a clear place. Data modeling and Search also have no dedicated topic in the current track. Full Python integration belongs after learners can read shell queries and predict their results.

Keep the published lesson at `/mongodb/nosql-concepts/introduction-to-nosql` with its current completion ID. Keep a short comparison of database models in the introduction and defer a standalone CAP lesson to the advanced work on replica sets. Expand the track around what the learner can build at the end of each module.

## Associate Developer core

**Audience** assumes a developer new to MongoDB who can read basic Python. The goal is to design, query, and troubleshoot a small MongoDB-backed application and prepare for the Associate Developer exam. Use Atlas and Data Explorer for setup, `mongosh` for database operations, and PyMongo for application code. Python matches the existing StackBlueprint track. If you register for another language, replace Module 7 and the capstone driver code with that language's equivalents.

**Time** is approximately 30 hours over six weeks at five hours per week, including module assessments and a timed mock. Reassessment time depends on the diagnostic and module results.

| Module | Hours | What the learner produces |
| --- | ---: | --- |
| 1. Foundations and Atlas setup | 2.5 | A working Atlas connection and an inspected catalog document |
| 2. Insert and query documents | 4.5 | A catalog seed and a filtered, projected, sorted shortlist |
| 3. Replace, update, and delete documents | 5 | An inventory workflow with verified final state |
| 4. Data modeling and aggregation | 4 | An order model and a persisted sales report |
| 5. MongoDB Search | 2.5 | A product-description Search index and query |
| 6. Query indexes and explain plans | 3.5 | Before-and-after plans for real catalog queries |
| 7. Python integration with PyMongo | 4.5 | A tested Python data access layer with one shared client |
| 8. Capstone and exam rehearsal | 3.5 | A working Cycle Depot application and a timed mock review |

## Phase 1. Set up and work with documents

### Module 1. Foundations and Atlas setup (2.5 hours)

**Outcome** Read a BSON document, decide which document shapes can share a collection, and inspect a document in Atlas.

1.1 **Introduction to NoSQL.** Use the existing Cycle Depot lesson to connect document shape to application access patterns.

1.2 **Documents, collections, and BSON.** Compare document shapes with and without a stated validation rule. Identify BSON types, including `ObjectId`, dates, arrays, embedded documents, and numeric types. Distinguish BSON values from their JSON representation.

1.3 **Atlas and Data Explorer.** Set up a practice deployment, load the Atlas sample dataset, and find a specified document in a collection.

1.4 **Connect with `mongosh`.** Select a practice database, inspect a collection, and prepare the Cycle Depot fixture for later labs.

**Mastery check** Classify a set of BSON values, retrieve a specified Atlas sample document, and explain which supplied document shapes can share a collection under a stated validation rule.

### Module 2. Insert and query documents (4.5 hours)

**Outcome** Write filters and predict exactly which documents and fields a read returns.

2.1 **Insert one or many documents.** Check input shape, generated IDs, and returned metadata for `insertOne` and `insertMany`.

2.2 **Find documents with equality.** Use `findOne` and `find` with scalar equality and dot notation.

2.3 **Combine query conditions.** Use comparison operators, `$in`, and logical operators to express catalog filters.

2.4 **Match array fields.** Compare scalar matching, exact array equality, and `$elemMatch` against products with multiple variants.

2.5 **Control result shape and order.** Use projection, sort, and limit to return a deterministic top-N result.

2.6 **Consume a cursor and count matches.** Iterate or materialize a small cursor and use `countDocuments` with a filter.

**Mastery check** Seed a small catalog and return a specified product shortlist with the correct membership, order, fields, and count. Explain a case where two predicates match different array elements.

### Module 3. Replace, update, and delete documents (5 hours)

**Outcome** Predict both the result an operation returns and the document state it leaves behind.

3.1 **Replace a document.** Use `replaceOne` and identify which fields survive a full replacement.

3.2 **Update selected fields.** Apply `$set` to top-level and nested fields and interpret matched and modified counts.

3.3 **Insert on a missing match.** Select an upsert for a given filter, update, and expected inserted document.

3.4 **Update multiple matches.** Use `updateMany` and identify the scope of single-document atomicity.

3.5 **Find and modify atomically.** Read the guide's `findAndModify` scenarios with `findOneAndUpdate`. Predict the returned document and final state for explicitly ordered competing operations.

3.6 **Delete one or many documents.** Validate the filter against the fixture before choosing `deleteOne` or `deleteMany`.

**Mastery check** Apply a stock correction and an upsert to a disposable inventory fixture. Verify stored documents separately from write results and reason through a competing stock update.

## Phase 2. Model data, build reports, and tune queries

### Module 4. Data modeling and aggregation (4 hours)

**Outcome** Choose which relationships to embed and build a report whose output shape you can explain at each stage.

4.1 **Embed or reference by access pattern.** Embed order lines and purchase-time prices in orders. Reference catalog products for their current details. Explain the decision using read patterns, update frequency, and document growth. [MongoDB data modeling](https://www.mongodb.com/docs/manual/data-modeling/)

4.2 **Recognize modeling anti-patterns.** Diagnose unbounded arrays and duplication that makes updates difficult.

4.3 **Filter and group a pipeline.** Trace document counts and shapes through `$match` and `$group`.

4.4 **Join related data with `$lookup`.** Predict the joined array for records with zero, one, or multiple matches.

4.5 **Write a pipeline result with `$out`.** Predict what is stored in a disposable report collection and whether the operation returns result documents.

**Mastery check** Justify a proposed order model, then build and verify a sales summary with a lookup and a persisted output collection.

### Module 5. MongoDB Search (2.5 hours)

**Outcome** Define a Search index and run a matching text query with the intended index and field.

5.1 **Define a Search index.** Choose the indexed field and identify the appropriate index creation command.

5.2 **Query with `$search`.** Use Atlas sample movies for the guided example, then select the correct index, operator, and field for a product search.

**Mastery check** Search a product description fixture, verify expected matches, and diagnose a query that names the wrong index or field. [MongoDB Search Quick Start](https://www.mongodb.com/docs/search/tutorial/)

### Module 6. Query indexes and explain plans (3.5 hours)

**Outcome** Select an index for a real query and verify its use with an execution plan.

6.1 **Index a scalar equality filter.** Compare a collection scan and an indexed query using `explain`.

6.2 **Index an array field.** Select a multikey index for a query on an array and inspect the plan.

6.3 **Support a two-field sort.** Choose compound index keys and directions for a sort with no filter.

6.4 **Inventory and remove indexes.** Inspect the index list, count existing indexes, and evaluate write costs and the effect of dropping an index that supports a query.

**Mastery check** Compare plans for catalog filters and a two-field sort, identify scan and sort stages, and explain what changes if an index is removed.

## Phase 3. Build an application and prepare for the exam

### Module 7. Python integration with PyMongo (4.5 hours)

**Outcome** Build a Python data access layer that reuses its client and verifies writes, reads, and reports.

7.1 **Connect an application.** Explain the driver's role, parse the connection URI, and use `MongoClient` with credentials supplied through the environment.

7.2 **Reuse a connection pool.** Trace how repeated operations reuse connections and explain the benefits of a shared client.

7.3 **Insert and read from Python.** Use `insert_one`, `insert_many`, `find_one`, and `find`, including iteration over results.

7.4 **Update and delete from Python.** Select the correct one-document or many-document methods and check the result metadata.

7.5 **Run an aggregation pipeline from Python.** Translate a shell query into either a PyMongo filter document or an ordered list of pipeline stages, then verify the returned shape.

**Mastery check** Complete a Python catalog workflow with a shared client, one/many operations, and an aggregation. Use assertions for returned values and the resulting database state. [Create a MongoClient](https://www.mongodb.com/docs/languages/python/pymongo-driver/current/connect/mongoclient/) · [Connection pools](https://www.mongodb.com/docs/languages/python/pymongo-driver/current/connect/connection-options/connection-pools/)

### Module 8. Capstone and exam rehearsal (3.5 hours)

**Outcome** Demonstrate the complete workflow and identify which exam objectives need more practice.

8.1 **Finish the Cycle Depot capstone.** Assemble the catalog, inventory, and reporting work from earlier modules into a small Python application. Submit a resettable seed, tested data access functions, one working Search query, a report pipeline, and an explain-plan comparison.

8.2 **Rehearse under exam conditions.** Take a 53-question, 75-minute closed-book mock with single-answer and multiple-response items. Review errors by objective and revisit the corresponding lessons.

**Mastery check** Use the module rubric on the capstone and keep the mock score as a separate readiness measure. The supplied guide describes the exam format and states that MongoDB does not publish its passing percentage. [MongoDB University Python exam page](https://learn.mongodb.com/courses/mongodb-associate-developer-exam-python)

## Exam objective coverage

The weights and objective IDs come from the supplied *MongoDB Associate Developer Exam Guide*, pp. 4–7. The curriculum follows prerequisite order. CRUD accounts for 51% of the guide and spans querying, writes, Search, and aggregation.

| Exam domain | Weight | Guide objectives and roadmap lessons |
| --- | ---: | --- |
| 1. Overview and document model | 8% | 1.1–1.2 → lesson 1.2 |
| 2. CRUD | 51% | 2.1 → lesson 2.1. 2.2–2.7 → lessons 3.1–3.6. 2.8 → lesson 2.2. 2.9 and 2.12 → lesson 2.4. 2.10–2.11 and 2.13 → lesson 2.3. 2.14–2.15 → lesson 2.5. 2.16–2.17 → lesson 2.6. 2.18–2.19 → lessons 5.1–5.2. 2.20–2.22 → lessons 4.3–4.5. |
| 3. Indexes | 17% | 3.1 and 3.6 → lesson 6.1. 3.2 → lesson 6.2. 3.3 → lesson 6.3. 3.4–3.5 → lesson 6.4. |
| 4. Data modeling | 4% | 4.1–4.2 → lessons 4.1–4.2 |
| 5. Tools and tooling | 2% | 5.1 → lesson 1.3 |
| 6. Drivers | 18% | 6.1–6.3 → lesson 7.1. 6.4 → lesson 7.2. 6.5 and 6.8 → lesson 7.3. 6.6–6.7 → lesson 7.4. 6.9–6.10 → lesson 7.5. |

## How to publish the track

| Release | Course content | Ready when |
| --- | --- | --- |
| 1. First working catalog | Modules 1–2. Expand the existing NoSQL, Document Model, Atlas, Shell, Insert and Find, and Modifying Query Results cards into the first learning path. | A learner can go from the published introduction to a reproducible catalog query and complete the module check. |
| 2. Inventory and reporting | Modules 3–6. Expand Replace and Delete into the full writes module, add data modeling and Search, and build out the existing Aggregation and Indexes topics. | A learner can verify a write's effect, explain a model choice, produce a report, and show what changed in an index plan. |
| 3. Python and certification | Modules 7–8. Bring Connecting in Python, CRUD in Python, and Aggregation in Python into one sequence, followed by the capstone and mock. | A learner can run the complete workflow from a fresh fixture and map missed mock questions to specific lessons. |

- Seed a small, deterministic Cycle Depot catalog from the fields taught in the existing introduction. Label instructional extensions such as variants and embedded order lines, and use a larger fixture for plan comparisons when needed. Provide a reset path for exercises that write data.
- Use the existing shared chapter layout, progress bar, completion control, and previous/next navigation. Register each lesson and its exact path in the global roadmap and MongoDB content registry as it ships. The track index already reads the global roadmap. The current renderer supports the introduction's prose, tables, images, walkthrough, takeaways, and quiz. Add code examples to the renderer through a shared code component when the shell lessons need them.
- Run hands-on labs in `mongosh`, Atlas, and PyMongo against the teaching deployment. Before publishing, reproduce the stated inputs, outputs, and edge cases, and verify sidebar navigation and completion. The index lab should use captured plans from the seeded workload.

## Advanced follow-on

Add this path after the capstone. Each module extends the same application and stays outside the core study estimate and exam objective map.

| Module | Lessons in order | Project checkpoint |
| --- | --- | --- |
| A1. Schema evolution and checkout | 1. Schema validation. 2. Backfills for existing documents. 3. Multi-document transactions and retry behavior. | Introduce a new order field while preserving existing orders, then verify inventory and order state after a failed checkout. [Schema validation](https://www.mongodb.com/docs/manual/core/schema-validation/) |
| A2. Replication and query performance | 1. Replica sets, failover, and CAP. 2. Read and write concerns. 3. Query and aggregation performance. | Predict what a catalog read can observe during failover and document an optimization with before-and-after plan evidence. |
| A3. Change streams and scaling decisions | 1. Change streams and resuming consumption. 2. Sharding and shard-key selection. | Resume a catalog update consumer after interruption, then justify a shard-key candidate using the application's query and write patterns. |

## How to study and advance

- After the diagnostic, use the learner's answer to adjust review time. A learner who already understands document shape can move faster through the introduction and still demonstrate mastery in Module 1.
- Start each new lesson with an interview-style definition, then cover why, intuition, mechanics, worked example, trade-offs, and independent practice. Keep foundational exercises to about five to ten minutes, followed by Key Takeaways. Use a disposable Cycle Depot teaching fixture for project work and the Atlas sample dataset for Atlas tooling.
- Score each module out of 100. Concept questions are worth 30 points, implementation is worth 50, and scenario reasoning is worth 20. Keep solutions until after the attempt.
- **90–100** indicates strong mastery. **85–89** passes. **70–84** calls for targeted reassessment. **Below 70** calls for conceptual review before reassessment. Correct critical misconceptions at any score. Advance after a passing module assessment and an explicit request to continue.
- Track lessons covered, modules mastered, scores, weak objectives, reassessment results, and project progress in the learning conversation.

**Starting diagnostic** A store reads an order and its line items together, and also keeps a product catalog whose prices change. What would you embed in the order, what would you reference, and why?
