---
'@jpm1475/ds-tokens': minor
---

Pull the token cleanup from Figma. Breaking: tokens were removed and renamed, and some spacing names now hold a different value.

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
