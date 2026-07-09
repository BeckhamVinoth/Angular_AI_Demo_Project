# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

Angular 18 standalone-component app (generated via Angular CLI 18.0.3). **Today**: a single-page dashboard (`DashboardComponent`) fetching real data via `HttpClient` from a local Express API in `mcp-server/` (`GET /api/dashboard/stats`, `GET /api/dashboard/activities`), proxied through `ng serve` via `proxy.conf.json`. The Express API currently serves fixture data (no real backend/database yet) — see `mcp-server/src/http.ts`. No state management library beyond Apollo/GraphQL is planned. **Target** (being layered on): GraphQL via Apollo Angular (would replace the current REST calls), Angular Material as the UI primitive layer, and visual tokens derived from Razorpay's Blade design system (Blade itself is React-only — see [docs/blade-design-system.md](docs/blade-design-system.md)). Docs marked "forward-looking" describe conventions to follow as that stack lands, not code that exists yet.

There is also a separate stdio MCP server (`dashboard-data-mcp`, registered in this project's Claude Code config) exposing `get_dashboard_stats`/`get_recent_activities` tools for AI-client consumption — it shares the same fixture data as the HTTP API but is not reachable from the browser (MCP is stdio-based, not HTTP).

## Commands

- `npm start` / `ng serve` — dev server at http://localhost:4200, auto-reloads on file changes.
- `ng build` — production build, output to `dist/dashboard-app`. Production is the `defaultConfiguration` (applies bundle budgets: 500kB warning/1MB error initial, 2kB/4kB per-component-style).
- `npm run watch` — development-configuration build in watch mode (no optimization, source maps on).
- `ng test` / `npm test` — runs unit tests via Karma + Jasmine in Chrome.
  - Run a single spec by narrowing with Karma's `--include` or by temporarily using `fdescribe`/`fit` in the spec file (standard Jasmine focusing).
- `ng generate component <name>` — scaffolds new pieces; components default to SCSS styling per `angular.json` schematics config.
- No lint script is configured in `package.json`. No e2e runner is configured.

## Where to look

| Working on...                                   | Read                                        |
|--------------------------------------------------|----------------------------------------------|
| Folder structure, routing, lazy loading, state   | [docs/architecture.md](docs/architecture.md) |
| Component/service code style, signals, naming    | [docs/angular-style.md](docs/angular-style.md) |
| Queries, mutations, Apollo, caching               | [docs/graphql.md](docs/graphql.md) |
| Buttons, tables, dialogs, forms, spacing, theming | [docs/ui-guidelines.md](docs/ui-guidelines.md) |
| Design tokens (spacing/type/radius scales)        | [docs/blade-design-system.md](docs/blade-design-system.md) |
| Unit/integration/e2e tests, mocking                | [docs/testing.md](docs/testing.md) |
| Change detection, bundle size, signals perf        | [docs/performance.md](docs/performance.md) |
| Step-by-step "how do I add a feature/dialog/PR"    | [docs/playbook.md](docs/playbook.md) |

## Architecture (summary — see docs/architecture.md for detail)

- **Standalone components throughout** — no `NgModule`s. Every component declares its own `imports` array (e.g. `app.component.ts` imports `RouterOutlet`; `dashboard.component.ts` has an empty `imports` array — it no longer needs `CommonModule`).
- **Bootstrap flow**: `src/main.ts` → `AppComponent` (`src/app/app.component.ts`), configured via `appConfig` in `src/app/app.config.ts` (providers: zone change detection with event coalescing, the router, and `provideHttpClient()`).
- **Routing**: `src/app/app.routes.ts` defines routes; `''` redirects to `'dashboard'`. `AppComponent`'s template is just a `<router-outlet />`, so all UI lives in routed feature components.
- **Feature components** live under `src/app/<feature>/` (e.g. `src/app/dashboard/`), each with its own `.ts`, `.html`, `.scss`, and `.spec.ts`. Follow this co-location pattern for new features.
- Angular's new control-flow syntax (`@for`, `@if`) is used in templates instead of `*ngFor`/structural directives — use this style for new templates.
- `DashboardComponent` fetches `stats`/`activities` via `DashboardDataService` (`src/app/dashboard/dashboard-data.service.ts`), bridged to signals with `toSignal()`. Follow this pattern (a per-feature `*-data.service.ts` using `inject(HttpClient)`) for new HTTP-backed features rather than putting `HttpClient` calls directly in components.

## Coding standard (mandated going forward — see docs/angular-style.md)

New code must use `inject()`, `ChangeDetectionStrategy.OnPush`, signals (`signal()`/`computed()`/`effect()`), and `input()`/`output()`/`model()` instead of decorator-based DI/inputs/outputs. `dashboard.component.ts` now follows this standard (`OnPush`, `inject()`, `toSignal()`) — treat it as the reference example, not tech debt.
