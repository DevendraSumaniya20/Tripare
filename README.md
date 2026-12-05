# Tripare – Dog Breed Explorer

An offline-first React Native app (bare CLI, TypeScript strict) for browsing all 283 breeds from the
[Dog API v2](https://dogapi.dog/docs/api-v2). You can search, filter by group, size, coat, hypoallergenic
and temperament, and open any breed for its details, trait scores and a photo gallery with attribution.
Everything keeps working without a network after the first sync.

| Light | Dark | Filters | Filters applied |
|---|---|---|---|
| ![List, light](docs/screenshots/01-list-light.jpg) | ![List, dark](docs/screenshots/02-list-dark.jpg) | ![Filters](docs/screenshots/03-filters-sheet.jpg) | ![Filtered list](docs/screenshots/04-filters-applied.jpg) |

| Detail | Traits | Gallery | Offline banner |
|---|---|---|---|
| ![Detail overview](docs/screenshots/05-detail-overview.jpg) | ![Detail traits](docs/screenshots/06-detail-traits.jpg) | ![Detail gallery](docs/screenshots/07-detail-gallery.jpg) | ![Offline banner](docs/screenshots/09-offline-banner.jpg) |

## Quick Start

Requirements: Node ≥ 22.11, Xcode with CocoaPods (iOS) or Android Studio (Android).

```bash
npm install
cp .env.example .env
cd ios && bundle install && bundle exec pod install && cd ..   # iOS, first run only
npm run ios   # or: npm run android
```

Other commands:

```bash
npm test             # Jest: unit + app-flow tests
npm run lint
npx tsc --noEmit     # typecheck
maestro test .maestro/critical-flow.yaml      # E2E on a running simulator/emulator
maestro test .maestro/offline-android.yaml    # offline cold start (Android, uses airplane mode)
```

### Run on a physical iPhone

Sign with your own Apple team, build Release (the JS is bundled, so it runs without Metro), and install:

```bash
cd ios
xcodebuild -workspace Tripare.xcworkspace -scheme Tripare -configuration Release \
  -destination id=<DEVICE_UDID> -allowProvisioningUpdates \
  DEVELOPMENT_TEAM=<YOUR_TEAM_ID> CODE_SIGN_STYLE=Automatic build
xcrun devicectl device install app --device <DEVICE_UDID> \
  ~/Library/Developer/Xcode/DerivedData/Tripare-*/Build/Products/Release-iphoneos/Tripare.app
```

On first launch, trust the developer certificate on the phone: **Settings → General → VPN & Device
Management**. `xcrun devicectl list devices` shows the UDID.

### Troubleshooting

- **"Symbol not found" on launch, or `Undefined symbols … facebook::react::Sealable` when switching between
  Debug and Release.** React Native swaps its prebuilt React, Hermes and dependency frameworks per
  configuration and tracks the current flavour in `ios/Pods/*/.last_build_configuration`. `pod install` can
  remove those markers while the Release flavour stays on disk. Write the real flavour into the markers
  (`printf Release > ios/Pods/<pod>/.last_build_configuration` for `React-Core-prebuilt`, `hermes-engine` and
  `ReactNativeDependencies`) and build again; the next build swaps in the correct frameworks.
- **Adding a font:** drop the `.ttf` into `assets/fonts/` and run `npx react-native-asset` to link it on
  both platforms.

## Architecture Overview

The code follows Clean Architecture. `domain` holds plain TypeScript entities (`Breed`, `Group`) and use
cases (filter matching, list sectioning, size bands) with no React or I/O. `data` talks to the outside world:
- an RTK Query API slice fetches and merges the six paginated breed pages with retry and backoff;
- mappers turn the API's messy JSON (read as `unknown`) into clean entities;
- a small storage module persists the catalog to AsyncStorage.

`presentation` holds the screens, components and Redux slices for UI state. `app` is the composition root
that wires up providers, theme, deep links and the offline sync.

Data flows **API → cache → UI**. The screens only ever read from the RTK Query cache. On launch the cache is
seeded from AsyncStorage, so the list appears instantly and works offline. Then, and every time the device
comes back online, the app syncs from the API and saves the result. If some pages fail, the fresh data is
merged over the saved copy and a banner offers a retry.

```mermaid
flowchart LR
  API[(Dog API v2)] -->|6 pages, retry + backoff| RQ[RTK Query cache<br/>normalized EntityState]
  Disk[(AsyncStorage<br/>catalog snapshot)] -->|hydrate on launch| RQ
  RQ -->|save after every sync| Disk
  RQ --> UI[Screens: list · filters · detail · more]
  Net[NetInfo] -->|offline → online| RQ
```

More detail: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Key Technical Decisions

- **State: Redux Toolkit + RTK Query.** One store holds both the API cache (request de-duplication,
  `refetch`, `upsertQueryData` for seeding from disk) and the UI state shared across screens (filters, theme,
  network). `createEntityAdapter` provides the normalized breed and group cache.
- **Database: AsyncStorage v3.** The app loads the whole 283-row catalog at start and replaces it after each
  sync, with no relational queries. Filtering runs in memory in well under a frame, so SQLite would add a
  schema and migrations for no gain. The snapshot is versioned and validated on read.
- **Offline sync:**
  1. Hydrate from disk before the first screen renders.
  2. Sync when online, and again automatically on reconnect.
  3. Persist every success.
  4. Merge partial failures over the old snapshot.
  5. Show "Last synced 2 hours ago" and offline / partial-failure banners.
- **Images:** list cards use the `medium` variant (450×600), prefetched after each sync on non-metered
  connections so the list has photos offline. `large` loads on demand for the detail hero carousel and the full-screen
  viewer. The native disk caches are capped at 150 MB on both platforms.
- **UI:** a custom floating tab bar and screens built from small shared pieces (`Section`, `Card`, `InfoRow`,
  `Chip`, skeletons). DM Serif Display for titles, `lucide-react-native` icons imported one by one so the
  bundle only carries the 11 icons in use. Light/dark tokens meet WCAG AA contrast.

All decisions and trade-offs: [docs/DECISIONS.md](docs/DECISIONS.md).

## Performance Report

| | |
|---|---|
| JS bundle (iOS, production) | 1.95 MB minified · 491 KB gzipped · app code 82 KB (4.3%) |
| Startup with cached data | first frame 0.75–0.95 s · list on screen ~3 s (Android emulator, release) |
| Memory | 140 MB idle → 189 MB after scrolling all 283 cards (Android emulator, release) |
| FPS | emulator renders in software, so FPS needs a physical device ([why](docs/PERFORMANCE.md#fps-during-scroll)) |

Full breakdown, methodology and open items: [docs/PERFORMANCE.md](docs/PERFORMANCE.md).

## Testing

- **Jest** (`src/__tests__`, 31 tests):
  - mappers against the real data's gaps;
  - filter combinations;
  - the 6-page merge, persistence and partial-sync merge;
  - masonry layout, hero carousel paging and prefetch pool;
  - app flows: online, offline start from saved data, theme switch.
  - `src/test-utils/mockFetch.ts` is the one fake `fetch` the API and app tests share.
- **Maestro E2E** (`.maestro/`): search → open a breed → traits → gallery → photo viewer, plus an Android
  offline cold-start flow. `screenshots.yaml` regenerates the images above: run it with
  `--test-output-dir /tmp/shots`, then copy `/tmp/shots/**/takeScreenshot/*.png` into `docs/screenshots/`.
- **CI:** GitHub Actions runs the typecheck, lint and tests on every push and PR.

## Project structure

```
tripare/
├── docs/                ARCHITECTURE.md · DECISIONS.md · PERFORMANCE.md · screenshots/
├── src/
│   ├── app/             composition root + providers
│   ├── core/            config, theme tokens (colors, fonts, spacing), utils
│   ├── domain/          entities + use cases
│   ├── data/            RTK Query API, mappers, AsyncStorage
│   ├── presentation/    screens, components, hooks, navigation, store, icons.ts
│   ├── test-utils/      shared test helpers
│   └── __tests__/
├── assets/fonts/        DM Serif Display + OFL licence
├── .maestro/            E2E flows
├── .github/workflows/   CI
├── .env.example
└── package.json
```
