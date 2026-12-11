CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reference TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL,
  business TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  data TEXT NOT NULL,
  paid INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reference TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  business TEXT,
  message TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_orders_reference ON orders(reference);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at);
CREATE INDEX IF NOT EXISTS idx_contact_reference ON contact_messages(reference);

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

-- Rice Depot Warri tables (isolated from bakery tables above).
-- Keep in sync with db/migrations/002_rice_admin.sql.
CREATE TABLE IF NOT EXISTS rice_products (
  id TEXT PRIMARY KEY,
  brand TEXT NOT NULL,
  name TEXT NOT NULL,
  bag_size_label TEXT,
  bag_size_kg INTEGER,
  price_kobo INTEGER,
  stock_status TEXT NOT NULL DEFAULT 'unknown',
  stock_qty_bags INTEGER,
  image_key TEXT,
  active INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS rice_orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reference TEXT NOT NULL UNIQUE,
  source TEXT NOT NULL DEFAULT 'website_quote',
  customer_business_name TEXT,
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  fulfilment TEXT,
  delivery_location TEXT,
  requirements TEXT,
  notes TEXT,
  internal_note TEXT,
  payment_status TEXT NOT NULL DEFAULT 'unpaid',
  payment_method TEXT,
  amount_paid_kobo INTEGER,
  status TEXT NOT NULL DEFAULT 'new',
  total_kobo INTEGER,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS rice_order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_reference TEXT NOT NULL,
  product_id TEXT,
  product_name TEXT NOT NULL,
  bag_size_label TEXT,
  quantity INTEGER NOT NULL,
  unit_price_kobo INTEGER,
  confirmed INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS rice_enquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reference TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new',
  internal_note TEXT,
  converted_order_reference TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_rice_orders_created ON rice_orders(created_at);
CREATE INDEX IF NOT EXISTS idx_rice_orders_status ON rice_orders(status);
CREATE INDEX IF NOT EXISTS idx_rice_items_reference ON rice_order_items(order_reference);
CREATE INDEX IF NOT EXISTS idx_rice_enquiries_created ON rice_enquiries(created_at);
CREATE INDEX IF NOT EXISTS idx_rice_enquiries_status ON rice_enquiries(status);

-- Seed the 17 photographed depot brands. Price/bag size/stock stay
-- NULL/'unknown' until the rice manager fills them in.
INSERT OR IGNORE INTO rice_products
  (id, brand, name, bag_size_label, bag_size_kg, price_kobo, stock_status, stock_qty_bags, image_key, active, sort_order, created_at, updated_at)
VALUES
  ('african-king-nigerian-rice', 'African King (Kiura''s)', 'African King (Kiura''s)', NULL, NULL, NULL, 'unknown', NULL, 'rice-depot-warri/brands/african-king-nigerian-rice', 1, 1, '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('amarava-nigerian-parboiled-rice', 'Amarava', 'Amarava', NULL, NULL, NULL, 'unknown', NULL, 'rice-depot-warri/brands/amarava-nigerian-parboiled-rice', 1, 2, '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('ando-parboiled-rice', 'Ando', 'Ando', NULL, NULL, NULL, 'unknown', NULL, 'rice-depot-warri/brands/ando-parboiled-rice', 1, 3, '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('bua-parboiled-rice', 'BUA', 'BUA', NULL, NULL, NULL, 'unknown', NULL, 'rice-depot-warri/brands/bua-parboiled-rice', 1, 4, '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('dabo-parboiled-rice', 'DABO', 'DABO', NULL, NULL, NULL, 'unknown', NULL, 'rice-depot-warri/brands/dabo-parboiled-rice', 1, 5, '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('fal-gold-nigerian-rice', 'FaL Gold', 'FaL Gold', NULL, NULL, NULL, 'unknown', NULL, 'rice-depot-warri/brands/fal-gold-nigerian-rice', 1, 6, '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('golden-harvest-xtra-long-rice', 'Golden Harvest', 'Golden Harvest', NULL, NULL, NULL, 'unknown', NULL, 'rice-depot-warri/brands/golden-harvest-xtra-long-rice', 1, 7, '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('hulhulde-golden-rice', 'Hulhulde Golden Rice', 'Hulhulde Golden Rice', NULL, NULL, NULL, 'unknown', NULL, 'rice-depot-warri/brands/hulhulde-golden-rice', 1, 8, '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('jina-gold-premium-rice', 'Jina Gold', 'Jina Gold', NULL, NULL, NULL, 'unknown', NULL, 'rice-depot-warri/brands/jina-gold-premium-rice', 1, 9, '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('kiaras-borgu-rice', 'Kiara''s Borgu', 'Kiara''s Borgu', NULL, NULL, NULL, 'unknown', NULL, 'rice-depot-warri/brands/kiaras-borgu-rice', 1, 10, '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('kwik-parboiled-rice', 'KWIK', 'KWIK', NULL, NULL, NULL, 'unknown', NULL, 'rice-depot-warri/brands/kwik-parboiled-rice', 1, 11, '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('mango-parboiled-rice', 'Mango', 'Mango', NULL, NULL, NULL, 'unknown', NULL, 'rice-depot-warri/brands/mango-parboiled-rice', 1, 12, '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('ogarice-nigerian-parboiled-rice', 'Ogarice', 'Ogarice', NULL, NULL, NULL, 'unknown', NULL, 'rice-depot-warri/brands/ogarice-nigerian-parboiled-rice', 1, 13, '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('pretty-lady-premium-rice', 'Pretty Lady', 'Pretty Lady', NULL, NULL, NULL, 'unknown', NULL, 'rice-depot-warri/brands/pretty-lady-premium-rice', 1, 14, '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('sunvalley-parboiled-rice', 'Sunvalley', 'Sunvalley', NULL, NULL, NULL, 'unknown', NULL, 'rice-depot-warri/brands/sunvalley-parboiled-rice', 1, 15, '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('white-pearl-nigerian-rice', 'White Pearl', 'White Pearl', NULL, NULL, NULL, 'unknown', NULL, 'rice-depot-warri/brands/white-pearl-nigerian-rice', 1, 16, '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('wow-king-of-rice', 'WOW King of Rice', 'WOW King of Rice', NULL, NULL, NULL, 'unknown', NULL, 'rice-depot-warri/brands/wow-king-of-rice', 1, 17, '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z');
