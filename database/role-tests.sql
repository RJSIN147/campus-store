-- CampusStore: act as the anon role inside the database (Assignment 8)
-- The SQL Editor normally runs as a privileged role, so a successful query
-- there proves nothing about client access. SET ROLE switches to anon for the
-- duration of a transaction so grants and RLS are actually applied.
-- Run each block separately.

-- Block 1: anon can read (expected: 5 categories, 16 available products)
BEGIN;
SET LOCAL ROLE anon;
SELECT COUNT(*) AS visible_categories FROM public.category;
SELECT COUNT(*) AS visible_products FROM public.products;
ROLLBACK;

-- Block 2: anon cannot write (expected: ERROR 42501 permission denied for table products)
BEGIN;
SET LOCAL ROLE anon;
UPDATE public.products SET price = price
WHERE name = 'Black Gel Pens';
ROLLBACK;

-- Block 3: anon cannot insert (expected: ERROR 42501 permission denied for table category)
BEGIN;
SET LOCAL ROLE anon;
INSERT INTO public.category (name, image)
VALUES ('Should Fail', 'https://placehold.co/300x300/png?text=Fail');
ROLLBACK;

-- Block 4: RLS hides unavailable products (expected: 15 while the product is disabled).
-- Runs as the privileged role first, then as anon, and rolls everything back.
BEGIN;
UPDATE public.products SET is_available = false WHERE name = 'Gym Shaker Bottle';
SET LOCAL ROLE anon;
SELECT COUNT(*) AS visible_products_while_disabled FROM public.products;
SELECT COUNT(*) AS shaker_visible FROM public.products WHERE name = 'Gym Shaker Bottle';
ROLLBACK;
