import { SAMPLES } from "../samples";

export const query =
  "SELECT name, orders.id, item FROM customers JOIN orders ON customers.id = orders.customer_id WHERE customers.id = 1 ORDER BY orders.id;";
const customers = SAMPLES.customers.rows;
const orders = SAMPLES.orders.rows;
const ada = customers[0];
const matches = orders.filter((row) => row[1] === ada[0]);
export const answer = matches.map((row) => [ada[1], row[0], row[2]]);
const customer = (row: (typeof customers)[number]) => ({
  title: row[1],
  key: "id  " + row[0],
  detail: row[2] ?? "NULL",
  order: false,
});
const order = (row: (typeof orders)[number]) => ({
  title: "#" + row[0],
  key: "customer_id  " + (row[1] ?? "NULL"),
  detail: row[2],
  order: true,
});
export const cards = [
  customer(ada),
  ...matches.map(order),
  customer(customers[2]),
  order(orders[1]),
  customer(customers[1]),
  order(orders[5]),
  order(orders[4]),
];
