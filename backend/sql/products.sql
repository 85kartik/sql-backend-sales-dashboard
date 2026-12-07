-- Which products sell the most units, and at what price range?
-- Group by category and product so matching names in separate categories stay distinct.
SELECT i.product AS label, i.category, SUM(i.quantity) AS value,
  MIN(i.unit_price_cents) AS lowest, MAX(i.unit_price_cents) AS highest
FROM orders o JOIN order_items i ON i.order_id = o.id
WHERE o.ordered_on BETWEEN $1 AND $2 AND ($3 = '' OR o.region = $3)
GROUP BY i.category, i.product
ORDER BY value DESC, i.category, label;
