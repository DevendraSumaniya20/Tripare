# Architecture

Clean Architecture with three layers plus shared `core` and a composition root (`app`).
Dependencies point inward: `presentation → domain ← data`. `domain` is plain TypeScript with no React,
React Native or I/O.

```mermaid
flowchart LR
  subgraph app [app: composition root]
    App[App.tsx] --> Sync[useOfflineSync]
    App --> Theme[useThemePreferencePersistence]
    App --> Net[useNetworkListener]
    App --> Prefetch[useImagePrefetch]
  end
  subgraph presentation
    Screens --> Hooks[hooks / useTheme]
    Screens --> Store[(Redux store: filters, settings, network)]
    Screens --> RTKHooks[RTK Query hooks]
  end
  subgraph domain
    Entities[Breed, Group]
    UseCases[breedFilters, breedList, breedSize]
  end
  subgraph data
    Api[dogApi: createApi] --> Base[baseQuery: fetch + retry]
    Api --> Mappers[mappers: unknown → entities]
    Api --> Local[catalogStorage: AsyncStorage]
  end
  Base -->|HTTPS| DogAPI[(dogapi.dog v2)]
  Local --> Disk[(AsyncStorage)]
  Screens --> UseCases
  RTKHooks --> Api
  Sync --> Local
  Sync --> Api
  Net --> Store
```

## Data flow: API → Cache → UI

```mermaid
sequenceDiagram
  participant UI as Screens
  participant RQ as RTK Query cache
  participant AS as AsyncStorage
  participant API as Dog API
  Note over UI,AS: App launch
  AS->>RQ: hydrate catalog/breeds + catalog/groups (upsertQueryData)
  RQ->>UI: render list from disk (works offline)
  Note over RQ,API: Online, or offline → online
  RQ->>API: GET /breeds?page[number]=1&page[size]=48
  RQ->>API: pages 2..6 in parallel (retry with backoff)
  API-->>RQ: merged, de-duplicated, sorted EntityState<Breed>
  RQ->>AS: save snapshot (merge over old snapshot if some pages failed)
  RQ->>UI: re-render, "Last synced just now"
```

The UI only reads from the RTK Query cache. The network and the disk both write into that cache, never into
the screens directly.

## Folder layout

```
src/
├── app/                      Composition root
│   ├── App.tsx               Providers, theme, deep linking, hydration gate
│   └── providers/            useOfflineSync, useNetworkListener, useThemePreferencePersistence, useImagePrefetch
├── core/
│   ├── config/api.ts         Base URL, page size, timeout, retry count
│   ├── theme/                colors.ts (light/dark tokens), fonts, spacing, radius, font sizes, columns
│   └── utils/                guards (unknown → typed), relative time, prefetch pool
├── domain/
│   ├── entities/             Breed, Group (camelCase, nullable where the API is incomplete)
│   └── usecases/             breedFilters (matching), breedList (sections), breedSize (size bands)
├── data/
│   ├── remote/               dogApi (RTK Query endpoints), baseQuery (fetch + retry)
│   ├── mappers/              JSON:API payloads → entities, tolerant of missing fields
│   └── local/                keyValueStorage (typed JSON over AsyncStorage), catalogStorage (snapshot schema)
├── presentation/
│   ├── navigation/           Stack + floating tab bar, typed params
│   ├── screens/              BreedList, BreedDetail, Filters, More
│   ├── components/           BreedCard, Chip, Section / Card / InfoRow, skeletons, masonry, hero carousel,
│   │                         image viewer, banners, empty states, error boundary
│   ├── hooks/                useCatalog, useTheme, useDebouncedValue, useNow
│   ├── store/                Redux store + filters / settings / network slices
│   └── icons.ts              the 11 lucide icons in use, imported one by one
├── test-utils/               mockFetch shared by the tests
└── __tests__/
```

## Dependency rules

- `domain` imports nothing from `data`, `presentation` or `app`.
- `data` imports `domain` and `core`.
- `presentation` imports `domain` and `core`. **Exception:** RTK Query is both the API client and a Redux slice,
  so screens use its generated hooks (`useGetBreedsQuery`…) and the store registers its reducer. Those hooks
  return domain entities only; raw JSON never leaves `data/mappers`.
- `app` wires it all together: it is the only layer that touches persistence and connectivity side effects.
- Screens read the catalog through `useCatalog` (sorted breed and group arrays plus the raw queries) and lay out
  content with the shared `Section`, `Card` and `InfoRow`, so every screen has the same spacing and type.

## Screens

| Screen | Route | Highlights |
|---|---|---|
| Breed list | Tabs › Breeds (`tripare://breeds`) | debounced search, group "story" row, filter button + badge, sectioned FlashList grid, pull to refresh, sync label, offline / partial-failure banners, skeletons |
| Filters | modal (`tripare://filters`) | groups, size bands, coat, hypoallergenic, minimum trait scores, live "Show N breeds" |
| Breed detail | stack (`tripare://breed/<id>`) | auto-scrolling photo carousel header, Overview / Traits / Gallery tabs, masonry photos, full-screen viewer with attribution, safe-area header that fades in on scroll |
| More | Tabs › More (`tripare://more`) | System / Light / Dark theme, offline data stats, Sync now, data credits |
