# @jpm1475/ds-components

## 0.2.0

### Minor Changes

- 16cad1f: Add Heading, Text and ButtonLink components.
- bb7f133: Add the `VisuallyHidden` utility and the `patterns` entry point. Button and ButtonLink rename `iconBefore` and `iconAfter` to `iconStart` and `iconEnd` (Figma naming map) and take icon colors from the `--ds-icon-*` tokens.

### Patch Changes

- ec39dac: Button follows the token cleanup: corners use `--ds-radius-full` (replacing the removed `--ds-radius-pill`), and the primary focus ring uses `--ds-color-border-focus` (replacing the removed `--ds-color-button-primary-focus-focus`). As in Figma, the focus ring on primary and danger buttons now sits outside the button; secondary and tertiary keep it inside.
- 3d4843f: Button and ButtonLink tertiary hover and pressed states underline the label with `text-decoration` instead of an inset box-shadow, so the underline stays visible in forced-colors mode.
- Updated dependencies [d99066e]
- Updated dependencies [ec39dac]
- Updated dependencies [97a189e]
- Updated dependencies [ec39dac]
- Updated dependencies [b8fb8ce]
  - @jpm1475/ds-tokens@0.2.0
