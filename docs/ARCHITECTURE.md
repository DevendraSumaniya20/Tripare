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
