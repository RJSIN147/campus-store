-- CampusStore: read-only Data API permissions (Assignment 8)
-- Three separate layers control what a client can do:
--   1. Data API exposure: is the table reachable over /rest/v1 at all?
--      (Dashboard → Data API settings → expose schema "public" and the
--       tables category and products.)
--   2. Grants: which OPERATIONS a role may attempt (SELECT/INSERT/...).
--   3. RLS policies: which ROWS a permitted operation may see or touch.
-- Client roles: anon (requests with only the publishable key) and
-- authenticated (requests carrying a signed-in user's token).

-- ---------------------------------------------------------------------------
-- 0. Inspect what already exists BEFORE changing anything
-- ---------------------------------------------------------------------------
SELECT grantee, table_name, string_agg(privilege_type, ', ' ORDER BY privilege_type) AS privileges
FROM information_schema.role_table_grants
WHERE table_schema = 'public'
  AND table_name IN ('category', 'products')
  AND grantee IN ('anon', 'authenticated', 'PUBLIC')
GROUP BY grantee, table_name
ORDER BY table_name, grantee;

SELECT tablename, policyname, roles, cmd, qual
FROM pg_policies
WHERE schemaname = 'public' AND tablename IN ('category', 'products');

-- ---------------------------------------------------------------------------
-- 1. Grants: read-only for client roles
-- ---------------------------------------------------------------------------
REVOKE ALL PRIVILEGES ON TABLE public.category, public.products
  FROM PUBLIC, anon, authenticated;

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON TABLE public.category, public.products TO anon, authenticated;

-- ---------------------------------------------------------------------------
-- 2. RLS stays ON (idempotent)
-- ---------------------------------------------------------------------------
ALTER TABLE public.category ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- 3. SELECT policies, created only if a policy with that name is missing
--    (re-running this file never creates duplicates). No write policies.
-- ---------------------------------------------------------------------------
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'category'
      AND policyname = 'Public can read categories'
  ) THEN
    CREATE POLICY "Public can read categories"
      ON public.category
      FOR SELECT
      TO anon, authenticated
      USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'products'
      AND policyname = 'Public can read available products'
  ) THEN
    CREATE POLICY "Public can read available products"
      ON public.products
      FOR SELECT
      TO anon, authenticated
      USING (is_available = true);
  END IF;
END
$$;

-- ---------------------------------------------------------------------------
-- 4. Verify
-- ---------------------------------------------------------------------------
-- 4a. RLS enabled on both tables (expected: true, true)
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public' AND tablename IN ('category', 'products');

-- 4b. Policies (expected: exactly one SELECT policy per table)
SELECT tablename, policyname, roles, cmd, qual
FROM pg_policies
WHERE schemaname = 'public' AND tablename IN ('category', 'products')
ORDER BY tablename;

-- 4c. Effective privileges (expected: can_read true, every write false)
SELECT r.role_name, t.table_name,
  has_table_privilege(r.role_name, t.table_name, 'SELECT') AS can_read,
  has_table_privilege(r.role_name, t.table_name, 'INSERT') AS can_insert,
  has_table_privilege(r.role_name, t.table_name, 'UPDATE') AS can_update,
  has_table_privilege(r.role_name, t.table_name, 'DELETE') AS can_delete
FROM (VALUES ('anon'), ('authenticated')) AS r(role_name)
CROSS JOIN (VALUES ('public.category'), ('public.products')) AS t(table_name)
ORDER BY r.role_name, t.table_name;
