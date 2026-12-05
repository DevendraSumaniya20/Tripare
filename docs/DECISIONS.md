# Technical Decisions

Each decision lists what was chosen, why, and what was traded away.

## Framework: bare React Native CLI + TypeScript strict

- React Native 0.88 (New Architecture), created with `@react-native-community/cli`. No Expo.
- The API base URL lives in `src/core/config/api.ts`. `.env.example` documents it, but bare React Native
  needs `react-native-config` to read `.env`; add it when a second environment (staging) exists.
- `strict: true` via `@react-native/typescript-config`. No `any` in `src/`: untrusted JSON enters as
  `unknown` and is narrowed by the guards in `src/core/utils/guards.ts`.

## State management: Redux Toolkit (+ RTK Query)

**Why:**
- The data layer (RTK Query) and the UI state (filters, theme, network status) live in **one store**, so
  the list, the Filters modal and the group row all read the same filter state without prop drilling.
- RTK Query gives request de-duplication, cache lifetimes, `refetch`, and `upsertQueryData` for seeding
  the cache from disk. Building the same on Zustand/Jotai would mean hand-writing a cache.
- `createEntityAdapter` gives the **normalized cache** the brief asks for (`ids` + `entities`) with
  sorted selectors.

**Trade-off:** more boilerplate than Zustand. Redux's dev-only immutability/serializability checks walk the
whole 283-breed state on every action. Measured at 34–38 ms, over their 32 ms budget, so the RTK Query
slice is excluded and the budget raised to 128 ms (`src/presentation/store/index.ts`). Production builds
don't run these checks.

## Persistence: AsyncStorage v3

**Why AsyncStorage over SQLite/WatermelonDB:**
- The access pattern is "load the whole catalog at start, replace it after sync". There are no relational
  queries: filtering and search run in memory over 283 rows, which takes well under a frame.
- One read on launch is fast and simple: the 283-breed snapshot is 1.6 MB of JSON and parses in ~7 ms (Node, measured). SQLite would add a native schema, migrations and
  row mapping for no query benefit at this size.
- v3 stores data in a named SQLite-backed database (`createAsyncStorage('tripare')`), so there's no 2 MB
  per-key ceiling.

**Trade-off:** if the catalog grew to tens of thousands of rows, or needed partial updates and indexed queries,
SQLite (e.g. `op-sqlite`) would win.

### Schema

| Key | Shape | Written |
|---|---|---|
| `catalog/breeds` | `{ version: 1, savedAt: number, breeds: Breed[] }` | after every successful `getBreeds` |
| `catalog/groups` | `{ version: 1, groups: Group[] }` | after every successful `getGroups` |
| `settings/themePreference` | `"system" \| "light" \| "dark"` | whenever the user changes it |

- `Breed` / `Group` are the domain entities (`src/domain/entities`), already cleaned by the mappers.
- **Versioning:** `CATALOG_SCHEMA_VERSION` in `src/data/local/catalogStorage.ts`. A stored snapshot with a
  different version is ignored, which forces a refetch instead of crashing on an old shape.
- **Validation on read:** every row needs a string `id` and `name`, otherwise the snapshot reads as missing.

## API layer: RTK Query with retry

- `fetchBaseQuery` + `retry` (`src/data/remote/baseQuery.ts`): exponential backoff with jitter (RTK
  default, ~300 ms × 2^attempt), up to **3 retries**, only for network errors, timeouts, 408, 429 and 5xx.
  Other 4xx errors and bad payloads fail fast. 15 s timeout.
- **Merging the 6 pages:** `getBreeds` fetches page 1 (to read `meta.pagination.records`), then pages 2–6
  in parallel. The results merge into one `EntityState<Breed>`, sorted by name and de-duplicated by id.
- **Page size 48:** the API defaults to 30/page (10 pages). `page[size]=48` gives the brief's 6 pages.
- **Messy data:** a survey of all 283 live records found:
  - 1 breed with no coat or traits;
  - 4–6 breeds with no heights;
  - 61 images with a null author and 197 with a null license URL;
  - up to 10 images per breed.
  
  Mappers (`src/data/mappers`) read from `unknown`, map every gap to `null`, swap reversed ranges, and drop
  only records with no id or name.

## Offline sync strategy

1. **Hydrate first.** On launch, `useOfflineSync` reads `catalog/*` from AsyncStorage and seeds the RTK Query
   cache with `upsertQueryData` before any screen mounts. The list renders from disk, so it works fully
   offline and stays under 3 s to interactive.
2. **Then sync.** Once hydrated, it force-refetches breeds and groups if online.
3. **Background sync on reconnect.** NetInfo updates `network.isOnline`, and an offline→online transition
   triggers the same refetch automatically.
4. **Persist every success.** The queries save their result to disk.
5. **Partial failures.** If page 1 fails, the query errors but RTK Query keeps the cached data, and the list
   shows a "Couldn't refresh" banner. If a later page fails, the fresh pages are merged over the saved
   snapshot, so no breeds disappear. `failedPages` drives a "Some breeds couldn't be loaded" banner with Retry.
6. **Freshness.** `fetchedAt` is persisted as `savedAt` and shown as "Last synced 2 hours ago" in the list
   header and on the More tab. It re-renders every minute.

## Image caching

| Variant | Size | Used for | When it's fetched |
|---|---|---|---|
| thumb | 200×200, ~20 KB | group avatars | on demand |
| medium | 450×600, ~60 KB | list cards, masonry tiles, hero placeholder | **prefetched after each sync** |
| large | 900×1200, ~195 KB | detail hero carousel, full-screen viewer | on demand only |

- **Prefetch:** after each sync, the first photo of every breed is prefetched in `medium` (~17 MB for 283
  breeds), 4 at a time, so the list has photos offline. It's skipped on metered connections
  (NetInfo `isConnectionExpensive`).
- **Upgrade:** each slide of the detail hero carousel shows the cached `medium` immediately and the
  `large` loads over it (progressive). The carousel renders at most 3 slides at a time (`windowSize`),
  so only the visible photo and its neighbours are decoded.
- **Size limits (native):**
  - iOS: `URLCache.shared` capped at 30 MB memory / 150 MB disk (`AppDelegate.swift`). RN's image loader
    uses that session cache.
  - Android: Fresco main disk cache capped at 150 MB through `MainPackageConfig` (`MainApplication.kt`).
  - Both evict least-recently-used entries past the limit.

## List performance: payload richness per row

Rows aren't flat records: each `Breed` carries 11 traits, coat, origin, ranges and up to 10 images with
attribution. The cost is per-row richness, not row count.

- `@shopify/flash-list` v2 recycles cells. `getItemType` keeps headers and cards in separate recycle
  pools, and `overrideItemLayout` makes headers span all columns.
- Cards are `memo`'d and derive only cheap values (size band, two temperament tags). The full `Breed`
  object is passed by reference, never copied.
- Filtering and sectioning (`buildBreedListItems`) run once per filter/search change, in memory, memoized.
  Search is debounced 250 ms.
- Images are fixed-size boxes (`aspectRatio`), so decoding never reflows a row. `LoadingImage` is keyed by
  image id, so a recycled cell never flashes the previous breed's photo.
- Columns: 2 on phones, 3 at ≥600 pt, 4 at ≥900 pt.

## Navigation

- React Navigation 7: a JS stack (`@react-navigation/stack`) with Tabs → BreedDetail, and
  Filters as a modal.
- Bottom tabs (Breeds, More) use a custom floating tab bar.
- **Type-safe:** `RootStackParamList` / `TabParamList` plus a global `ReactNavigation.RootParamList`
  declaration, so `navigate('BreedDetail', { breedId })` is checked at compile time.
- **Deep links:** `tripare://breeds`, `tripare://breed/<id>`, `tripare://filters`, `tripare://more`.

## Error handling

- Every screen is wrapped in an `ErrorBoundary` (`withErrorBoundary` in `RootNavigator.tsx`) with a themed
  "Try again" fallback.
- Network and parse errors surface as banners or empty states. Persistence failures are swallowed:
  the app falls back to the network.

## Detail hero carousel

- The header photo auto-advances every 4 s through all of the breed's photos and loops back to the first
  (`src/presentation/components/HeroCarousel.tsx`).
- Swiping still works: autoplay pauses while the user touches it, and the 4 s timer restarts after a swipe.
- It also stops when the screen loses focus, while the full-screen viewer is open, and entirely when the OS
  **Reduce Motion** setting is on.
- Tapping a slide opens the full-screen viewer at that photo with its attribution.

## Filters

- Filter state lives in a Redux `filters` slice, so the list, the group row and the Filters modal share it.
- Matching is OR within a category and AND across categories.
- A breed missing the data a filter needs is excluded while that filter is on.
- "Wire" matches `coat.type`, because the API never uses `wire` as a coat length.
- **Size bands:** average adult weight across the male and female ranges.
  - small: < 10 kg
  - medium: < 25 kg
  - large: < 45 kg
  - giant: ≥ 45 kg

## UI

- **Theme:** `src/core/theme/colors.ts` holds light and dark tokens: a warm off-white canvas, white cards and
  one orange accent, tuned per theme for contrast (WCAG AA):
  - Light: burnt orange `#C2481A`. White text on it is 4.96:1; as text on the cream background, 4.65:1.
  - Dark: soft orange `#FF9A66` with dark ink on it (8.2:1); as text on the near-black background, 9.0:1.
  - The first orange (`#F2844F`) scored only 2.4–2.6:1 and was hard to read. Users pick **System / Light / Dark** on the More tab. The choice persists, and System
  follows the device.
- **Type:** screen titles, breed names and section headers use **DM Serif Display** (SIL Open Font
  License, `assets/fonts/OFL.txt` ships with it). Body text stays on the system font for legibility.
- **Icons:** `lucide-react-native` on `react-native-svg`. The tab bar, search, filters, back, close,
  empty states and banners all use one consistent stroke icon set. Icons are imported one by one through
  `src/presentation/icons.ts`. Importing from the package root pulled in all ~1,800 icons (1.8 MB, half of the
  bundle), because Metro does not tree-shake.
- **Shared building blocks:** `Section`, `Card` and `InfoRow` (`components/Section.tsx`) are used by More,
  Filters and the detail screen; `useCatalog` gives the list and Filters screens the same breed and group arrays.
- **Copy:** short, plain labels ("Dog breeds", "You're offline. Showing saved breeds.", "No matches").
- **Sizing:** `react-native-size-matters` (`moderateScale`) for responsive spacing and type.
- **Touch feedback:** `react-native-material-ripple`.
- **Loading:** skeleton loaders match each component's footprint (cards, group row, detail). All of them
  share one native-driver pulse animation.

## Testing

- Jest unit and integration tests in `src/__tests__`: mappers, filters, masonry layout, prefetch, the RTK
  Query page merge with persistence and partial-sync merge, and app-level flows (online, offline start,
  theme). The API and app tests share one fake `fetch` (`src/test-utils/mockFetch.ts`).
- Maestro E2E: `.maestro/critical-flow.yaml` (iOS/Android) and `.maestro/offline-android.yaml`.
- CI: GitHub Actions runs the typecheck, lint and tests.
