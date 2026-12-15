# @jpm1475/ds-tokens

## 0.3.1

### Patch Changes

- 05c9fcb: Sync Ghost Icon Button text colors and token descriptions from Figma.

  Value changes: the Ghost text tokens now use the same colors as `--ds-color-icon-primary`. `--ds-color-button-ghost-pressed-text` is black/700 in the light theme (was blue/500). In the dark theme, `--ds-color-button-ghost-default-text`, `-hover-text`, `-pressed-text` and `-focus-text` are black/100 (were white/500, and blue/300 for pressed).

  Descriptions: every primitive, typography primitive and typography semantic token now carries its Figma description, and the `radius/xl` and `color/badge/dot` descriptions were corrected. No names or other values changed.

## 0.3.0

### Minor Changes

- 4fdb09f: Add the count badge tokens from Figma: `--ds-size-badge-count-md` (20px), `--ds-size-badge-count-sm` (18px), the `--ds-type-badge-*` text role (12px semi-bold, 16px line height) and the `--ds-sizing-scale-450` primitive (18px).
- b617fae: Add the notification dot tokens from Figma: `--ds-size-badge-dot-md` (8px), `--ds-size-badge-dot-sm` (6px) and `--ds-color-badge-dot`. Token descriptions for the Button inactive colors were reworded; no values changed.
- bdfeecc: Sync Button color tokens from Figma.

  Breaking rename: the nine `--ds-color-button-<variant>-inactive-*` tokens (primary, secondary, danger, tertiary) are now `--ds-color-button-<variant>-disabled-*`. Values are unchanged. Button uses the new names.

  Added: the eleven Ghost Icon Button tokens, `--ds-color-button-ghost-<state>-surface` and `-text` for default, hover, pressed, focus and disabled, plus `--ds-color-button-ghost-focus-border`.

- 2e22d5c: Add the flag border token from Figma: `--ds-color-flag-border`, a faint inside border that keeps flags with white or dark edges visible (black at 10% in the light theme, white at 15% in the dark theme).
- a01876e: Add the Icon Box size tokens from Figma: `--ds-size-icon-box-xs` to `xl` (20, 24, 36, 44 and 64px), and the 36px primitive `--ds-sizing-scale-750` they need.
- 7132f8f: Add the Indicator size token from Figma: `--ds-size-indicator` (10px), the diameter of the status dot.
- c0cabee: Add the state tint tokens from Figma for icon-only controls: `--ds-color-state-hover`, `--ds-color-state-pressed`, and their `-inverse` versions for inverse surfaces. Each is a translucent black or white that switches with the theme.

## 0.2.0

### Minor Changes

- d99066e: Pull the latest Figma variables and output letter spacing in em.

  - Breaking renames: `--ds-elevations-l<n>-*` is now `--ds-elevation-l<n>-*` (the `--ds-elevation-l1` to `l3` composites keep their names), `--ds-breakpoints-*` is now `--ds-breakpoint-*`, and `--ds-letter-spacing-225` is now `--ds-letter-spacing-400`. Primitive groups are lowercased in Figma, so the nested keys in the JS `tokens` export are lowercase (`elevation.l1`, `font-size`).
  - Removed: `--ds-letter-spacing-25` and `--ds-letter-spacing-125`.
  - Added: `--ds-color-border-disabled`, `--ds-spacing-55xl`, `--ds-spacing-special`, `--ds-letter-spacing-300`, and the `input-label`, `input-text`, `input-helper-text` and `section` type roles.
  - Changed: elevation L2 is now `0 8px 24px` at 10% black and L3 is `0 16px 40px` at 14% black; letter-spacing primitives are now whole px (1, 2, 3, 4).
  - Each semantic type role's `--ds-type-*-letter-spacing` is now its Figma px divided by the role's font size in the same breakpoint (`section` is `0.25em`), so tracking scales with text size. Letter-spacing primitives output in px.

- ec39dac: Pull the token cleanup from Figma. Breaking: tokens were removed and renamed, and some spacing names now hold a different value.

  Removed:

  - `--ds-color-midnight-100` to `-900`, `--ds-radius-1000`, `--ds-opacity-120`, `--ds-line-height-1`
  - `--ds-color-action-primary-default|hover|pressed|disabled|inactive`, `--ds-color-action-secondary-default|hover`, `--ds-color-action-danger-default|hover`
  - `--ds-radius-pill` (use `--ds-radius-full`) and `--ds-color-button-primary-focus-focus`

  Renamed:

  - `--ds-size-icon-xxxs|xxs|xxl|xxxl` are now `--ds-size-icon-3xs|2xs|2xl|3xl`
  - `--ds-spacing-special` is now `--ds-spacing-accordion-icon-gap`
  - `--ds-spacing-55xl` is now `--ds-spacing-6xl`, and the old `6xl` to `10xl` each moved up one name to `7xl` to `11xl`. The names `--ds-spacing-6xl` to `--ds-spacing-10xl` still exist but each now holds the next smaller value, so move every use up one step to keep the same size.

  Changed values:

  - `--ds-breakpoint-desktop` is 1200px (was 1440px), and the desktop typography media query starts there. `--ds-breakpoint-mobile` is 0 (was 440px).
  - `--ds-radius-full` is 1000px (was 100px).
  - `--ds-color-surface-overlay` is black at 60% opacity (was solid).

  Added: `--ds-breakpoint-0`. Semantic tokens now carry their Figma descriptions.

- ec39dac: Add Light and Dark theme modes to the semantic color tokens. `tokens.css` now ends with `[data-theme="light"]` and `[data-theme="dark"]` blocks; set `data-theme="dark"` on any element to render its contents on dark surfaces, and `data-theme="light"` to switch back inside it. The new `themes` export lists the themed values per mode. Values on `:root` are unchanged.
- b8fb8ce: Icon contexts are now one variable per mode (`--ds-icon-primary`, `--ds-icon-inverse` and so on) instead of `[data-icon-context]` selectors. Elevation levels are composed into `--ds-elevation-l1` to `l3` box-shadows, elevation parts are in px, and z-index tokens are named `--ds-z-*`. New `elevation` export; `iconContexts` is now a flat map of context to color.

### Patch Changes

- 97a189e: `elevations/L1/y-offset` now references `Elevation/Y-Offset/25` instead of `Elevation/X-Offset/25` (pulled from Figma). Both are 1px, so the L1 shadow is unchanged.
