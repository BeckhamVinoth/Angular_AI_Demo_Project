# Performance rules

## Change detection

Every component must use `ChangeDetectionStrategy.OnPush` (see [angular-style.md](angular-style.md)) combined with signals — this is the primary change-detection performance lever in this codebase, not manual `markForCheck()`/`detectChanges()` calls. `dashboard.component.ts` follows this (`OnPush` + `toSignal()`-derived `stats`/`activities`) — use it as the reference.

- Derived values: `computed()`, not a method called from the template (`{{ getTotal() }}`), since template method calls re-run on every check cycle while `computed()` memoizes.
- Side effects: `effect()`, and only for actual side effects (DOM measurement, non-Angular API sync, logging) — never to derive state that `computed()` should own.

## `@for` tracking

Every `@for` must have a `track` expression using a stable identity, not the loop index. The existing templates already do this correctly — `dashboard.component.html` uses `track stat.label` and `track activity.id`. Follow the same pattern: track by a natural unique key (id, label) rather than introducing `$index`.

## Lazy loading

With a single route today, eager loading (`{ path: 'dashboard', component: DashboardComponent }` in `app.routes.ts`) is fine. Once a second feature is added, switch to `loadComponent`/`loadChildren` (see [architecture.md](architecture.md)) so each feature's JS only loads when its route is visited.

## Network waterfall

`DashboardComponent` currently fires its stats and activities requests independently (two parallel `toSignal()`-wrapped calls in `DashboardDataService`) rather than sequentially — keep new multi-request components doing the same: parallel `Observable`s bridged to separate signals, not chained `switchMap`s, unless one request genuinely depends on another's result.

## Bundle budgets

`angular.json` already enforces production budgets — reuse these, don't add a parallel bundle-size check:

| Budget | Warning | Error |
|---|---|---|
| Initial bundle | 500kB | 1MB |
| Any component style | 2kB | 4kB |

If a change trips the initial-bundle warning, the fix is usually lazy loading a feature, not raising the budget.

## Images

> **ASSUMPTION:** No real images/assets exist in the app yet (`public/` currently only holds CLI-generated placeholder assets). When real images are introduced, use Angular's `NgOptimizedImage` directive (`ngSrc`) rather than plain `<img src>`, so lazy-loading, `srcset`, and priority hints are handled by the framework.

## Memoization

Signals' `computed()` already memoizes based on dependency signals — that covers most memoization needs in this codebase. Don't add a separate memoization utility/library unless a specific expensive computation (not signal-derived) is identified.

## Best practices

- `OnPush` + signals on every component, no exceptions for "simple" components.
- `track` by stable id/key in every `@for`.
- Lazy-load features via `loadComponent`/`loadChildren` as soon as there's more than one route.

## Anti-patterns

- Calling a method from a template expression for a value that doesn't change per change-detection cycle — use `computed()`.
- `track $index` in a `@for` over data that can reorder/filter.
- Adding a new bundle-size tool instead of using the existing `angular.json` budgets.

## Checklist

- [ ] `OnPush` set.
- [ ] Derived template values are `computed()`, not method calls.
- [ ] `@for` tracks a stable key.
- [ ] New top-level routes beyond the first are lazy-loaded.
