---
'@jpm1475/ds-tokens': minor
---

Add Light and Dark theme modes to the semantic color tokens. `tokens.css` now ends with `[data-theme="light"]` and `[data-theme="dark"]` blocks; set `data-theme="dark"` on any element to render its contents on dark surfaces, and `data-theme="light"` to switch back inside it. The new `themes` export lists the themed values per mode. Values on `:root` are unchanged.
