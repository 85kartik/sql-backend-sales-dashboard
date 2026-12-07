-- How much does a customer spend per order in each region?
-- Total each order first so orders with multiple lines count once in the average.
WITH order_totals AS (
  SELECT o.id, o.region, SUM(i.quantity::bigint * i.unit_price_cents) AS total
  FROM orders o JOIN order_items i ON i.order_id = o.id
  WHERE o.ordered_on BETWEEN $1 AND $2 AND ($3 = '' OR o.region = $3)
  GROUP BY o.id, o.region
)
SELECT region AS label, AVG(total) AS value, COUNT(*) AS orders
FROM order_totals
GROUP BY region
ORDER BY value DESC, label;
