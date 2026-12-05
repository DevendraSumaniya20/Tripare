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
_TBD_

## Image caching
_TBD_
