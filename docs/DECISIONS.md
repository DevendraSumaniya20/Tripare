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
_TBD_

## API layer
_TBD_

## Offline sync strategy
_TBD_

## List performance: payload richness per row
_TBD_

## Image caching
_TBD_
