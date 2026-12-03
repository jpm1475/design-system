---
'@jpm1475/ds-tokens': minor
'@jpm1475/ds-components': patch
---

Sync Button color tokens from Figma.

Breaking rename: the nine `--ds-color-button-<variant>-inactive-*` tokens (primary, secondary, danger, tertiary) are now `--ds-color-button-<variant>-disabled-*`. Values are unchanged. Button uses the new names.

Added: the eleven Ghost Icon Button tokens, `--ds-color-button-ghost-<state>-surface` and `-text` for default, hover, pressed, focus and disabled, plus `--ds-color-button-ghost-focus-border`.
