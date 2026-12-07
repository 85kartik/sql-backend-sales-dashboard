-- Which category and region combinations meet the revenue target?
-- Filter after computing revenue for each combination.
SELECT o.region, i.category, SUM(i.quantity::bigint * i.unit_price_cents) AS revenue,
  COUNT(DISTINCT o.id) AS orders
FROM orders o JOIN order_items i ON i.order_id = o.id
WHERE o.ordered_on BETWEEN $1 AND $2 AND ($3 = '' OR o.region = $3)
GROUP BY o.region, i.category
HAVING SUM(i.quantity::bigint * i.unit_price_cents) >= $4
ORDER BY revenue DESC, o.region, i.category;
