# CampusStore

CampusStore is a mobile app for browsing campus essentials: stationery, snacks, study gear, bottles and hostel-room items. It is a **browsing** interface. There is no checkout.

Built with Expo (SDK 58), Expo Router, TypeScript and React Native core components styled with `StyleSheet`.

## Run it

```bash
npm install
npx expo start
```

Open the app in Expo Go, an Android emulator or an iOS simulator. Type checking: `npx tsc --noEmit`. Linting: `npx expo lint`.

## Screenshots

| Home | Category grid (odd count) | Unknown category |
|---|---|---|
| ![Home](docs/screenshots/a5-home.png) | ![Category grid](docs/screenshots/a5-category-grid.png) | ![Not found](docs/screenshots/a5-category-not-found.png) |

These were captured from the web build. The native app uses the same screens, with native tabs at the bottom.

## Navigation flow

```text
Root Stack (src/app/_layout.tsx)
├── (tabs)  native tabs, no Stack header
│   ├── Home     /          header · controlled search preview · category grid
│   └── Explore  /explore
└── category/[id]   /category/:id   pushed on top of the tabs, Back returns to Home

Home: tap a CategoryCard
  → handleCategoryPress(category)
  → router.push({ pathname: '/category/[id]', params: { id } })
  → CategoryScreen:
      useLocalSearchParams gives id
      categories.find gives the category, or undefined (→ "Category not found")
      products.filter gives the products, which may be empty (→ ListEmptyComponent)
      a two-column FlatList renders a ProductCard for each product
      ADD shows a product-specific Alert (no cart)
```

## Folder tree

```text
src/
  app/
    _layout.tsx            root Stack
    (tabs)/
      _layout.tsx          native tabs (AppTabs)
      index.tsx            Home
      explore.tsx          Explore (template screen)
    category/
      [id].tsx             dynamic category screen
  components/
    CategoryCard.tsx
    ProductCard.tsx
    app-tabs.tsx, …        template components
  data/
    categories.ts          Category type and local data
    products.ts            Product type and local data
docs/screenshots/
```

## TypeScript models

```ts
// src/data/categories.ts
export type Category = { id: string; name: string; image: string };

// src/data/products.ts
export type Product = {
  id: string;
  categoryId: string; // must match a Category.id
  name: string;
  price: number;      // rupees, a number; the UI adds ₹
  quantity: string;   // pack size, e.g. "750 ml"
  image: string;
};
```

One category has many products. Each product belongs to one category through `categoryId`.

## Milestones

| Tag | Milestone |
|---|---|
| `assignment-1` | Static Home shell |
| `assignment-2` | Controlled search and reusable category grid |
| `assignment-3` | Stack and Tabs navigation with a dynamic category route |
| `assignment-4` | Typed products, category filtering and a reusable ProductCard |
| `assignment-5` | Two-column FlatList catalogue with separate empty and not-found states |
| `assignment-6` | Supabase project and relational schema |
| `assignment-7` | Seeded campus catalogue and SQL query exercises |
| `assignment-8` | Read-only Data API secured with grants and RLS, tested in Postman |
| `assignment-9` | Expo connected to Supabase; Home loads live categories |

## Assignment 1: static Home shell

What the Home screen (`src/app/index.tsx`) shows:

- **Header**: the brand, the tagline "Ready for your next class", and a pick-up location row (`flexDirection: 'row'`) with an opening-hours pill.
- **Search box**: a `TextInput` with an informative placeholder. It is uncontrolled in this milestone.
- **Scrollable section**: a `ScrollView` with the "Shop by Category" title, a short introduction and an exam-week notice.
- **Safe area**: `SafeAreaView` from `react-native-safe-area-context` keeps content clear of the notch and status bar.
- **Text and styles**: every string sits inside `<Text>`, and all styles come from `StyleSheet.create`.

### Test checklist

- [x] The app opens on Home without crashing. The header, search box and category section are visible.
- [x] On a small phone the content stays readable, and the section area scrolls.
- [x] No raw text sits directly inside a `View`.

## Assignment 2: controlled search and a data-driven category grid

- **Controlled search.** `searchQuery` is held in `useState`. The `TextInput` reads it through `value` and writes it through `onChangeText`.
  - The ✕ clear button appears only when the input is not empty.
  - "Searching for: …" appears only when `searchQuery.trim()` is not empty.
  - Nothing is filtered yet.
- **Typed data.** `src/data/categories.ts` exports the `Category` type (`{ id: string; name: string; image: string }`) and a `Category[]` holding five campus categories.
- **Reusable card.** `src/components/CategoryCard.tsx` takes `category: Category` and `onPress: (category: Category) => void`. It renders an accessible `Pressable` containing an `Image` and the category name.
- **Grid.** Home renders `categories.map(...)` with `key={category.id}` into a 3-column grid built with `flexWrap: 'wrap'` and cells at `width: '33.3333%'`.
- **Tap.** Tapping a card calls Home's `handleCategoryPress`, which shows an `Alert` with that category's name.

### Test checklist

- [x] Typing shows the clear button and the "Searching for" preview. Clearing hides both. Whitespace alone shows no preview.
- [x] All five cards come from the array, and each shows its image and name.
- [x] Each alert names the card that was tapped.
- [x] The A1 header and layout are unchanged.

## Assignment 3: category navigation

```text
src/app/_layout.tsx          root Stack
  (tabs)/_layout.tsx         native tabs (Home, Explore)
    index.tsx                Home  → /
    explore.tsx              Explore → /explore
  category/[id].tsx          one dynamic screen for every category → /category/:id
```

- **Navigation.** Home calls `useRouter()` at the top of the component. Tapping a card runs `router.push({ pathname: '/category/[id]', params: { id: category.id } })`, which replaces the A2 alert.
- **Category screen.** It reads the ID with `useLocalSearchParams<{ id: string }>()` and looks it up with `categories.find(item => item.id === id)`.
  - The header title is `category?.name ?? 'Category'`, set with `<Stack.Screen options={{ title }} />`.
- **Valid ID.** The screen shows the category banner, its name and a "Products coming next" placeholder.
- **Unknown ID.** `/category/999` shows "Category not found" and a "Back to Home" button instead of crashing.
  - The button calls `router.back()`, or `router.replace('/')` when there is no history, such as after opening a deep link.

### Test checklist

- [x] Every category opens with its own title, image and ID.
- [x] Home and Explore tabs still switch, and the category screen opens on the root Stack with a Back button.
- [x] `/category/999` shows "Category not found". Back returns to Home.
- [x] Search preview, clear button and the category grid from A1 and A2 still work.

## Assignment 4: product data and reusable cards

- **Product model.** `src/data/products.ts` exports:

  ```ts
  type Product = { id: string; categoryId: string; name: string; price: number; quantity: string; image: string };
  ```

  It contains 15 campus products, 3 in each of the 5 categories. Every `categoryId` matches a real `Category.id`.
  - `price` is a number. The UI adds the ₹ symbol.
  - `quantity` is the pack size (for example "Pack of 5" or "750 ml"), not stock.
- **ProductCard.** `src/components/ProductCard.tsx` takes `product: Product` and `onAdd: (product: Product) => void`. It renders the image, the name (at most 2 lines), the pack size, the ₹ price and an ADD `Pressable`.
- **Filtering.** The category screen runs `products.filter(product => product.categoryId === id)` and renders the result with `ScrollView` and `.map`, keyed by `product.id`, in a two-column `flexWrap` grid.
- **ADD button.** ADD shows an `Alert` naming that product and saying the cart is coming soon. There is no cart state, counter or storage.
- **Unknown IDs.** An unknown category ID still shows "Category not found".

### Test checklist

- [x] Each category shows only its own 3 products, and no product appears in the wrong category.
- [x] ADD shows an alert with the right product name.
- [x] Prices are numbers in the data and get the ₹ symbol only in the UI.
- [x] `/category/999` still shows "Category not found".

## Assignment 5: the complete browsing experience

- **FlatList.** The category screen renders `categoryProducts` with a `FlatList`:
  - `data={categoryProducts}`, `renderItem={({ item }) => …}`, `keyExtractor={item => item.id}` and `numColumns={2}`.
  - `columnWrapperStyle` spaces each row.
  - `ListHeaderComponent` shows the banner, the category name and the product count.
- **Equal-width cards.** Each cell has a fixed width of `48.5%`. With an odd number of products, the last card keeps the same width instead of stretching across the row.
- **Empty category.** `ListEmptyComponent` covers a valid category with no products: "Nothing on the shelf yet".
- **Unknown category.** An unknown ID renders a separate view outside the `FlatList`, with "Category not found" and a Back to Home button.
- **ADD.** The button still shows only the product-specific alert.

### Test scenarios

| # | Scenario | Steps | Expected |
|---|---|---|---|
| 1 | Home loads | Open the app | Header, search box and 5 category cards are visible |
| 2 | Search preview | Type "  pens ", then tap ✕ | "Searching for: pens" appears; ✕ clears the text and the preview |
| 3 | Category routing | Tap each of the 5 cards | The matching title, banner and 3 products appear |
| 4 | Two-column grid | Open any category | Two cards per row; the third card has the same width |
| 5 | ADD placeholder | Tap ADD on "Black Gel Pens" | Alert: "Black Gel Pens can't be added yet…" |
| 6 | Empty category | Temporarily add `{ id: '6', name: 'Lab Supplies', … }` to `categories.ts`, open it, then remove it | "Nothing on the shelf yet" empty state, with header and "0 items available" |
| 7 | Invalid ID | Open `/category/999` | A separate "Category not found" view and a Back to Home button |
| 8 | Back and tabs | Open a category, press Back, switch to Explore and back | Returns to Home; tabs still work; the search text is still there |

Scenario 6 was checked with the temporary category, which was then removed, as the brief allows.

## Assignment 6: the CampusStore database

The catalogue is moving to a Supabase (PostgreSQL) backend. The app still reads its local arrays in this milestone.

### Setup

1. Create your own Supabase project.
2. Inspect the Table Editor, SQL Editor and Data API settings.
3. Enable the Data API. Turn off automatic exposure of new tables and turn on automatic RLS where those options are offered.
4. In the SQL Editor, run [`database/schema.sql`](database/schema.sql) **once**.
5. Run the blocks in [`database/constraint-tests.sql`](database/constraint-tests.sql) one at a time. Each block is rolled back, so it leaves nothing behind.

Sample output from a local PostgreSQL run is in [`docs/evidence/a6-constraint-tests.txt`](docs/evidence/a6-constraint-tests.txt).

### Schema

```text
category                               products
──────────────────────────            ─────────────────────────────────────────────
id          bigint  PK identity  ◄─┐  id            bigint  PK identity
name        text    NOT NULL UNIQUE  └─ category_id   bigint  NOT NULL FK → category.id
image       text    NOT NULL           name          text    NOT NULL
created_at  timestamptz default now()  quantity      text    NOT NULL   (pack size)
                                       price         numeric(10,2) NOT NULL CHECK (price >= 0)
                                       image         text    NOT NULL
                                       stock         integer NOT NULL DEFAULT 0 CHECK (stock >= 0)
                                       is_available  boolean NOT NULL DEFAULT true
                                       created_at    timestamptz default now()
```

**How the tables relate.** One category has many products, and each product belongs to exactly one category.

- `products.category_id` is a foreign key to `category.id`, so a product can't point at a category that doesn't exist. No orphaned products are possible.
- `ON DELETE RESTRICT` stops anyone deleting a category that still has products.
- `ON UPDATE CASCADE` keeps references correct if a category ID ever changes.

**Column choices.**

- `price` is `numeric(10,2)`, so it can be used in calculations, and a `CHECK` rejects negative values.
- `quantity` is text because it describes the pack size ("Pack of 5", "750 ml"). It is not a stock count.
- `stock` and `is_available` are optional extras with safe defaults. `is_available` is used by the read policy in A8.

**Security.** RLS is enabled on both tables, and no policies exist yet, so API clients can't read or write anything. The read-only policies arrive in A8.

### Controlled constraint tests

| Test | Expected result |
|---|---|
| Insert a category without an ID | A generated ID is returned |
| Product with `name = NULL` | `23502` not-null violation |
| Product with `price = -5` | `23514` check violation (`products_price_nonnegative`) |
| Product with `category_id = 999999` | `23503` foreign-key violation |
| Delete a category that has products (after seeding) | `23503` foreign-key violation (RESTRICT) |
| Duplicate category name (after seeding) | `23505` unique violation |

### Secrets

`.env` is listed in `.gitignore`. `.env.example` holds only empty placeholders. No database password, secret or service-role key, or token is stored in this repository.

## Assignment 7: seed and query the catalogue

### Seeding (manual insert plus batch insert, without duplicates)

1. **Manual insert.** In Table Editor → `category` → Insert row, add **Stationery** with image `https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=300`. Leave `id` and `created_at` at their defaults.
2. **Batch insert.** Run [`database/seed.sql`](database/seed.sql).
   - The seed skips Stationery because it already exists, then inserts the other 4 categories and 16 products.
   - Products find their `category_id` by joining on the category **name**. No ID is hard-coded.
   - The seed uses `WHERE NOT EXISTS`, so re-running it inserts nothing. It doesn't use `ON CONFLICT`, which would use up identity values and leave gaps in the IDs.

| Category | Products |
|---|---:|
| Stationery | 4 |
| Snacks | 3 (odd) |
| Study Gear | 3 (odd) |
| Bottles | 3 (odd) |
| Room Essentials | 3 (odd) |
| **Total** | **16** |

All prices are numbers, and pack sizes are descriptive ("Pack of 5", "750 ml"). Every image URL is HTTPS.

**Temporary image.** *Neon Highlighters* uses a placehold.co PNG labelled "(temporary)" until a real product photo is available.

### Query exercises

[`database/queries.sql`](database/queries.sql) answers each question with a separate query:

| # | Question | Technique |
|---|---|---|
| Q1 | All categories, then all products | `SELECT … ORDER BY id` |
| Q2 | Products in one category (Bottles) | `WHERE category_id = (SELECT id … WHERE name = 'Bottles')` |
| Q3 | Case-insensitive partial name search | `name ILIKE '%bottle%'` |
| Q4 | Products under ₹100, and all products by ascending price | `WHERE price < 100`, `ORDER BY price ASC` |
| Q5 | Products with their category names | `JOIN category` |
| Q6 | Products per category, including categories with none | `LEFT JOIN … GROUP BY … COUNT(p.id)` |
| Q7 | Change one product's image, then check it | Preview with `SELECT`, `UPDATE … WHERE name AND category_id … RETURNING`, verify with `SELECT` |

**Results** (full output in [`docs/evidence/a7-query-results.txt`](docs/evidence/a7-query-results.txt)):

- **Q3** (`%bottle%`) returns 2 rows: Gym Shaker Bottle and Insulated Steel Bottle.
- **Q4** returns 7 products under ₹100. The cheapest are Classic Salted Potato Chips and Packaged Drinking Water at ₹20, and the most expensive overall is the Laptop Backpack at ₹1299.
- **Q6** returns Stationery 4, Snacks 3, Study Gear 3, Bottles 3, Room Essentials 3.
- **Q7** reports `UPDATE 1`, and only *Packaged Drinking Water* changes.

No bulk or destructive updates are run. These SQL files contain no credentials.

## Assignment 8: secure and test the Data API

### Keys: what belongs in the client

| Credential | Where it lives | Why |
|---|---|---|
| Project URL (`https://<ref>.supabase.co`) | Client (`.env` → `EXPO_PUBLIC_SUPABASE_URL`) | It is only an address. |
| Publishable key (`sb_publishable_…`) | Client (`EXPO_PUBLIC_SUPABASE_KEY`) | It identifies the project, not a user. Requests with it run as the `anon` role, so they get only what grants and RLS allow. |
| Secret key (`sb_secret_…`) or legacy `service_role` | **Never in the app** | It bypasses RLS and has full table privileges. Anything in a mobile bundle can be extracted. |
| Database password or connection string | **Never in the app** | It is a direct, privileged Postgres login meant for trusted servers. |

### Configuration

1. **Exposure.** In Data API settings, expose the `public` schema and only the `category` and `products` tables.
2. **Grants and policies.** Run [`database/permissions.sql`](database/permissions.sql).
   - It first inspects the existing grants and policies.
   - It revokes everything from `PUBLIC`, `anon` and `authenticated`, then grants `SELECT` only.
   - It keeps RLS on and creates one SELECT policy per table. The policies are created only if they are missing, so re-running the file adds no duplicates.
     - `category`: `USING (true)`. The whole catalogue structure is public.
     - `products`: `USING (is_available = true)`. Hidden products disappear from public reads.
   - No INSERT, UPDATE or DELETE policies exist.
3. **Verify inside the database.** Run [`database/role-tests.sql`](database/role-tests.sql). It uses `SET LOCAL ROLE anon` because the SQL Editor's own privileged role would hide permission problems.

**Verified result** (local PostgreSQL output in [`docs/evidence/a8-permissions-and-role-tests.txt`](docs/evidence/a8-permissions-and-role-tests.txt)):

| Role | Table | SELECT | INSERT | UPDATE | DELETE |
|---|---|---|---|---|---|
| anon | category | ✅ | ❌ | ❌ | ❌ |
| anon | products | ✅ | ❌ | ❌ | ❌ |
| authenticated | category | ✅ | ❌ | ❌ | ❌ |
| authenticated | products | ✅ | ❌ | ❌ | ❌ |

- As `anon`: 5 categories and 16 products are readable.
- `UPDATE products` and `INSERT category` both fail with `permission denied` (42501).
- Disabling *Gym Shaker Bottle* drops the visible count to 15 (rolled back afterwards).

### Postman

Import [`postman/CampusStore.postman_collection.json`](postman/CampusStore.postman_collection.json) and an environment based on [`postman/CampusStore.postman_environment.example.json`](postman/CampusStore.postman_environment.example.json).

Requests use **No Auth** and send only the `apikey: {{SUPABASE_PUBLISHABLE_KEY}}` header. Each request has test assertions:

1. GET all categories → 200, 5 rows
2. GET all products → 200, 16 rows
3. GET products with `category_id=eq.{{CATEGORY_ID}}` → only that category
4. GET products with `price=lt.100&order=price.asc` → all under 100, ascending
5. **PATCH** a product's price to its **current** value with the guest key → **401 / 42501 permission denied**
6. GET the same product → price unchanged

Fill in the redacted results table in [`docs/evidence/a8-postman.md`](docs/evidence/a8-postman.md) and put the screenshots in `docs/evidence/a8/`.

### Exposure, privileges and row policies

- **Table exposure** decides whether `/rest/v1/products` exists for the API at all. It is a routing switch, not a permission.
- **Privileges (GRANT)** decide which *operations* a role may attempt. `anon` has `SELECT` only, so the PATCH fails before any row is considered.
- **RLS policies** decide which *rows* a permitted operation can see. Even with `SELECT` granted, `anon` sees only rows where the policy is true, so unavailable products stay hidden. With RLS on and no policy, `anon` would see zero rows.
- A successful query in the SQL Editor proves nothing about client access, because the editor runs as a privileged role. That's why the checks use `SET ROLE anon` and Postman with the publishable key.

## Assignment 9: connect Expo and load live categories

### Setup

```bash
npx expo install @supabase/supabase-js   # already in package.json
cp .env.example .env                     # then fill in your own values
npx expo start -c                        # restart so Expo re-reads .env
```

```env
EXPO_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
EXPO_PUBLIC_SUPABASE_KEY=sb_publishable_...   # publishable key ONLY
```

`.env` is git-ignored. Expo inlines `EXPO_PUBLIC_*` values into the app bundle, so never put a secret key there.

### What changed

- **Client.** [`utils/supabase.ts`](utils/supabase.ts) creates the client with `createClient(url, key)`.
  - If either variable is missing it exports `null` along with a readable configuration message. Screens show that message instead of crashing.
  - Session persistence is off because the app has no sign-in.
- **Type.** `Category` now lives in [`src/types/category.ts`](src/types/category.ts).
- **Home** (`src/app/(tabs)/index.tsx`):
  - `useEffect` fetches `supabase.from('category').select('id,name,image').order('id')` once per mount. "Try again" and "Refresh" bump a counter in the dependency array to fetch again.
  - Numeric database IDs become strings with `String(row.id)`, ready for `router.push`.
  - An `active` flag is set to `false` in the effect cleanup. A response that arrives after unmount is ignored.
  - Separate states for **loading** (spinner), **request error** (message and Try again) and **empty catalogue** (message and Refresh). Otherwise the reusable `CategoryCard` grid renders from fetched state.
  - There is no fallback to local arrays.
- **New component.** `StatusView` is a reusable component for loading, error and empty messages.
- **Unchanged.** Search preview, clear button, tabs and `router.push` to `/category/[id]` all work as before.

### Known limitation (intermediate checkpoint)

The category screen **still reads the local A5 arrays** in `src/data/`. Their IDs (`'1'`–`'5'`) match the IDs that `database/seed.sql` generates in a fresh project, so tapping a live category opens the right local products.

If your project generated different IDs, update the `id` values in `src/data/categories.ts` and the matching `categoryId` values in `src/data/products.ts` to match. A10 removes these files entirely.

### Evidence

The screenshots in [`docs/evidence/a9/`](docs/evidence/a9) were captured against a **local mock of the Supabase REST API** that serves the rows from `seed.sql`. Retake them against your own Supabase project for submission.

| Missing `.env` | Live categories | Name edited in the DB, Home remounted | Empty response | Request failure |
|---|---|---|---|---|
| ![](docs/evidence/a9/missing-config.png) | ![](docs/evidence/a9/live-categories.png) | ![](docs/evidence/a9/edited-category-name.png) | ![](docs/evidence/a9/empty-catalogue.png) | ![](docs/evidence/a9/request-error.png) |

### Test checklist

- [x] Home loads categories from the API (the request log shows `select=id,name,image&order=id.asc`).
- [x] After renaming *Bottles* to *Bottles & Flasks* in the data, reloading Home shows the new name with no source edit.
- [x] Without `.env`, the configuration error appears and the app doesn't crash.
- [x] A failed request shows the error message and Try again.
- [x] An empty response shows "No categories yet".
- [x] Tapping a live category still opens the matching local product list.
- [x] No `.env` or secret key is committed (`git ls-files | grep .env` lists only `.env.example`).
