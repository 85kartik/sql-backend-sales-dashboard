-- How do revenue and order volume change month to month?
-- Group by year and month so the same month in different years stays distinct.
SELECT TO_CHAR(o.ordered_on, 'YYYY-MM') AS label, SUM(i.quantity::bigint * i.unit_price_cents) AS value,
  COUNT(DISTINCT o.id) AS orders
FROM orders o JOIN order_items i ON i.order_id = o.id
WHERE o.ordered_on BETWEEN $1 AND $2 AND ($3 = '' OR o.region = $3)
GROUP BY label
ORDER BY label;
