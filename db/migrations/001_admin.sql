CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_reference TEXT NOT NULL,
  product_id TEXT NOT NULL,
  product_name TEXT NOT NULL,
  size_label TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  unit_price_kobo INTEGER NOT NULL DEFAULT 0,
  confirmed INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_order_items_reference ON order_items(order_reference);

CREATE TABLE IF NOT EXISTS order_admin (
  order_reference TEXT PRIMARY KEY,
  status TEXT NOT NULL DEFAULT 'new',
  note TEXT,
  updated_at TEXT NOT NULL
);
