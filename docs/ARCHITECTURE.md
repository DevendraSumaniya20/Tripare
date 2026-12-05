# Architecture

Clean Architecture with three layers plus shared `core`. Dependencies point inward only:
`presentation → domain ← data`. The domain layer has no React, React Native, or I/O imports.

```mermaid
flowchart LR
  subgraph presentation
    Screens --> Hooks --> Store
  end
  subgraph domain
    UseCases --> RepoInterfaces[Repository interfaces]
    Entities
  end
  subgraph data
    RepoImpl[Repository impl] --> Remote[Dog API v2]
    RepoImpl --> Local[(Local DB)]
    RepoImpl --> Mappers
  end
  Hooks --> UseCases
  RepoImpl -. implements .-> RepoInterfaces
```

Data flow: **API → Cache (local DB) → UI**. The UI always reads from the local cache; network sync writes into it.

## Folder layout

```
src/
├── app/            # Composition root: App.tsx, providers (store, navigation container, network listener)
├── core/           # Cross-cutting: config, errors, utils, theme
├── domain/         # Pure TS: entities, repository interfaces, use cases
├── data/           # remote (API client, DTOs), local (DB), mappers, repository impls
├── presentation/   # navigation (typed stack), screens, components, hooks, store (Redux Toolkit)
└── __tests__/
```

## Dependency rules

- `domain` imports nothing from `data`, `presentation`, or `app`.
- `data` imports `domain` (to implement its interfaces) and `core`.
- `presentation` imports `domain` and `core`, never `data` directly.
- `app` is the only place that wires concrete `data` implementations into `presentation`.
- Exception: RTK Query. `src/data/remote/dogApi.ts` is both the API client and a Redux slice, so
  `presentation` uses its generated hooks (`useGetBreedsQuery`, …) and the store registers its reducer.
  Hooks return domain entities only. Raw JSON never leaves `data/mappers`.

## API layer

```
src/core/config/api.ts        base URL, page size (48), timeout, retry count
src/core/utils/guards.ts      unknown → typed narrowing helpers (no `any`)
src/domain/entities/          Breed, Group: camelCase, nullable where the API is incomplete
src/data/mappers/             JSON:API payload (unknown) → domain entity; drops records without id/name
src/data/remote/baseQuery.ts  fetchBaseQuery + retry (exponential backoff; network/408/429/5xx only)
src/data/remote/dogApi.ts     createApi: getBreeds, getBreedById, getGroups
```

`getBreeds` fetches page 1 to read `meta.pagination.records`, fetches the rest in parallel, and
merges them into one normalized `EntityState<Breed>` (entity adapter, sorted by name, de-duplicated by id).
A failure on page 1 fails the query. A failure on a later page returns the pages that succeeded plus
`failedPages`, which drives the partial-failure banner. `getBreedById` upserts into the cached catalog.
