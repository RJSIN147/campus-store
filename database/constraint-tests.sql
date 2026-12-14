-- CampusStore: controlled constraint tests (Assignment 6)
-- Run each block SEPARATELY in the SQL Editor. Every block is wrapped in a
-- transaction that is rolled back, so nothing is left behind even if a test
-- unexpectedly succeeds. The expected error is written above each block.

-- Test 1: generated IDs. A new category receives an ID automatically.
-- Expected: one row returned with a numeric id. Rolled back afterwards.
BEGIN;
INSERT INTO public.category (name, image)
VALUES ('Constraint Test Category', 'https://placehold.co/300x300/png?text=Test')
RETURNING id, name, created_at;
ROLLBACK;

-- Test 2: NOT NULL. A product without a name is rejected.
-- Expected: ERROR 23502 null value in column "name" ... violates not-null constraint
BEGIN;
INSERT INTO public.products (name, category_id, quantity, price, image)
VALUES (NULL, (SELECT min(id) FROM public.category), '1 piece', 10, 'https://placehold.co/300x300/png?text=Test');
ROLLBACK;

-- Test 3: CHECK. A negative price is rejected.
-- Expected: ERROR 23514 new row ... violates check constraint "products_price_nonnegative"
BEGIN;
INSERT INTO public.products (name, category_id, quantity, price, image)
VALUES ('Negative Price Test', (SELECT min(id) FROM public.category), '1 piece', -5, 'https://placehold.co/300x300/png?text=Test');
ROLLBACK;

-- Test 4: FOREIGN KEY. A product pointing at a category that does not exist is rejected.
-- Expected: ERROR 23503 insert or update on table "products" violates foreign key constraint
BEGIN;
INSERT INTO public.products (name, category_id, quantity, price, image)
VALUES ('Orphan Product Test', 999999, '1 piece', 10, 'https://placehold.co/300x300/png?text=Test');
ROLLBACK;

-- Test 5: ON DELETE RESTRICT. A category that still has products cannot be deleted.
-- (Run after seeding in Assignment 7.)
-- Expected: ERROR 23503 update or delete on table "category" violates foreign key constraint ... on table "products"
BEGIN;
DELETE FROM public.category
WHERE id = (SELECT category_id FROM public.products LIMIT 1);
ROLLBACK;

-- Test 6: UNIQUE. Two categories cannot share a name.
-- (Run after seeding in Assignment 7.)
-- Expected: ERROR 23505 duplicate key value violates unique constraint "category_name_key"
BEGIN;
INSERT INTO public.category (name, image)
VALUES ('Stationery', 'https://placehold.co/300x300/png?text=Duplicate');
ROLLBACK;
