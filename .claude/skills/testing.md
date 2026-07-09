# Testing strategy

## What exists today

Unit tests via **Karma + Jasmine**, run in Chrome (`ng test` / `npm test`, configured in `angular.json`'s `test` architect target and `tsconfig.spec.json`). Every component has a co-located `.spec.ts` (`app.component.spec.ts`, `dashboard.component.spec.ts`). The current spec pattern, from `dashboard.component.spec.ts`:

```ts
describe('DashboardComponent', () => {
  let component: DashboardComponent;
  let fixture: ComponentFixture<DashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardComponent], // standalone component imported directly, no declarations array
      providers: [provideHttpClient(), provideHttpClientTesting()], // needed once the component injects HttpClient (directly or via a service)
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
```

Follow this exact shape for new component specs: standalone component goes in `imports`, not `declarations` (there are no `NgModule`s in this repo). Any component that injects `HttpClient` (directly, or transitively via a `*-data.service.ts` like `DashboardDataService`) needs `provideHttpClient()` + `provideHttpClientTesting()` (from `@angular/common/http/testing`) in `providers` — otherwise `TestBed.createComponent` throws a missing-provider error. `karma-coverage` is already a devDependency, so `ng test --code-coverage` works without extra setup.

## Naming

- `describe('ComponentName', () => { ... })` at the top level, named after the class.
- `it('should ...', () => { ... })` phrasing per the existing specs — describe the expected behavior, not the test mechanics.

## What's missing today

> **ASSUMPTION:** No integration-test tooling is configured beyond Karma/TestBed component tests. If component interaction tests (multiple components, routing, DI) are needed beyond what `TestBed` already supports, consider `@testing-library/angular` for more behavior-driven queries — not yet decided, evaluate when the need arises rather than adding it speculatively.

> **ASSUMPTION:** No e2e runner is configured (`README.md` explicitly notes e2e requires adding a package of choice; `angular.json` has no `e2e` architect target). Playwright is the recommended choice when e2e is needed: add `@playwright/test`, a `playwright.config.ts` at the repo root, and tests under `e2e/` (sibling to `src/`, not inside it, so it's excluded from `tsconfig.app.json`/`tsconfig.spec.json`).

## GraphQL mocking (once Apollo lands — see [graphql.md](graphql.md))

Use `apollo-angular/testing`'s `ApolloTestingModule` in the `TestBed.configureTestingModule` imports, and `ApolloTestingController` to assert on and respond to the exact operations a component sends — don't stub the whole Apollo service or hand-write fake response objects disconnected from the real query shape.

```ts
TestBed.configureTestingModule({
  imports: [DashboardComponent, ApolloTestingModule],
});
const controller = TestBed.inject(ApolloTestingController);
// trigger the component, then:
controller.expectOne(DashboardStatsDocument).flush({ data: { stats: mockStats } });
controller.verify();
```

## Fixtures

> **ASSUMPTION:** No shared test-fixture/factory convention exists yet — the two current specs don't need mock data since they only assert `toBeTruthy()`. Once components have real logic to test, prefer small factory functions (e.g. `createMockStatCard(overrides?)`) co-located in a `testing/` folder per feature over inline duplicated literals across specs.

## Best practices

- One spec file per component/service/pipe, co-located, following the naming already established.
- Assert on rendered output (`fixture.nativeElement.querySelector(...)`) or public component state, not private implementation details.
- For GraphQL components, assert the operation *shape* sent (via `ApolloTestingController.expectOne`) rather than mocking the whole data layer.

## Anti-patterns

- Testing a standalone component by adding it to a `declarations` array — it goes in `imports`.
- Skipping `fixture.detectChanges()` and then asserting on rendered DOM.
- Hand-mocking Apollo's `Apollo` service directly instead of using `ApolloTestingModule`, which drifts from the real operation contract.

## Checklist

- [ ] New component/service has a co-located `.spec.ts`.
- [ ] Standalone components go in `imports`, not `declarations`.
- [ ] GraphQL-backed components are tested via `ApolloTestingController`, asserting real operation documents.
- [ ] `ng test --code-coverage` run before considering a feature done, once coverage expectations are set (`> ASSUMPTION: no coverage threshold is currently enforced`).
