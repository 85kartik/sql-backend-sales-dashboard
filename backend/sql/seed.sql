BEGIN;

CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY,
  ordered_on DATE NOT NULL,
  region TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS order_items (
  order_id INTEGER NOT NULL REFERENCES orders(id),
  product TEXT NOT NULL,
  category TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price_cents INTEGER NOT NULL CHECK (unit_price_cents >= 0),
  PRIMARY KEY (order_id, product)
);

-- Generate repeatable orders across twelve months and four regions.
INSERT INTO orders (id, ordered_on, region)
SELECT n + 1, DATE '2025-01-01' + MAKE_INTERVAL(months => n / 12, days => n % 12 * 2),
  CASE n % 4 WHEN 0 THEN 'East' WHEN 1 THEN 'North' WHEN 2 THEN 'South' ELSE 'West' END
FROM GENERATE_SERIES(0, 143) AS numbers(n)
ON CONFLICT (id) DO NOTHING;

WITH products(product, category, price, slot) AS (
  VALUES ('Headphones', 'Electronics', 8900, 0), ('Monitor', 'Electronics', 24900, 1),
    ('Desk lamp', 'Home', 4500, 2), ('Office chair', 'Home', 17900, 3),
    ('Yoga mat', 'Fitness', 3200, 4), ('Dumbbells', 'Fitness', 6400, 5)
)
INSERT INTO order_items (order_id, product, category, quantity, unit_price_cents)
SELECT id, product, category, 1 + (id * 7 + slot) % (2 + EXTRACT(MONTH FROM ordered_on)::integer / 3), price
FROM orders JOIN products ON slot IN (id % 6, (id + id / 8 + 1) % 6)
WHERE id BETWEEN 1 AND 144
ON CONFLICT (order_id, product) DO NOTHING;

COMMIT;
