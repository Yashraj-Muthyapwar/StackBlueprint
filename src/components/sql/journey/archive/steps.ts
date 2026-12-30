/**
 * What each demonstration is doing, and which part of its SQL is at work.
 *
 * A step runs from its start until the next one begins (the last runs to 1). The starts match the
 * timings in `motions.ts` and `world.ts`, so the cards are at rest whenever a step ends.
 * `scripts/sql/check-archive.mjs` checks that every fragment is in its query.
 */
export type Step = readonly [start: number, words: string, ...sql: string[]];

const each = (start: number, length: number, steps: [words: string, ...sql: string[]][]): Step[] =>
  steps.map((step, i) => [i ? start + length * i : 0, ...step]);

const ON = "ON customers.id = customer_id";
const FRAME = "ROWS BETWEEN 1 PRECEDING AND CURRENT ROW";
const RUNNING = "ROWS UNBOUNDED PRECEDING";
const VALID = "WHEN pg_input_is_valid(label, 'integer')";

const vault = (commit: boolean): Step[] => [
  [0, "Open a transaction. Helmet is 40 and Lamp is 25.", "BEGIN;"],
  [
    0.21,
    "Add 5 to both prices. The change is not final yet.",
    "UPDATE orders SET amount = amount + 5 WHERE id IN (101, 102);",
  ],
  commit
    ? [0.625, "COMMIT keeps both changes.", "COMMIT;"]
    : [0.625, "ROLLBACK undoes both changes together.", "ROLLBACK;"],
];

const steps: Step[][] = [
  [
    [
      0,
      "Take Ada’s card and the orders that carry her ID.",
      "FROM customers JOIN orders",
      "WHERE customers.id = 1",
    ],
    [0.64, "Her id 1 matches customer_id 1 on order 101.", "ON customers.id = orders.customer_id"],
    [
      0.785,
      "It also matches order 103, so Ada appears in two rows.",
      "ON customers.id = orders.customer_id",
      "SELECT name, orders.id, item",
    ],
  ],
  [
    [0, "id holds an integer. Here it is 3.", "id", "WHERE id = 3"],
    [0.345, "name holds text. Here it is Cleo.", "name"],
    [0.555, "city also holds text, but Cleo’s is missing, so it is NULL.", "city"],
  ],
  [
    [0, "Start with every order.", "FROM orders"],
    [0.25, "Remove the order that has no price.", "WHERE amount IS NOT NULL"],
    [
      0.42,
      "Show the item and amount, and put the highest price first.",
      "SELECT item, amount",
      "ORDER BY amount DESC, id",
    ],
    [0.74, "Keep the first two rows.", "LIMIT 2"],
  ],
  each(0.08, 0.148, [
    ["Helmet: 40 is over 30, so it is TRUE.", "WHERE amount > 30"],
    ["Lamp: 25 is not over 30, so it is FALSE.", "WHERE amount > 30"],
    ["Wheel: 90 is over 30, so it is TRUE.", "WHERE amount > 30"],
    ["Bell: 15 is not over 30, so it is FALSE.", "WHERE amount > 30"],
    ["Lock: the price is NULL, so the answer is UNKNOWN.", "WHERE amount > 30"],
    ["Pump: 25 is FALSE. Only the TRUE rows are returned.", "WHERE amount > 30", "SELECT item"],
  ]),
  [
    [0, "Take the orders that have a customer.", "FROM orders WHERE customer_id IS NOT NULL"],
    [0.2, "Stack the orders by customer ID.", "GROUP BY customer_id"],
    [0.642, "Count the orders in each stack.", "SELECT customer_id, count(*)"],
    [0.805, "Customer 3 has one order, so its stack is removed.", "HAVING count(*) >= 2"],
  ],
  each(0.08, 0.148, [
    ["Ada has ID 1. The Helmet order has ID 1. They match.", ON],
    ["Ada also matches the Wheel order, so she gets a second row.", ON],
    ["Ben has ID 2 and matches the Lamp order.", ON],
    ["Ben also matches the Lock order.", ON],
    ["Cleo has ID 3 and matches the Bell order.", ON],
    ["Dev has no order. LEFT JOIN keeps him and fills the item with NULL.", "LEFT JOIN orders"],
  ]),
  [
    [
      0,
      "The inner query runs first: five prices add up to 195. The NULL is skipped.",
      "(SELECT avg(amount) FROM orders)",
    ],
    [
      0.315,
      "The average is 39. Now the outer query reads the orders.",
      "SELECT item, amount FROM orders",
    ],
    [0.455, "Keep the orders over 39.", "WHERE amount >"],
  ],
  [
    [0, "Build the label and make it lowercase.", "lower('  ' || name || '/VIP  ')"],
    [0.3, "Remove the spaces at both ends.", "trim("],
    [0.52, "Split at the slash and take part 1.", "split_part(", "'/', 1)"],
    [0.74, "Make the first letter a capital.", "initcap("],
  ],
  [
    [
      0,
      "Pair the Helmet price, 40, with two divisors: 3 and 0.",
      "FROM orders CROSS JOIN (VALUES (3.0), (0.0)) d(n) WHERE id = 101",
    ],
    [
      0.28,
      "40 divided by 3, rounded to one decimal, is 13.3.",
      "round(amount / NULLIF(n, 0), 1) AS price",
    ],
    [0.49, "NULLIF turns the 0 into NULL, so the result is NULL and not an error.", "NULLIF(n, 0)"],
    [
      0.735,
      "13.3 is over 10. NULL compared with 10 is still NULL.",
      "amount / NULLIF(n, 0) > 10 AS over_ten",
    ],
  ],
  [
    [
      0,
      "Make one row for each day, even a day with no orders.",
      "generate_series(date '2026-03-01', date '2026-03-03', interval '1 day') day",
    ],
    [0.215, "Two orders belong to March 1.", "LEFT JOIN orders ON ordered_on = day"],
    [0.47, "Two orders belong to March 3.", "LEFT JOIN orders ON ordered_on = day"],
    [0.735, "March 2 has no order, so its count is 0.", "count(id)"],
  ],
  [
    [0, "Two labels, ‘104’ and ‘104x’, start as text.", "FROM (VALUES ('104'), ('104x')) t(label)"],
    [0.25, "‘104’ is a valid integer, so cast it.", VALID, "THEN label::integer"],
    [0.53, "‘104x’ is not valid. There is no ELSE, so the result is NULL.", VALID, "END"],
  ],
  vault(false),
  each(0.13, 0.2, [
    ["Order 101 has no row before it. The sum is 40.", "sum(amount)", FRAME],
    ["The frame holds 101 and 102: 40 + 25 = 65.", "sum(amount)", FRAME],
    ["The frame slides to 102 and 103: 25 + 90 = 115.", "sum(amount)", FRAME],
    ["The frame slides to 103 and 104: 90 + 15 = 105.", "sum(amount)", FRAME],
  ]),
  [
    [0, "Take the orders that have a price.", "FROM orders WHERE amount IS NOT NULL"],
    [0.2, "Put the highest price first. Lamp and Pump tie at 25.", "(ORDER BY amount DESC)"],
    [
      0.75,
      "The tie shares rank 3. After it, RANK skips to 5 and DENSE_RANK goes to 4.",
      "row_number()",
      "rank() OVER w",
      "dense_rank() OVER w",
    ],
  ],
  each(0.12, 0.145, [
    ["Order 101 starts the total at 40.", "sum(amount)", RUNNING],
    ["Add 25. The total is 65.", "sum(amount)", RUNNING],
    ["Add 90. The total is 155.", "sum(amount)", RUNNING],
    ["Add 15. The total is 170.", "sum(amount)", RUNNING],
    [
      "Order 105 has no price, so go to 106. Add 25. The total is 195.",
      "WHERE amount IS NOT NULL",
      "sum(amount)",
      RUNNING,
    ],
  ]),
  [
    [0, "Group by customer and item to keep the details.", "ROLLUP(customer_id, item)"],
    [0.455, "Drop the item to get a subtotal for each customer.", "ROLLUP(customer_id"],
    [0.705, "Drop the customer too, and one grand total is left.", "ROLLUP"],
  ],
  [
    [
      0,
      "Match each customer to their priced orders.",
      "FROM customers JOIN orders ON customers.id = customer_id WHERE amount IS NOT NULL",
    ],
    [
      0.54,
      "Add up the amounts for each customer.",
      "sum(amount) AS total",
      "GROUP BY customers.id, name",
    ],
    [0.76, "Deliver the totals, highest first.", "ORDER BY total DESC, customers.id"],
  ],
];

export const stepsFor = (index: number, commit: boolean) =>
  index === 11 ? vault(commit) : steps[index]!;

/** The step at work. A step still counts at the exact moment it ends, so a pause shows its words. */
export const stepAt = (list: readonly Step[], time: number) =>
  Math.max(0, list.filter(([start]) => start < time).length - 1);
