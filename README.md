# Tripare – Dog Breed Explorer

Offline-first React Native (bare CLI + TypeScript) app for browsing 283 dog breeds from the Dog API v2.

## Quick Start

```bash
npm install
cp .env.example .env
cd ios && bundle install && bundle exec pod install && cd ..  # iOS only, first run
npm run ios  # or npm run android
```

## Architecture Overview

Clean Architecture: `presentation → domain ← data`. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Key Technical Decisions

See [docs/DECISIONS.md](docs/DECISIONS.md).

## Performance Report

See [docs/PERFORMANCE.md](docs/PERFORMANCE.md).

## Screenshots

_TBD_
