# Angular coding standard

This is the mandated style for **new and modified code**. `dashboard.component.ts` is now the reference example of this standard (refactored to `OnPush` + `inject()` + `toSignal()` when it was wired to real HTTP data) — copy its patterns for new components.

## Standard (mandatory going forward)

**Components**
- `standalone: true` always (already 100% true in this repo — no `NgModule`s exist).
- `changeDetection: ChangeDetectionStrategy.OnPush` on every component.
- Inject dependencies with `inject()` inside field initializers or `constructor`/factory functions — do not use constructor-parameter DI.
- Template control flow: `@if`, `@for` (with `track`), `@switch` — never `*ngIf`/`*ngFor`/`*ngSwitch`. The current `dashboard.component.html` already follows this (`@for (stat of stats(); track stat.label)` — note `stats` is a signal, called as a function); keep doing it.

**State**
- Component state that changes over time: `signal()`.
- Derived/computed values: `computed()` — never re-derive in a template method call (`{{ getTotal() }}`) or via `ngOnChanges`.
- Side effects that must run when a signal changes (logging, DOM measurement, syncing to a non-reactive API): `effect()`. Never use `effect()` to *derive* state — that's what `computed()` is for.
- Inputs/outputs: `input()` / `input.required()`, `output()`, and `model()` for two-way bindable state — not the `@Input()`/`@Output()` decorators.

```ts
@Component({
  selector: 'app-stat-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `...`,
})
export class StatCardComponent {
  label = input.required<string>();
  value = input.required<string>();
  highlighted = model(false);

  displayValue = computed(() => this.value().toUpperCase());
}
```

**RxJS boundary**
- RxJS is for genuine streams: Apollo `Observable`s, router events, DOM events not already covered by Angular's event bindings.
- Convert Observables to signals at the component boundary with `toSignal()` rather than manually subscribing/unsubscribing in `ngOnInit`/`ngOnDestroy`.
- Don't introduce RxJS operators (`switchMap`, `combineLatest`, etc.) where a `computed()` over signals would do the same job synchronously.

**DI**
- `inject()` everywhere, including inside `providedIn: 'root'` services.
- App-wide singleton services: `@Injectable({ providedIn: 'root' })`. Don't register services in component-level `providers` arrays unless the service is intentionally scoped per-component-instance.

## Naming and file layout

- File names: `feature-name.component.ts`, `feature-name.component.html`, `feature-name.component.scss`, `feature-name.component.spec.ts` — one class per file, all four co-located in the same folder (already the pattern for `dashboard/`).
- Class names: `PascalCase` + role suffix — `DashboardComponent`, `UserService`, `AuthGuard`.
- Selectors: `kebab-case`, prefixed `app-` (set in `angular.json` → `"prefix": "app"`), e.g. `app-stat-card`.
- Services: `*.service.ts`, class `*Service`, `providedIn: 'root'`.
- One exported class/interface per file is fine for small local interfaces. `StatCard`/`Activity` moved out of `dashboard.component.ts` into `dashboard-data.service.ts` once a second consumer (the service itself) needed them — keep interfaces co-located with the component only while they're single-consumer.

## SCSS

- One `.scss` file per component, co-located (this is the `angular.json` schematics default — `"style": "scss"` — already in effect).
- Class naming follows the BEM-ish convention already established in `dashboard.component.html`/`dashboard.component.scss`: block `dashboard`, element `dashboard__header`, `stat-card__label`, `stat-card__value`. Keep using `block__element` for new components; use `[class.modifier]` bindings (as seen with `[class.up]`/`[class.down]` on `.stat-card__change`) for state-driven variants rather than string-concatenating class names.
- Component style budgets are enforced by `angular.json` (`anyComponentStyle`: 2kB warning / 4kB error) — keep component SCSS focused; move shared styles to `styles.scss` or a shared SCSS partial rather than duplicating across components.

## Lint

> **ASSUMPTION:** No lint script or ESLint config exists in this repo today (confirmed: no `lint` entry in `package.json`, no `.eslintrc*`/`eslint.config.*` file present). Recommend adding `@angular-eslint` (the standard successor to the retired `codelyzer`/TSLint setup) once the codebase grows past the current single feature — until then there is no automated enforcement of this document; reviewers must check by hand.

## Best practices

- Prefer `computed()` over template method calls for any derived value used in a template.
- Keep components "dumb" — data fetching lives in a `*-data.service.ts` (see `DashboardDataService`), bridged to the component via `toSignal()`, not inline `HttpClient` calls in the component.

## Anti-patterns

- `@Input()`/`@Output()` decorators in new code.
- Manual `.subscribe()` without a corresponding teardown, where `toSignal()` or `async` pipe would do.
- Deriving state inside `effect()`.
- Constructor-parameter injection in new code.

## Checklist

- [ ] `standalone: true`, `OnPush`, `inject()`.
- [ ] Signals for state, `computed()` for derived values, `input()`/`output()`/`model()` for component I/O.
- [ ] New control-flow syntax only.
- [ ] File/class/selector naming matches the conventions above.
- [ ] SCSS stays under the 2kB/4kB budget; shared styles factored out.
