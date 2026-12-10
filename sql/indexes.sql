-- Recommended indexes for the e-commerce schema

-- Speeds up "orders for a customer" lookups and date-sorted listing (Query 1).
-- customer_id is the filter; created_at supports ORDER BY without an extra sort
-- when the planner can use an index scan.
CREATE INDEX idx_orders_customer_created_at
  ON orders (customer_id, created_at DESC);

-- Speeds up filtering paid (or other status) orders (Query 2).
-- Useful whenever reports or dashboards filter by status.
CREATE INDEX idx_orders_status
  ON orders (status);

-- Speeds up joining order_items -> orders and aggregating per order (Query 1).
CREATE INDEX idx_order_items_order_id
  ON order_items (order_id);

-- Speeds up joining order_items -> products and grouping by product (Query 2).
CREATE INDEX idx_order_items_product_id
  ON order_items (product_id);

-- Optional composite for Query 2-style aggregates:
-- covering product lookups from paid-order line items.
-- CREATE INDEX idx_order_items_product_qty ON order_items (product_id, qty);

-- Notes:
-- - customers.email already has a UNIQUE index from UNIQUE NOT NULL.
-- - Primary keys already have indexes on customers.id, products.id, orders.id, order_items.id.
-- - Do not index every column; write-heavy paths (order placement) pay for each extra index.
