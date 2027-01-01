import { answer, query } from "./records";
import { withSamples } from "../samples";

function scene(name: string, sentence: string, sql: string, rows: string[][]) {
  return { name, sentence, sql, rows };
}
export const chapters = [
  scene(
    "The Storehouse",
    "Ada’s key links her card to both orders with customer ID 1.",
    query,
    answer,
  ),
  scene(
    "The Filing Counter",
    "Each field has a type, and Cleo’s missing city is NULL.",
    "SELECT id, name, city FROM customers WHERE id = 3;",
    [["3", "Cleo", "NULL"]],
  ),
  scene(
    "The Request Desk",
    "Keep priced orders, pick the item and amount, then take the two highest prices.",
    "SELECT item, amount FROM orders WHERE amount IS NOT NULL ORDER BY amount DESC, id LIMIT 2;",
    [
      ["Wheel", "90"],
      ["Helmet", "40"],
    ],
  ),
  scene(
    "The Gatehouse",
    "Only TRUE gets through, so both a low price and a missing price stay outside.",
    "SELECT item FROM orders WHERE amount > 30 ORDER BY id;",
    [["Helmet"], ["Wheel"]],
  ),
  scene(
    "The Sorting Hall",
    "Stack orders by customer, then keep only stacks with two or more cards.",
    "SELECT customer_id, count(*) FROM orders WHERE customer_id IS NOT NULL GROUP BY customer_id HAVING count(*) >= 2 ORDER BY customer_id;",
    [
      ["1", "2"],
      ["2", "2"],
    ],
  ),
  scene(
    "The Twin Bridges",
    "Match each customer to an order by ID and keep Dev even though he has no order.",
    "SELECT name, item FROM customers LEFT JOIN orders ON customers.id = customer_id ORDER BY customers.id, orders.id;",
    [
      ["Ada", "Helmet"],
      ["Ada", "Wheel"],
      ["Ben", "Lamp"],
      ["Ben", "Lock"],
      ["Cleo", "Bell"],
      ["Dev", "NULL"],
    ],
  ),
  scene(
    "The Inner Office",
    "Find the average price first, then return the orders above it.",
    "SELECT item, amount FROM orders WHERE amount > (SELECT avg(amount) FROM orders) ORDER BY id;",
    [
      ["Helmet", "40"],
      ["Wheel", "90"],
    ],
  ),
  scene(
    "The Letterpress",
    "Trim the label, take the name before the slash and use title case.",
    "SELECT initcap(split_part(trim(lower('  ' || name || '/VIP  ')), '/', 1)) FROM customers WHERE id = 1;",
    [["Ada"]],
  ),
  scene(
    "The Weigh House",
    "Divide each price by three, round it and compare it with 10, using NULL for a zero divisor.",
    "SELECT item, round(amount / NULLIF(n, 0), 1) AS price, amount / NULLIF(n, 0) > 10 AS over_ten FROM orders CROSS JOIN (VALUES (3.0), (0.0)) d(n) WHERE id = 101 ORDER BY n DESC;",
    [
      ["Helmet", "13.3", "true"],
      ["Helmet", "NULL", "NULL"],
    ],
  ),
  scene(
    "The Clock Tower",
    "Lay out the first three days of March and fill the missing day with a count of zero.",
    "SELECT to_char(day, 'Mon DD'), count(id) FROM generate_series(date '2026-03-01', date '2026-03-03', interval '1 day') day LEFT JOIN orders ON ordered_on = day GROUP BY day ORDER BY day;",
    [
      ["Mar 01", "2"],
      ["Mar 02", "0"],
      ["Mar 03", "2"],
    ],
  ),
  scene(
    "The Recasting Shop",
    "Cast a valid order ID to an integer and set bad input aside as NULL.",
    "SELECT label, CASE WHEN pg_input_is_valid(label, 'integer') THEN label::integer END FROM (VALUES ('104'), ('104x')) t(label) ORDER BY label;",
    [
      ["104", "104"],
      ["104x", "NULL"],
    ],
  ),
  scene(
    "The Vault",
    "ROLLBACK restores both prices together, while COMMIT keeps both changes.",
    "BEGIN; UPDATE orders SET amount = amount + 5 WHERE id IN (101, 102); ROLLBACK;",
    [
      ["101", "40"],
      ["102", "25"],
    ],
  ),
  scene(
    "The Sliding Lens",
    "Add each price to the one before it without removing any rows.",
    "SELECT id, sum(amount) OVER (ORDER BY id ROWS BETWEEN 1 PRECEDING AND CURRENT ROW) FROM orders WHERE id <= 104 ORDER BY id;",
    [
      ["101", "40"],
      ["102", "65"],
      ["103", "115"],
      ["104", "105"],
    ],
  ),
  scene(
    "The Podium Terrace",
    "Equal prices share a rank, but only RANK leaves a gap after a tie.",
    "SELECT item, row_number() OVER (ORDER BY amount DESC, id), rank() OVER w, dense_rank() OVER w FROM orders WHERE amount IS NOT NULL WINDOW w AS (ORDER BY amount DESC) ORDER BY amount DESC, id;",
    [
      ["Wheel", "1", "1", "1"],
      ["Helmet", "2", "2", "2"],
      ["Lamp", "3", "3", "3"],
      ["Pump", "4", "3", "3"],
      ["Bell", "5", "5", "4"],
    ],
  ),
  scene(
    "The Water Steps",
    "Each priced order raises the running total by its own amount.",
    "SELECT id, sum(amount) OVER (ORDER BY id ROWS UNBOUNDED PRECEDING) FROM orders WHERE amount IS NOT NULL ORDER BY id;",
    [
      ["101", "40"],
      ["102", "65"],
      ["103", "155"],
      ["104", "170"],
      ["106", "195"],
    ],
  ),
  scene(
    "The Atlas Dome",
    "ROLLUP keeps the details and adds a subtotal for each customer and a grand total.",
    "SELECT customer_id, item, sum(amount) FROM orders WHERE id <= 103 GROUP BY ROLLUP(customer_id, item) ORDER BY customer_id, item;",
    [
      ["1", "Helmet", "40"],
      ["1", "Wheel", "90"],
      ["1", "NULL", "130"],
      ["2", "Lamp", "25"],
      ["2", "NULL", "25"],
      ["NULL", "NULL", "155"],
    ],
  ),
  scene(
    "Grand Reading Room",
    "Match customers to their priced orders and deliver the totals from highest to lowest.",
    "SELECT name, sum(amount) AS total FROM customers JOIN orders ON customers.id = customer_id WHERE amount IS NOT NULL GROUP BY customers.id, name ORDER BY total DESC, customers.id;",
    [
      ["Ada", "130"],
      ["Ben", "25"],
      ["Cleo", "15"],
    ],
  ),
];
export const commitExample = {
  ...chapters[11]!,
  sql: chapters[11]!.sql.replace("ROLLBACK", "COMMIT"),
  rows: [
    ["101", "45"],
    ["102", "30"],
  ],
};
export const searches = [
  scene("One order", "Find Bell.", "SELECT id FROM orders WHERE id = 104;", [["104"]]),
  scene(
    "Most orders",
    "Find all priced orders over 10.",
    "SELECT id FROM orders WHERE amount > 10 ORDER BY id;",
    [["101"], ["102"], ["103"], ["104"], ["106"]],
  ),
];
export const finale = chapters[16]!;
export const finalQuery = withSamples(["customers", "orders"], finale.sql);
