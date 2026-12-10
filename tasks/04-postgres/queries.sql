-- Query 1: All orders for a given customer with total order value, newest first.
-- Replace :customer_id with the target customer id (or use a bound parameter).

SELECT
  o.id AS order_id,
  o.status,
  o.created_at,
  COALESCE(SUM(oi.qty * oi.unit_price), 0) AS total_order_value
FROM orders o
LEFT JOIN order_items oi ON oi.order_id = o.id
WHERE o.customer_id = :customer_id
GROUP BY o.id, o.status, o.created_at
ORDER BY o.created_at DESC;


-- Query 2: Top 5 best-selling products by total qty sold across paid orders.

SELECT
  p.id AS product_id,
  p.name,
  SUM(oi.qty) AS total_qty_sold
FROM order_items oi
JOIN orders o ON o.id = oi.order_id
JOIN products p ON p.id = oi.product_id
WHERE o.status = 'paid'
GROUP BY p.id, p.name
ORDER BY total_qty_sold DESC
LIMIT 5;


-- Query 3: Customers who have never placed an order.

SELECT
  c.id,
  c.email,
  c.name,
  c.created_at
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.id IS NULL;

-- Equivalent alternative using NOT EXISTS:
-- SELECT c.id, c.email, c.name, c.created_at
-- FROM customers c
-- WHERE NOT EXISTS (
--   SELECT 1 FROM orders o WHERE o.customer_id = c.id
-- );
