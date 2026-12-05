# Technical Decisions

## Framework
Bare React Native (React Native CLI) + TypeScript strict mode.

## State management
Redux Toolkit + react-redux. Rationale: _TBD_

## Navigation
React Navigation stack navigator (`@react-navigation/stack`), typed via `RootStackParamList`.

## UI utilities
- `react-native-size-matters` for scaled sizing (`ScaledSheet`, `@s` / `@vs` / `@ms`).
- `react-native-material-ripple` for touch feedback.

## Persistence
`@react-native-async-storage/async-storage` v3, one named database (`createAsyncStorage('tripare')`).
`src/data/local/keyValueStorage.ts` stores JSON and validates every read with a type guard;
corrupt or unexpected values read as missing. Repositories in `src/data/repositories` implement
the interfaces in `src/domain/repositories`. Rationale: _TBD_

## API layer
RTK Query (`@reduxjs/toolkit/query`) on top of the existing Redux Toolkit store.

- **Page size 48:** the API defaults to 30/page (10 pages). `page[size]=48` gives the 6 pages the brief describes.
- **Normalized cache:** `createEntityAdapter` for breeds and groups.
- **Retry:** RTK `retry` with a `retryCondition`: up to 3 retries for network errors, 408, 429 and 5xx.
  4xx and bad payloads fail fast.
- **Messy data:** a survey of all 283 live records found 1 breed without coat or traits, 4–6 without heights,
  61 images with null author, 197 with null license URL, and up to 10 images per breed.
  Mappers read from `unknown` with type guards and map gaps to `null` instead of crashing.

## Offline sync strategy
_TBD_

## List performance: payload richness per row
`@shopify/flash-list` v2 (JS-only, cell recycling) with `getItemType` separating section headers from cards
and `overrideItemLayout` making headers span all columns. Each row carries a full `Breed` (traits, coat,
origin, up to 10 images), so cards are `memo`'d, derive only cheap values (size band, first two
temperament tags), and filtering/sectioning runs once per input change in `buildBreedListItems` (memoized).
Columns: 2 on phones, 3 at ≥600pt, 4 at ≥900pt.

## Filters
State lives in a Redux `filters` slice so the list, the group story row and the Filters modal share it.
Matching (`src/domain/usecases/breedFilters.ts`) is OR within a category and AND across categories.
A breed missing the data a filter needs (no weight, no hypoallergenic flag, unrated trait) is excluded
while that filter is on. "Wire" matches `coat.type`, since the API has no `wire` coat length.

## Detail gallery
Masonry grid (2 columns, greedy shortest-column placement, staggered tile ratios) using the **medium**
variant. Tapping opens a full-screen swipeable viewer on the **large** variant with author, license and
source links for every photo.

## UI theme
`src/core/theme/colors.ts` holds light and dark tokens (warm off-white canvas, white cards, one orange
accent). Screens pick tokens via `useTheme`; sizes come from `react-native-size-matters`.

## Image caching
Variants: thumb 200×200, medium 450×600, large 900×1200 (WebP, ~20 / 60 / 195 KB).
List cards use **medium**: it matches the 3:4 card and stays sharp at 2 columns. Group avatars use **thumb**.
Currently React Native's built-in HTTP image cache. Size-limited disk cache: _TBD_
