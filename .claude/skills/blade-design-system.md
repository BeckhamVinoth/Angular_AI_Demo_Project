# Blade design system — token-only adoption

## Why this document exists

[Blade](https://blade.razorpay.com/) is Razorpay's design system, confirmed (via `github.com/razorpay/blade`) to work **natively on React Web and React Native only** — it ships no Angular bindings and never will, since it's built on `styled-components`/React primitives. **Do not `npm install` any `@razorpay/blade*` package in this repo — it will not run in Angular.**

What *is* portable is Blade's **design tokens** — the raw scale values (spacing, typography, border radius/width, etc.) that Blade's React components consume internally. This project adopts those token *values* as its visual language, and rebuilds equivalent UI using **Angular Material** as the component primitive, styled to match. See [ui-guidelines.md](ui-guidelines.md) for how those tokens get applied to Material components.

## Token values (transcribed from `packages/blade/src/tokens/global/` in the Blade source, as of this writing)

**Spacing scale** (`spacing.ts`) — unitless numbers, used as px/rem/pt depending on platform:

| Token | Value |
|---|---|
| `spacing.0` | 0 |
| `spacing.1` | 2 |
| `spacing.2` | 4 |
| `spacing.3` | 8 |
| `spacing.4` | 12 |
| `spacing.5` | 16 |
| `spacing.6` | 20 |
| `spacing.7` | 24 |
| `spacing.8` | 32 |
| `spacing.9` | 40 |
| `spacing.10` | 48 |
| `spacing.11` | 56 |

**Border radius** (`border.ts`):

| Token | Value |
|---|---|
| `radius.none` | 0 |
| `radius.2xsmall` | 2 |
| `radius.xsmall` | 4 |
| `radius.small` | 8 |
| `radius.medium` | 12 |
| `radius.large` | 16 |
| `radius.xlarge` | 20 |
| `radius.2xlarge` | 24 |
| `radius.max` | 9999 (fully rounded left/right) |
| `radius.round` | 50% (circle) |

**Border width** (`border.ts`):

| Token | Value |
|---|---|
| `width.none` | 0 |
| `width.thinner` | 0.5 |
| `width.thin` | 1 |
| `width.thick` | 1.5 |
| `width.thicker` | 2 |

**Font weight** (`typography.ts`):

| Token | Value |
|---|---|
| `regular` | 400 |
| `medium` | 500 |
| `semibold` | 600 |
| `bold` | 700 |

**Font size scale** (`typography.ts`) — Blade documents these as platform-aware aliases (desktop px shown; mobile can differ), so treat the desktop value as this project's web value:

| Token | Desktop px |
|---|---|
| `25` | 10 |
| `50` | 11 |
| `75` | 12 |
| `100` | 14 |
| `200` | 16 |
| `300` | 18 |
| `400` | 20 |
| `500` | 24 |
| `600` | 32 |
| `700` | 40 |
| `800` | 48 |
| `900` | 56 |
| `1000` | 64 |
| `1100` | 72 |

**Other token categories that exist in Blade** but whose concrete values weren't transcribed here: `colors`, `elevation` (shadows), `motion` (durations/easings), `opacity`, `breakpoints`, `blur`, `size`.

> **ASSUMPTION:** Blade's color tokens are generated per-theme (light/dark/`paymentTheme`, white-label support) rather than a fixed set of hex constants in source — there is no single canonical hex palette to copy. Before implementing Material theming, either pull concrete values from Blade's published Figma library / theme export for the specific theme this project should visually match, or ask design for the intended palette. Do not fabricate hex values here.
>
> **ASSUMPTION:** Exact `breakpoints`, `elevation`, and `motion` values weren't pulled from source for this document. Fetch them from `packages/blade/src/tokens/global/breakpoints.ts` / `elevation/` / `motion.ts` in the `razorpay/blade` repo before relying on specific numbers for responsive layout or animation timing.

## How to apply these tokens in Angular

Define them once as SCSS variables (or CSS custom properties, if runtime theme switching is wanted) and consume them from `shared/components/` wrappers around Angular Material — never inline magic numbers in component SCSS.

```scss
// src/styles/_tokens.scss
$spacing-4: 12px;   // spacing.4
$spacing-5: 16px;   // spacing.5
$radius-small: 8px; // radius.small
$font-weight-semibold: 600;
```

```scss
// shared/components/stat-card/stat-card.component.scss
@use '../../../styles/tokens' as t;

.stat-card {
  padding: t.$spacing-5;
  border-radius: t.$radius-small;
  font-weight: t.$font-weight-semibold;
}
```

## How Claude should generate components

1. Never import, install, or reference any `@razorpay/blade` npm package.
2. Build the component from Angular Material primitives (`MatButton`, `MatDialog`, `MatTable`, `MatFormField`, etc.) — see [ui-guidelines.md](ui-guidelines.md).
3. Style it using the SCSS token variables above (or the CSS custom properties they compile to), not raw pixel values.
4. If a needed token value (color, breakpoint, elevation, motion) hasn't been transcribed into this doc yet, fetch it from the Blade source before inventing a number.

## Accessibility

Blade's own components are accessibility-first (documented ARIA/keyboard-nav behavior), but since this project doesn't use Blade's components directly, that behavior comes from **Angular Material's** built-in accessibility instead (Material components ship ARIA roles, focus management, and keyboard interaction out of the box). Treat Blade's accessibility philosophy as the rationale for *why* tokens/spacing/contrast matter, not as implementation to port.

## Best practices

- Reference tokens by name/scale position (e.g. "use `spacing.5`"), not by raw pixel value, in code review and PR descriptions.
- Keep the token SCSS file as the single source of truth; component files should never hardcode a spacing/radius/font-weight number that has a token equivalent.

## Anti-patterns

- `npm install @razorpay/blade` or any Blade React package in this Angular repo.
- Hardcoding pixel values that duplicate an existing token instead of referencing the token variable.
- Inventing hex color values and attributing them to "Blade" without pulling them from an actual theme export.

## Checklist

- [ ] No Blade npm package appears in `package.json`.
- [ ] New component spacing/radius/typography values map to a token in the tables above (or a newly-fetched one, cited).
- [ ] Component is built on Angular Material, not a from-scratch primitive.
