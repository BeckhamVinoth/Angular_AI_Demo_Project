# Architecture

## What exists today

The app is a single Angular CLI-generated project (`ng new`, Angular 18.0.3) with no `NgModule`s — every component is `standalone: true`.

```
src/
  app/
    app.component.ts/.html/.scss/.spec.ts   # root shell, template is just <router-outlet />
    app.config.ts                            # ApplicationConfig: providers
    app.routes.ts                             # Routes array
    dashboard/
      dashboard.component.ts/.html/.scss/.spec.ts
      dashboard-data.service.ts                # HttpClient-based data service
  index.html
  main.ts                                     # bootstrapApplication(AppComponent, appConfig)
  styles.scss                                 # global styles
proxy.conf.json                               # ng serve dev proxy: /api -> http://localhost:4300
mcp-server/                                   # standalone Node project, see below
```

**Bootstrap flow**: `src/main.ts` calls `bootstrapApplication(AppComponent, appConfig)`. `appConfig` (`app.config.ts`) provides `provideZoneChangeDetection({ eventCoalescing: true })`, `provideRouter(routes)`, and `provideHttpClient()`. `AppComponent`'s entire template is `<router-outlet />` — no chrome, no shared layout — so all visible UI lives inside routed feature components.

**Routing**: `app.routes.ts` has exactly two entries — `''` redirects to `'dashboard'`, and `'dashboard'` renders `DashboardComponent` directly (eager, not lazy). There is no route nesting, no guards, no resolvers yet.

**Data**: `DashboardComponent` fetches `stats`/`activities` through `DashboardDataService` (`dashboard/dashboard-data.service.ts`), which uses `inject(HttpClient)` to call `GET /api/dashboard/stats` and `GET /api/dashboard/activities`. The component bridges those `Observable`s to signals via `toSignal()`. In development, `ng serve`'s `proxyConfig` (`proxy.conf.json`) forwards `/api/*` to `http://localhost:4300`, where a small Express server (`mcp-server/src/http.ts`) serves the data — currently from in-memory fixtures (`mcp-server/src/fixtures/`), not a real database. There is no production deployment story for that Express server yet.

**Separately**, `mcp-server/` also runs a stdio MCP server (`mcp-server/src/index.ts`, registered in Claude Code's project config as `dashboard-data`) exposing the same data as MCP tools (`get_dashboard_stats`, `get_recent_activities`) for AI-client consumption. It shares the fixtures with the HTTP server but is a separate process/entrypoint — MCP's stdio transport is not reachable from the browser, so it plays no role in the Angular app's data flow.

**Dependency flow today**: `main.ts` → `appConfig` → `AppComponent` → `RouterOutlet` → `DashboardComponent` → `DashboardDataService` → (HTTP, proxied) → `mcp-server`'s Express app → fixtures.

## Planned structure (forward-looking)

As GraphQL (Apollo Angular) and additional features land, adopt this layout:

```
src/app/
  core/                    # app-wide singletons, instantiated once
    graphql/               # Apollo client provider, links (auth/error), provideApollo() wiring
    interceptors/           # e.g. auth token attach, error normalization
  shared/                  # reusable, feature-agnostic building blocks
    components/            # Angular Material wrapper components styled to Blade tokens
    directives/
    pipes/
  features/
    <feature-name>/
      <feature-name>.component.ts/.html/.scss/.spec.ts
      <feature-name>.routes.ts       # if the feature has sub-routes
      graphql/                        # *.graphql operation files + generated types
```

`dashboard/` should move under `features/dashboard/` when a second feature is added — don't restructure for a single feature.

**Lazy loading**: once there's more than one top-level route, switch from eager `component:` route entries to Angular 18's functional lazy loading:

```ts
{ path: 'dashboard', loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent) }
```

Use `loadChildren` with a nested `*.routes.ts` file when a feature grows sub-routes.

**Feature boundaries**: a feature owns its component(s), its `.graphql` operations, and any feature-local services. Feature code must not import from another feature directly — shared logic goes in `shared/` or `core/`.

**API flow / request lifecycle** (once Apollo lands): component (via a signal derived with `toSignal()`) → Apollo `watchQuery`/`mutate` → Apollo Link chain (auth link → error link → HTTP link) → GraphQL endpoint. Responses are cache-normalized by Apollo (`__typename` + `id`); components read cache-backed signals rather than managing their own async state. See [graphql.md](graphql.md) for detail.

> **ASSUMPTION:** No state-management library has been chosen. Default to Apollo's normalized cache plus local component signals for UI-only state (toggles, form drafts). Only introduce a dedicated state library (NgRx/Akita/etc.) if cross-feature shared client state grows large enough that cache-derived signals become unwieldy — that threshold hasn't been reached in this repo.

## Best practices

- Keep `app.routes.ts` as the single source of top-level routes; nest feature sub-routes in a `<feature>.routes.ts` loaded via `loadChildren`.
- New features go under `features/`; anything reused by 2+ features moves to `shared/`.
- Singletons (Apollo client, interceptors, app-wide config) belong in `core/`, provided once via `app.config.ts`.

## Anti-patterns

- Don't add a second `AppComponent`-level template with shared chrome (header/sidenav) without first deciding it via a real design — right now `AppComponent` is intentionally just a router outlet.
- Don't let a feature component import another feature's component or service directly — route between them instead.
- Don't reach for a state-management library before the Apollo-cache-plus-signals approach has actually failed.

## Checklist

- [ ] New feature lives under `features/<name>/`, not loose in `app/`.
- [ ] Route added via `loadComponent`/`loadChildren`, not an eager `component:` entry, once there's more than one route.
- [ ] Shared UI/logic used by 2+ features lives in `shared/`, not duplicated.
- [ ] No feature imports another feature's internals.
