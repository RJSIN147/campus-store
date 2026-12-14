# CampusStore

CampusStore is a mobile app for browsing campus essentials: stationery, snacks, study gear, bottles and hostel-room items. It is a **browsing** interface. There is no checkout.

Built with Expo (SDK 58), Expo Router, TypeScript and React Native core components styled with `StyleSheet`.

## Run it

```bash
npm install
npx expo start
```

Open the app in Expo Go, an Android emulator or an iOS simulator. Type checking: `npx tsc --noEmit`. Linting: `npx expo lint`.

## Milestones

| Tag | Milestone |
|---|---|
| `assignment-1` | Static Home shell |
| `assignment-2` | Controlled search and reusable category grid |
| `assignment-3` | Stack and Tabs navigation with a dynamic category route |
| `assignment-4` | Typed products, category filtering and a reusable ProductCard |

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
