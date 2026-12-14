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
