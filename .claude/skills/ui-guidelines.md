# UI guidelines

> **Status: entirely forward-looking.** Angular Material is not yet in `package.json`, and no `shared/components/` wrapper layer exists yet. `dashboard.component.html` today uses plain HTML (`<table>`, `<div>`, `<span>`) with hand-rolled SCSS. This document defines the convention for when Material + Blade tokens are introduced — see [blade-design-system.md](blade-design-system.md) for where the token values come from.

## Foundation

Angular Material is the primitive component layer (buttons, dialogs, tables, form fields, menus). Blade is **not** imported as a component library — it's React-only (see [blade-design-system.md](blade-design-system.md)). Instead, Material components are themed to Blade's token *values* via Angular Material's theming API (Sass `mat.define-theme`) and/or CSS custom properties, and wrapped in project-specific `shared/components/` components so feature code never configures Material theming inline.

## Spacing

Use the scale from [blade-design-system.md](blade-design-system.md) (`spacing.0`…`spacing.11` = 0–56px). Apply via SCSS variables, not raw pixel values:

```scss
.panel { padding: t.$spacing-6; gap: t.$spacing-4; }
```

## Typography

Use the font-size scale (10px–72px, tokens `25`–`1100`) and font-weight scale (`regular` 400 / `medium` 500 / `semibold` 600 / `bold` 700) from [blade-design-system.md](blade-design-system.md). Map heading/body/caption roles to specific scale steps once a type-role convention is decided.

> **ASSUMPTION:** No mapping from semantic roles (h1/h2/body/caption) to specific font-size tokens has been decided yet. Pick one before styling real typography — don't let each component choose an arbitrary token.

## Responsive layout

> **ASSUMPTION:** Blade's `breakpoints` token values weren't transcribed in this pass (see [blade-design-system.md](blade-design-system.md)). Until fetched, use standard content-based breakpoints and revisit once Blade's actual breakpoint scale is pulled in, so this project's responsive behavior matches Blade's rem/px cutoffs rather than arbitrary ones.

## Icons

> **ASSUMPTION:** No icon set is chosen. Angular Material ships `MatIconModule` which expects either Material Icons (Google's font/ligature set) or custom SVGs registered via `MatIconRegistry`. Decide whether to use Material Icons directly or register an icon set matching Blade's iconography before using icons in new components.

## Component patterns (build as `shared/components/` wrappers)

- **Dialogs**: `MatDialog.open()` with a standalone dialog component; dialog content padding/spacing from the token scale; a shared `ConfirmDialogComponent` for yes/no confirmations rather than one-off dialogs per feature.
- **Tables**: `MatTableModule` (`mat-table`, `cdk-table`) rather than hand-rolled `<table>` markup like the current `dashboard.component.html` — once Material lands, migrate the activity table to `mat-table` for built-in sorting/accessibility.
- **Forms**: `MatFormFieldModule` + Angular's typed reactive forms (`FormGroup`/`FormControl` with generics) — avoid template-driven forms for anything beyond a single trivial input.
- **Buttons**: `MatButtonModule` variants (`mat-raised-button`, `mat-stroked-button`, `mat-icon-button`) instead of styled `<button>` elements.
- **Loading states**: `MatProgressSpinnerModule`/`MatProgressBarModule` behind a `loading` signal; never render stale data and a spinner simultaneously without a clear visual relationship.
- **Empty states**: a shared `EmptyStateComponent` (icon + message + optional action) rather than ad hoc "No data" strings per feature.
- **Error states**: pair with the Apollo error-link shape from [graphql.md](graphql.md) — a shared `ErrorStateComponent` for inline errors, `MatSnackBar` for transient/toast errors. Decide per-case which fits; don't default to one without considering whether the error blocks the whole view.
- **Notifications**: `MatSnackBarModule` for transient feedback (save succeeded, item deleted).
- **Animations**: Angular's `@angular/animations` package (already a dependency) integrates with Material's built-in component animations; avoid hand-rolled CSS transitions duplicating what Material already provides for a given component.

## Best practices

- Never configure Material theming or Blade token values inline inside a feature component — theming lives centrally, components consume it via SCSS variables/wrapper components.
- Prefer the `shared/components/` wrapper over using a raw `Mat*` component directly in feature code, so token application is enforced in one place.

## Anti-patterns

- Hand-rolled `<table>`/`<button>`/`<div class="modal">` markup once Material is available — migrate the current `dashboard.component.html` table/stat-cards to Material equivalents as part of adopting this stack, don't leave both patterns coexisting indefinitely.
- Hardcoding a color/spacing/font value instead of referencing a token.
- Importing any `@razorpay/blade` package for components (see [blade-design-system.md](blade-design-system.md) — Blade is React-only).

## Checklist

- [ ] Component built from `MatModule` primitives, not raw HTML controls.
- [ ] Spacing/typography values reference tokens, not magic numbers.
- [ ] Loading/empty/error states handled explicitly, not left implicit.
- [ ] No direct Blade component import anywhere.
