CREATE TABLE users (
  id BIGSERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE categories (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  image_url TEXT
);

CREATE TABLE products (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  price DOUBLE PRECISION NOT NULL,
  original_price DOUBLE PRECISION,
  category_id BIGINT REFERENCES categories(id),
  image_url TEXT,
  images TEXT[],
  stock_quantity INT NOT NULL DEFAULT 0,
  rating DOUBLE PRECISION NOT NULL DEFAULT 0,
  review_count INT NOT NULL DEFAULT 0,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE cart_items (
  id BIGSERIAL PRIMARY KEY,
  user_id TEXT NOT NULL,
  product_id BIGINT NOT NULL REFERENCES products(id),
  quantity INT NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE orders (
  id BIGSERIAL PRIMARY KEY,
  user_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  total_amount DOUBLE PRECISION NOT NULL,
  shipping_name TEXT NOT NULL,
  shipping_address TEXT NOT NULL,
  shipping_city TEXT NOT NULL,
  shipping_state TEXT NOT NULL,
  shipping_zip TEXT NOT NULL,
  shipping_country TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE order_items (
  id BIGSERIAL PRIMARY KEY,
  order_id BIGINT NOT NULL REFERENCES orders(id),
  product_id BIGINT NOT NULL REFERENCES products(id),
  quantity INT NOT NULL,
  price DOUBLE PRECISION NOT NULL
);

CREATE TABLE return_requests (
  id BIGSERIAL PRIMARY KEY,
  order_id BIGINT NOT NULL REFERENCES orders(id),
  product_id BIGINT NOT NULL REFERENCES products(id),
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'requested',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO users (email, name, role) VALUES
  ('admin@example.com', 'Admin User', 'admin'),
  ('user1@example.com', 'John Doe', 'user');

INSERT INTO categories (name, slug, image_url) VALUES
  ('Electronics', 'electronics', 'https://picsum.photos/400/400?random=10'),
  ('Books', 'books', 'https://picsum.photos/400/400?random=11'),
  ('Clothing', 'clothing', 'https://picsum.photos/400/400?random=12'),
  ('Home & Kitchen', 'home-kitchen', 'https://picsum.photos/400/400?random=13'),
  ('Sports', 'sports', 'https://picsum.photos/400/400?random=14');

INSERT INTO products (name, description, price, original_price, category_id, image_url, images, stock_quantity, rating, review_count, is_featured) VALUES
  (
    'Apple AirPods Pro (2nd Generation)',
    'Active Noise Cancellation, Adaptive Transparency, Personalized Spatial Audio with dynamic head tracking, MagSafe Charging Case with Lightning connector.',
    249.00, 299.00,
    (SELECT id FROM categories WHERE slug = 'electronics'),
    'https://picsum.photos/400/400?random=1',
    ARRAY['https://picsum.photos/400/400?random=1','https://picsum.photos/400/400?random=2','https://picsum.photos/400/400?random=3'],
    150, 4.8, 12400, TRUE
  ),
  (
    'Samsung 55-Inch 4K Smart TV',
    'Crystal UHD 4K resolution, HDR10+, 60Hz refresh rate, built-in Alexa, multiple HDMI ports, and SmartThings integration for a connected home.',
    497.99, 699.99,
    (SELECT id FROM categories WHERE slug = 'electronics'),
    'https://picsum.photos/400/400?random=4',
    ARRAY['https://picsum.photos/400/400?random=4','https://picsum.photos/400/400?random=5'],
    45, 4.5, 8200, TRUE
  ),
  (
    'Logitech MX Master 3S Wireless Mouse',
    'MagSpeed electromagnetic scrolling, 8K DPI any-surface tracking, quiet clicks, ergonomic design, multi-device connectivity via Bolt USB receiver or Bluetooth.',
    99.99, 109.99,
    (SELECT id FROM categories WHERE slug = 'electronics'),
    'https://picsum.photos/400/400?random=6',
    ARRAY['https://picsum.photos/400/400?random=6','https://picsum.photos/400/400?random=7'],
    200, 4.7, 5600, FALSE
  ),
  (
    'The Pragmatic Programmer: 20th Anniversary Edition',
    'Your journey to mastery. From journeyman to master. This classic guide is filled with practical advice for programmers, covering topics from personal responsibility and career development to architectural techniques for keeping code flexible.',
    41.99, 59.99,
    (SELECT id FROM categories WHERE slug = 'books'),
    'https://picsum.photos/400/400?random=15',
    ARRAY['https://picsum.photos/400/400?random=15','https://picsum.photos/400/400?random=16'],
    300, 4.9, 3200, TRUE
  ),
  (
    'Atomic Habits by James Clear',
    'An Easy & Proven Way to Build Good Habits & Break Bad Ones. Tiny changes, remarkable results. Learn how small habits can transform your life with clear, actionable strategies.',
    16.99, 27.00,
    (SELECT id FROM categories WHERE slug = 'books'),
    'https://picsum.photos/400/400?random=17',
    ARRAY['https://picsum.photos/400/400?random=17','https://picsum.photos/400/400?random=18'],
    500, 4.8, 78000, TRUE
  ),
  (
    'Clean Code by Robert C. Martin',
    'A Handbook of Agile Software Craftsmanship. Even bad code can function. But if code isn''t clean, it can bring a development organization to its knees.',
    38.99, 49.99,
    (SELECT id FROM categories WHERE slug = 'books'),
    'https://picsum.photos/400/400?random=19',
    ARRAY['https://picsum.photos/400/400?random=19'],
    250, 4.6, 9800, FALSE
  ),
  (
    'Men''s Classic Fit Polo Shirt',
    'Premium cotton blend polo with moisture-wicking technology. Perfect for casual and semi-formal occasions. Available in multiple colors. Machine washable.',
    29.99, 44.99,
    (SELECT id FROM categories WHERE slug = 'clothing'),
    'https://picsum.photos/400/400?random=20',
    ARRAY['https://picsum.photos/400/400?random=20','https://picsum.photos/400/400?random=21'],
    400, 4.3, 2100, FALSE
  ),
  (
    'Women''s Running Shoes - Lightweight',
    'Ultra-lightweight mesh upper with responsive cushioning. Breathable design keeps feet cool during long runs. Non-slip rubber outsole for superior grip.',
    89.99, 120.00,
    (SELECT id FROM categories WHERE slug = 'clothing'),
    'https://picsum.photos/400/400?random=22',
    ARRAY['https://picsum.photos/400/400?random=22','https://picsum.photos/400/400?random=23'],
    180, 4.5, 4300, TRUE
  ),
  (
    'Instant Pot Duo 7-in-1 Electric Pressure Cooker',
    '7-in-1 multi-use programmable cooker: pressure cooker, slow cooker, rice cooker, steamer, sauté, yogurt maker and warmer. 6 quart capacity serves 4-6 people.',
    89.95, 119.95,
    (SELECT id FROM categories WHERE slug = 'home-kitchen'),
    'https://picsum.photos/400/400?random=24',
    ARRAY['https://picsum.photos/400/400?random=24','https://picsum.photos/400/400?random=25'],
    220, 4.7, 65000, TRUE
  ),
  (
    'Nespresso Vertuo Coffee Machine',
    'Brew a perfect cup of coffee every time with Nespresso''s patented Centrifusion technology. Compatible with all Vertuo capsules. 54 oz water tank capacity.',
    179.00, 229.00,
    (SELECT id FROM categories WHERE slug = 'home-kitchen'),
    'https://picsum.photos/400/400?random=26',
    ARRAY['https://picsum.photos/400/400?random=26','https://picsum.photos/400/400?random=27'],
    90, 4.6, 18700, FALSE
  ),
  (
    'Resistance Bands Set - 5 Levels',
    'Premium latex resistance bands for home gym workouts. Includes 5 resistance levels from 10 to 50 lbs. Perfect for stretching, yoga, pilates, and strength training.',
    24.99, 39.99,
    (SELECT id FROM categories WHERE slug = 'sports'),
    'https://picsum.photos/400/400?random=28',
    ARRAY['https://picsum.photos/400/400?random=28','https://picsum.photos/400/400?random=29'],
    600, 4.4, 14200, FALSE
  ),
  (
    'Yoga Mat - Non-Slip 6mm Thick',
    'Eco-friendly TPE material, non-slip surface on both sides, 6mm thick for superior cushioning. Includes carrying strap. Dimensions: 72" x 24". Perfect for all yoga styles.',
    35.99, 54.99,
    (SELECT id FROM categories WHERE slug = 'sports'),
    'https://picsum.photos/400/400?random=30',
    ARRAY['https://picsum.photos/400/400?random=30','https://picsum.photos/400/400?random=31'],
    350, 4.6, 9800, TRUE
  );
