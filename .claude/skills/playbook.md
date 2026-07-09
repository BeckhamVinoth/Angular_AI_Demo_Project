# Developer playbook

Step-by-step recipes for common tasks in this repo. Each step links to the doc that has the full rule set — this file is the "how", the linked docs are the "why".

## 1. Create a feature

1. `ng generate component features/<name>/<name>` (once features exist under `features/` — today there's only `dashboard/` directly under `app/`; see [architecture.md](architecture.md) for when to introduce `features/`).
2. Add a route in `app.routes.ts`. With one route it's fine to add a plain `component:` entry like the existing `dashboard` route; once there's a second route, use `loadComponent` (see [architecture.md](architecture.md)).
3. If the feature needs server data, add `.graphql` operation files under `features/<name>/graphql/` per [graphql.md](graphql.md) — don't inline mock data as a permanent pattern (it's only acceptable for `DashboardComponent` today because it predates the GraphQL layer).

## 2. Create a page/component

1. `ng generate component <path>` — this scaffolds the co-located `.ts`/`.html`/`.scss`/`.spec.ts` set already used by `dashboard/`.
2. Add `changeDetection: ChangeDetectionStrategy.OnPush`, use `inject()` for any dependencies, signals for state — see [angular-style.md](angular-style.md) for the full standard (the generated scaffold from Angular CLI 18 does not set `OnPush` by default — add it by hand).
3. Build the template with Angular Material primitives + Blade-derived tokens once that stack lands — see [ui-guidelines.md](ui-guidelines.md) and [blade-design-system.md](blade-design-system.md).
4. Write the spec following the pattern in [testing.md](testing.md).

## 3. Create a dialog

1. Generate a standalone component for the dialog content (`ng generate component shared/components/<name>-dialog`).
2. Open it via `inject(MatDialog).open(YourDialogComponent, { data: {...} })` from the triggering component.
3. Style dialog content with the token scale from [blade-design-system.md](blade-design-system.md), not ad hoc pixel values.
4. If the dialog is a generic confirm/cancel prompt, check whether the shared `ConfirmDialogComponent` (see [ui-guidelines.md](ui-guidelines.md)) already covers it before creating a new one-off dialog.

## 4. Create a GraphQL service/operation

1. Write the `.graphql` operation file under `features/<name>/graphql/`.
2. Run codegen to produce the typed operation/service (see [graphql.md](graphql.md) for the exact toolchain — not finalized yet).
3. Inject the generated typed service with `inject()`, bridge its `Observable` to a signal with `toSignal()`.
4. Add a fragment instead of inlining a field set that's already used elsewhere.

## 5. Add routing

1. For a top-level feature: add an entry to `app.routes.ts`.
2. For sub-routes within a feature: create `features/<name>/<name>.routes.ts` and reference it via `loadChildren` from `app.routes.ts` (see [architecture.md](architecture.md)).
3. Keep `AppComponent`'s template as just `<router-outlet />` unless a deliberate decision is made to add shared chrome (header/nav) — that hasn't happened yet.

## 6. Write tests

1. Co-locate the `.spec.ts` with the component/service, following the exact `TestBed.configureTestingModule({ imports: [...] })` shape from `dashboard.component.spec.ts` (standalone components go in `imports`, never `declarations`).
2. For GraphQL-backed components, use `ApolloTestingModule`/`ApolloTestingController` (see [testing.md](testing.md)) rather than hand-mocking the Apollo service.
3. Run `ng test` (add `--code-coverage` if inspecting coverage) before considering the change done.

## 7. Review code / submit a PR

Checklist synthesized from every doc above — a reviewer (human or Claude) should confirm:

- [ ] `OnPush`, `inject()`, signals, new control-flow syntax used ([angular-style.md](angular-style.md)).
- [ ] No `@Input()`/`@Output()` decorators, no manual RxJS subscriptions where `toSignal()`/`computed()` would do.
- [ ] File/class/selector naming matches convention; SCSS stays under the 2kB/4kB budget.
- [ ] New features live under `features/`; shared code under `shared/`/`core/`; no cross-feature imports ([architecture.md](architecture.md)).
- [ ] GraphQL operations are codegen'd and typed, use fragments for shared fields, and errors go through the shared error-link shape ([graphql.md](graphql.md)).
- [ ] UI is built from Angular Material + token-based SCSS, not raw HTML controls or hardcoded pixel values, and no Blade React package was imported ([ui-guidelines.md](ui-guidelines.md), [blade-design-system.md](blade-design-system.md)).
- [ ] New component/service has a co-located spec following the existing pattern ([testing.md](testing.md)).
- [ ] `@for` tracks a stable key; new top-level routes beyond the first are lazy-loaded ([performance.md](performance.md)).
- [ ] `ng build` and `ng test` both pass locally.

## Best practices

- Link the specific doc section in PR descriptions when a non-obvious convention is being followed, so reviewers don't have to rediscover the rationale.

## Anti-patterns

- Skipping the checklist above because "it's a small change" — small changes are exactly where standard-drift accumulates unnoticed.

## Checklist

- [ ] Followed the relevant numbered recipe above for the type of change being made.
- [ ] Ran the Section 7 review checklist before requesting review.
