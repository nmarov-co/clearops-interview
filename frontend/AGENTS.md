# frontend/AGENTS.md

Rules for the React frontend. The root [AGENTS.md](../AGENTS.md) applies as well. Follow these conventions exactly;
reviewers check them.

## Layout

```
src/
├── appSettings.js          APP_TITLE, DEV_SERVER_PORT
├── index.tsx, App.tsx      bootstrap, providers, router
├── common/                 shared types (types.ts), supersessionTree.ts (links to trees) and UI primitives (ui/Table, ui/Pagination, ui/TextInput, ui/Select)
├── components/             feature components (Layout, PartsFilters, PartsTable, SupersessionTrees)
├── config/                 api.ts (typed Axios client), base.ts (t/tt), routes.ts, services.ts (endpoint paths)
├── hooks/                  useStores
├── routes/<Route>/         index.tsx + <Route>.module.less, tests in __tests__/
├── stores/                 MobX stores, interfaces, StoreContext, singletons in index.ts
├── styles/                 all.less (shared constants), global.less
└── testUtils/              wrapComponentInContext, mockResponse
__mocks__/axios.ts          re-exports jest-mock-axios
```

## State: MobX stores and StoreContext

- Stores are classes in `src/stores/` with an interface in `src/stores/interfaces.ts` (for example `IPartsStore`).
- Use `makeObservable` with explicit annotations (`observable`, `action`, `computed`).
- Singleton instances are exported from `src/stores/index.ts` as the `stores` object.
- Components read stores through `StoreContext` with `useContext`, via the `useStores()` hook. Never import a store
  singleton directly in a component.
- Mutate state in actions. After an `await`, wrap mutations in `runInAction`.

## Components

- Function components typed `React.FC<Props>`, with `displayName` set.
- Export as `observer(Component)` when the component reads store state, otherwise `memo(Component)`.
- Every function passed as a prop is wrapped in `useCallback` and has a JSDoc comment with a description,
  documented `@param`s and an explicit return type.
- Object and array props are wrapped in `useMemo`.
- Props interfaces carry JSDoc on the interface and each property.
- Route components live in `src/routes/<Route>/index.tsx` with a sibling `<Route>.module.less`.

## Files and types

- Every source file starts with a JSDoc block describing its purpose.
- No `any`. `strictNullChecks` is off (as in production), everything else is strict.
- Use the typed API client in `src/config/api.ts` and endpoint paths from `src/config/services.ts`.

## Text

- All user-visible text goes through `t(text, context)` or `tt(text, context, params)` from `src/config/base.ts`,
  inside components (not at module level). `tt` interpolates `{name}` placeholders.

## Styles

- Less CSS modules named `*.module.less`. Import shared constants with `@import (reference) '../../styles/all.less';`.
- Import pattern:
  ```ts
  import importedStyles from './Parts.module.less';
  const styles: Styles = importedStyles;
  ```
- Use the variables from `all.less` instead of hard-coded colors and spacing.

## Test ids

- Every interactive element and every state container (loading, error, empty) has a stable `data-testid`.
- Existing ids are a contract with the e2e tests: do not rename or remove them. Add new ones for new elements.

## Formatting

Tabs (size 4), LF, single quotes, semicolons, no trailing commas, print width about 120. ESLint and Stylelint enforce
most of it: `yarn eslint`, `yarn stylelint`.

## Tests

- Jest + React Testing Library + jest-dom; tests live in `__tests__/` next to the code, fixtures in `__tests__/data.ts`.
- Structure with `describe`/`it`. Render with `wrapComponentInContext(<Component />, stores)`.
- HTTP: `mockAxios` (jest-mock-axios via `__mocks__/axios.ts`). Respond with `mockResponse(data)`; call
  `mockAxios.reset()` in `afterEach`.
- Use `waitFor` for async UI and `runInAction` to set up store state.
- Commands: `yarn test`, `yarn build:types`, `yarn eslint`, `yarn stylelint`, `yarn prd:build`, `yarn dev:server`.
- Dependencies: Yarn classic with a committed `yarn.lock`; install with `yarn install --frozen-lockfile`.
