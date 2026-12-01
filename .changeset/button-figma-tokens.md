---
'@jpm1475/ds-components': patch
---

Button follows the token cleanup: corners use `--ds-radius-full` (replacing the removed `--ds-radius-pill`), and the primary focus ring uses `--ds-color-border-focus` (replacing the removed `--ds-color-button-primary-focus-focus`). As in Figma, the focus ring on primary and danger buttons now sits outside the button; secondary and tertiary keep it inside.
