-- CampusStore: seed data (Assignment 7)
-- Safe to re-run: rows that already exist are skipped (WHERE NOT EXISTS), so the
-- seed never creates duplicates. IDs are never hard-coded; products resolve
-- their category_id from the category NAME.
--
-- Manual + batch demonstration (no duplicates):
--   1. In Table Editor → category → Insert row, add ONLY:
--        name  = Stationery
--        image = https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=300
--      (leave id and created_at to their defaults)
--   2. Then run this file. Stationery is skipped because it already exists;
--      the other four categories and all products are inserted in one batch.
--
-- Why WHERE NOT EXISTS instead of ON CONFLICT DO NOTHING: ON CONFLICT still
-- consumes an identity value for each skipped row, which would leave gaps in
-- the generated IDs. Filtering first only draws IDs for rows really inserted.

-- ---------------------------------------------------------------------------
-- 1. Categories (5)
-- ---------------------------------------------------------------------------
INSERT INTO public.category (name, image)
SELECT v.name, v.image
FROM (VALUES
  (1, 'Stationery',      'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=300'),
  (2, 'Snacks',          'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=300'),
  (3, 'Study Gear',      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=300'),
  (4, 'Bottles',         'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=300'),
  (5, 'Room Essentials', 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=300')
) AS v(sort_order, name, image)
WHERE NOT EXISTS (SELECT 1 FROM public.category c WHERE c.name = v.name)
ORDER BY v.sort_order;

-- ---------------------------------------------------------------------------
-- 2. Products (16): Stationery 4, Snacks 3, Study Gear 3, Bottles 3,
--    Room Essentials 3  → odd-count categories exist for grid testing.
--    stock is set explicitly; is_available defaults to true.
--    TEMPORARY image: 'Neon Highlighters' uses a labelled placehold.co PNG
--    until a real product photo is available.
-- ---------------------------------------------------------------------------
INSERT INTO public.products (name, category_id, quantity, price, image, stock)
SELECT v.name, c.id, v.quantity, v.price, v.image, v.stock
FROM (VALUES
  ( 1, 'Stationery',      'Spiral Notebook A5, Ruled',   '200 pages', 60,   'https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=400', 120),
  ( 2, 'Stationery',      'Black Gel Pens',              'Pack of 5', 50,   'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=400', 200),
  ( 3, 'Stationery',      'Colour Pencil Set',           '12 shades', 120,  'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=400', 45),
  ( 4, 'Stationery',      'Neon Highlighters',           'Pack of 4', 90,   'https://placehold.co/400x400/F4C95D/1F4E46/png?text=Highlighters%0A(temporary)', 80),
  ( 5, 'Snacks',          'Classic Salted Potato Chips', '52 g',      20,   'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?w=400', 150),
  ( 6, 'Snacks',          'Choco Chip Cookies',          '150 g',     40,   'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=400', 90),
  ( 7, 'Snacks',          'Dark Chocolate Bar',          '100 g',     80,   'https://images.unsplash.com/photo-1511381939415-e44015466834?w=400', 60),
  ( 8, 'Study Gear',      'Laptop Backpack',             '25 L',      1299, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400', 15),
  ( 9, 'Study Gear',      'Over-Ear Headphones',         '1 piece',   699,  'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400', 20),
  (10, 'Study Gear',      'Compact Wireless Keyboard',   '1 piece',   899,  'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400', 12),
  (11, 'Bottles',         'Insulated Steel Bottle',      '750 ml',    549,  'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400', 40),
  (12, 'Bottles',         'Gym Shaker Bottle',           '600 ml',    299,  'https://images.unsplash.com/photo-1610824352934-c10d87b700cc?w=400', 25),
  (13, 'Bottles',         'Packaged Drinking Water',     '1 L',       20,   'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=400', 300),
  (14, 'Room Essentials', 'LED Desk Lamp',               '1 piece',   749,  'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400', 18),
  (15, 'Room Essentials', 'Soft Hostel Pillow',          '1 piece',   399,  'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=400', 30),
  (16, 'Room Essentials', 'Canvas Tote Bag',             '1 piece',   199,  'https://images.unsplash.com/photo-1544816155-12df9643f363?w=400', 50)
) AS v(sort_order, category_name, name, quantity, price, image, stock)
JOIN public.category AS c ON c.name = v.category_name
WHERE NOT EXISTS (
  SELECT 1 FROM public.products p
  WHERE p.name = v.name AND p.category_id = c.id
)
ORDER BY v.sort_order;

-- ---------------------------------------------------------------------------
-- 3. Verify: expected 5 categories, 16 products, no orphans
-- ---------------------------------------------------------------------------
SELECT id, name FROM public.category ORDER BY id;

SELECT
  (SELECT COUNT(*) FROM public.category) AS categories,
  (SELECT COUNT(*) FROM public.products) AS products,
  (SELECT COUNT(*) FROM public.products p
     WHERE NOT EXISTS (SELECT 1 FROM public.category c WHERE c.id = p.category_id)) AS orphans;
