-- Which categories meet the revenue target?
-- Sum line revenue in cents by category, then apply the target to each group.
SELECT i.category AS label, SUM(i.quantity::bigint * i.unit_price_cents) AS value
FROM orders o JOIN order_items i ON i.order_id = o.id
WHERE o.ordered_on BETWEEN $1 AND $2 AND ($3 = '' OR o.region = $3)
GROUP BY i.category
HAVING SUM(i.quantity::bigint * i.unit_price_cents) >= $4
ORDER BY value DESC, label;
