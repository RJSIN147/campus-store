-- CampusStore: SQL query exercises (Assignment 7)
-- Read-only queries first; the only write is ONE targeted UPDATE at the end.
-- Categories are looked up by name, never by an assumed ID.

-- Q1. List all categories
SELECT id, name, image, created_at
FROM public.category
ORDER BY id;

-- Q1b. List all products
SELECT id, name, category_id, quantity, price, stock, is_available
FROM public.products
ORDER BY id;

-- Q2. Products belonging to one selected category (Bottles)
SELECT id, name, quantity, price
FROM public.products
WHERE category_id = (SELECT id FROM public.category WHERE name = 'Bottles')
ORDER BY name;

-- Q3. Case-insensitive partial name search ("BOTTLE" matches "Bottle")
SELECT id, name, price
FROM public.products
WHERE name ILIKE '%bottle%'
ORDER BY name;

-- Q4a. Products priced below ₹100
SELECT id, name, price
FROM public.products
WHERE price < 100
ORDER BY price ASC, name;

-- Q4b. All products sorted by ascending price
SELECT id, name, price
FROM public.products
ORDER BY price ASC, name;

-- Q5. Join products to their category names
SELECT p.id, p.name AS product, c.name AS category, p.price
FROM public.products AS p
JOIN public.category AS c ON c.id = p.category_id
ORDER BY c.name, p.name;

-- Q6. Count products per category, INCLUDING categories with zero products
--     (LEFT JOIN keeps categories that have no matching product rows)
SELECT c.id, c.name, COUNT(p.id) AS total_products
FROM public.category AS c
LEFT JOIN public.products AS p ON p.category_id = c.id
GROUP BY c.id, c.name
ORDER BY c.id;

-- Q7. Targeted update of ONE product's image, then verify.
--     Step 1: confirm exactly one row matches before changing anything.
SELECT id, name, image
FROM public.products
WHERE name = 'Packaged Drinking Water'
  AND category_id = (SELECT id FROM public.category WHERE name = 'Bottles');

--     Step 2: update only that row (RETURNING shows what changed).
UPDATE public.products
SET image = 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=600'
WHERE name = 'Packaged Drinking Water'
  AND category_id = (SELECT id FROM public.category WHERE name = 'Bottles')
RETURNING id, name, image;

--     Step 3: verify the updated row, and that no other product uses that URL.
SELECT id, name, image
FROM public.products
WHERE image = 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=600';
