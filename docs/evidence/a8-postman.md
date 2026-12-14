# Assignment 8: Postman evidence (redacted)

Import `postman/CampusStore.postman_collection.json`. Create an environment from `postman/CampusStore.postman_environment.example.json` and fill in `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` **inside Postman only**.

Before you screenshot or paste anything, replace the project reference with `<project-ref>` and the key with `sb_publishable_…REDACTED`.

| # | Request | Expected | Actual status | Result |
|---|---|---|---|---|
| 01 | `GET /rest/v1/category?select=id,name,image&order=id.asc` | 200, 5 rows | | |
| 02 | `GET /rest/v1/products?select=…&order=id.asc` | 200, 16 rows | | |
| 03 | `GET /rest/v1/products?…&category_id=eq.<Bottles id>` | 200, 3 Bottles rows only | | |
| 04 | `GET /rest/v1/products?…&price=lt.100&order=price.asc` | 200, 7 rows, ascending | | |
| 05 | `PATCH /rest/v1/products?id=eq.<id>` with body `{ "price": <current price> }` | 401, `"code": "42501"`, "permission denied for table products" | | |
| 06 | `GET /rest/v1/products?…&id=eq.<id>` | 200, price unchanged | | |
| 07 | (optional) Set `is_available = false` on one product in Table Editor, re-run 02, then restore it | 15 rows while disabled, 16 after restoring | | |

Screenshots go in `docs/evidence/a8/` (redacted).
