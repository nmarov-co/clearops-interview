# 0007: Frontend structure and state

- Status: Accepted

## Context

The frontend should follow the structure and state management patterns of the production UI stack so that
engineers moving between codebases find familiar patterns.

## Decision

- Folders under `src/`: `common/` (shared types and UI primitives), `components/` (feature components),
  `config/` (API client, translation helpers, routes, service endpoints), `hooks/`, `routes/` (one folder per route
  with `index.tsx` and `<Name>.module.less`), `stores/`, `styles/`.
- State lives in class-based MobX 6 stores with `makeObservable`/`makeAutoObservable`. Each store has an interface
  (for example `IPartsStore`). Singleton instances are exported from `src/stores/index.ts` and provided through a
  typed `StoreContext`, consumed with `useContext` (via `useStores`).
- Components are function components wrapped in `observer` when they read store state, otherwise `memo`.
- Routing uses React Router v5 (`Router`, `Switch`, `Route`) with a `history` instance.
- HTTP goes through the typed Axios client in `src/config/api.ts`; endpoint paths live in `src/config/services.ts`.

## Consequences

- Stores are testable without rendering, and components are testable with a store in context.
- React Router v5 and React 18 are older majors, kept on purpose to mirror production.
