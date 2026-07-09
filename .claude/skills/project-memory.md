# Project Memory

Strictly reflects this repository's actual current state. Nothing below is aspirational — sections/bullets for conventions not present in the repo are omitted rather than invented.

# Architecture

- Single Angular CLI-generated application, no monorepo, no `NgModule`s.
- Standalone-components-only architecture: every component sets `standalone: true` and declares its own `imports` array.
- Bootstrap: `src/main.ts` → `bootstrapApplication(AppComponent, appConfig)` → `AppComponent` (template is only `<router-outlet />`) → routed feature component.
- Dependency direction: `main.ts` → `app.config.ts` → `AppComponent` → `RouterOutlet` → `DashboardComponent` → `DashboardDataService` → `HttpClient` → (dev proxy) → `mcp-server`'s Express app. No feature depends on another feature (only one feature exists).
- One service exists: `DashboardDataService` (`dashboard/dashboard-data.service.ts`, `providedIn: 'root'`). No guards, interceptors, directives, or pipes exist.
- A sibling Node project, `mcp-server/`, hosts both an Express HTTP API (`src/http.ts`, port 4300, fixture-backed) and a stdio MCP server (`src/index.ts`, tools `get_dashboard_stats`/`get_recent_activities`) sharing the same fixture data in `src/fixtures/`. It is not part of the Angular build.

# Folder Structure

```
src/
  app/
    app.component.ts/.html/.scss/.spec.ts
    app.config.ts        # ApplicationConfig (providers)
    app.routes.ts         # Routes array
    dashboard/
      dashboard.component.ts/.html/.scss/.spec.ts
      dashboard-data.service.ts
  index.html
  main.ts
  styles.scss             # global styles
public/
  favicon.ico             # only asset present
proxy.conf.json           # ng serve dev proxy: /api -> http://localhost:4300
mcp-server/               # separate Node project (Express HTTP API + stdio MCP server)
  src/http.ts / index.ts / schemas.ts / fixtures/ / tools/
```
- Each component's `.ts`, `.html`, `.scss`, `.spec.ts` are co-located in the same folder; a component's data-fetching service is co-located alongside it (`dashboard-data.service.ts` next to `dashboard.component.ts`).

# Angular Standards

- Angular 18.0.3 (CLI-generated).
- Standalone components throughout; `imports` array per component (`RouterOutlet` in `AppComponent`; `DashboardComponent`'s `imports` array is empty — it no longer needs `CommonModule`).
- New template control-flow syntax used: `@for (... ; track ...)` (in `dashboard.component.html`), not `*ngFor`.
- Routing via `provideRouter(routes)` in `app.config.ts`; `app.routes.ts` has two entries (`''` → redirect to `dashboard`, `dashboard` → `DashboardComponent`, both eager `component:`, not lazy).
- `provideZoneChangeDetection({ eventCoalescing: true })` and `provideHttpClient()` are configured in `app.config.ts`.
- `DashboardComponent` uses `ChangeDetectionStrategy.OnPush`, `inject()` (for `DashboardDataService`), and signals: `stats`/`activities` are `toSignal()`-wrapped `Observable`s from the service, called as functions in the template (`stats()`, `activities()`). `input()`/`output()`/`model()` are not used anywhere yet (no component has inputs/outputs).
- `DashboardDataService` uses `inject(HttpClient)` and `providedIn: 'root'`.

# Coding Standards

- File naming: `<name>.component.ts/.html/.scss/.spec.ts`.
- Class naming: `PascalCase` + role suffix (`AppComponent`, `DashboardComponent`).
- Selector prefix: `app-` (`angular.json` → `"prefix": "app"`).
- Shared interfaces (`StatCard`, `Activity`) live in `dashboard-data.service.ts` (the service that produces them), imported by the component that consumes them — not redeclared per-consumer.
- SCSS class naming is BEM-ish: block `dashboard`, elements `dashboard__header`, `stat-card__label`, `stat-card__value`; state variants applied via `[class.up]`/`[class.down]` bindings rather than string concatenation.
- TypeScript is strict: `tsconfig.json` sets `strict: true`, `noImplicitOverride`, `noImplicitReturns`, `noFallthroughCasesInSwitch`, `noPropertyAccessFromIndexSignature`; Angular compiler options set `strictInjectionParameters`, `strictInputAccessModifiers`, `strictTemplates`.
- No error handling patterns exist yet (`DashboardDataService`'s HTTP calls have no `catchError`/retry, and there's no error UI in `DashboardComponent`).
- Dependency injection uses `inject()` exclusively (`DashboardComponent`, `DashboardDataService`) — no constructor-parameter DI anywhere.

# GraphQL

- Not present. No GraphQL client, schema, operations, or types exist in this repository. Data fetching is plain REST via `HttpClient` (see Architecture) — `docs`/`.claude/skills` GraphQL guidance elsewhere in this repo is forward-looking and not yet implemented; REST was the explicit choice for the current integration.

# UI

- No UI/component library is installed (`package.json` has no Angular Material, no other UI kit).
- Templates use plain HTML (`<table>`, `<div>`, `<span>`) with hand-written SCSS.
- No theme system, forms, dialogs, or dedicated table components exist.
- No responsive-layout strategy (media queries, breakpoint system) is present in the current SCSS.

# Testing

- Unit tests: Karma + Jasmine (`ng test` / `npm test`), configured via `angular.json`'s `test` architect target and `tsconfig.spec.json`.
- Every existing component has a co-located `.spec.ts`; pattern used: standalone component listed in `TestBed.configureTestingModule({ imports: [...] })`, then `compileComponents()`, `createComponent()`, `fixture.detectChanges()`, asserting `expect(component).toBeTruthy()`. `dashboard.component.spec.ts` additionally provides `provideHttpClient()` + `provideHttpClientTesting()` since the component now depends (transitively) on `HttpClient`.
- `karma-coverage` is a devDependency (`ng test --code-coverage` works) but no coverage threshold is enforced anywhere.
- No e2e framework is configured (`README.md` notes e2e requires adding a package; no `e2e` architect target in `angular.json`).

# Performance

- Production build budgets are enforced in `angular.json`: initial bundle 500kB warning / 1MB error; any component style 2kB warning / 4kB error.
- `@for` loops use `track` with a stable key (`track stat.label`, `track activity.id`) — no `$index` tracking present.
- `DashboardComponent` uses `OnPush` + signals. Routes are still eager (no lazy-loaded routes yet — only two routes exist).

# Development Workflow

- Build: `ng build` (production is `defaultConfiguration`, outputs to `dist/dashboard-app`).
- Dev server: `npm start` / `ng serve` (development configuration, `http://localhost:4200`).
- Watch build: `npm run watch` (development config, no optimization, source maps on).
- Test: `ng test` / `npm test`.
- No lint script exists in `package.json`; no ESLint or Prettier configuration files are present anywhere in the repo.
- No CI configuration (no `.github/workflows`) is present.

# Code Review Checklist

- ✓ Standalone component with an explicit `imports` array (no `NgModule`s).
- ✓ New control-flow syntax (`@for`/`@if`) with `track` on every `@for`, not `*ngFor`/`*ngIf`.
- ✓ Component/service/pipe file follows the co-located `<name>.<type>.ts/.html/.scss/.spec.ts` layout.
- ✓ Strict typing respected — no implicit `any`, matches existing `tsconfig.json` strict flags.
- ✓ SCSS class names follow the established `block__element` convention; `[class.modifier]` bindings for state, not string concatenation.
- ✓ No duplicated logic/markup already covered by an existing component.
- ✓ Co-located `.spec.ts` added/updated, following the existing `TestBed` + `imports` pattern.
- ✓ `ng build` and `ng test` pass locally before considering the change done.
- ✓ No new dependency (GraphQL client, UI library, state library) introduced without the user's explicit decision — none are installed today.
