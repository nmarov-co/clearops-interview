# 0011: Frontend mirrors the production stack with local replacements

- Status: Accepted

## Context

Production frontends use the same stack as this one but also depend on a family of private packages for UI
components, a data grid, translations, notifications, test helpers and shared tool configurations. This repository
must build from public registries only and must not reference any private package.

## Decision

Replace each private dependency with a small, generic local equivalent:

| Need | Local replacement |
|---|---|
| UI components | `src/common/ui/` with `Table`, `Pagination`, `TextInput`, `Select` |
| HTTP client | Typed Axios client in `src/config/api.ts` |
| Translations | `t(text, context)` and `tt(text, context, params)` in `src/config/base.ts`: pass-through with `{name}` interpolation |
| Test helpers | `wrapComponentInContext` and `mockResponse` in `src/testUtils/` |
| Tool configs | ESLint, Babel, Jest, Stylelint and webpack configs written out in `frontend/` |

## Consequences

- The repository is self-contained and installs from npm only.
- Local components are deliberately minimal; extend them rather than adding a UI library.
- Translation is a pass-through: there are no message catalogs, but all text already goes through `t`/`tt`.
