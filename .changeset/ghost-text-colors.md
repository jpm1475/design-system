---
'@jpm1475/ds-tokens': patch
---

Sync Ghost Icon Button text colors and token descriptions from Figma.

Value changes: the Ghost text tokens now use the same colors as `--ds-color-icon-primary`. `--ds-color-button-ghost-pressed-text` is black/700 in the light theme (was blue/500). In the dark theme, `--ds-color-button-ghost-default-text`, `-hover-text`, `-pressed-text` and `-focus-text` are black/100 (were white/500, and blue/300 for pressed).

Descriptions: every primitive, typography primitive and typography semantic token now carries its Figma description, and the `radius/xl` and `color/badge/dot` descriptions were corrected. No names or other values changed.
