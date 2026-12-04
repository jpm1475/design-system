# @jpm1475/ds-components

## 0.3.0

### Minor Changes

- b4acca8: Add the Flag component and the 270 flags from the Figma flag set, one tree-shakeable component per flag (`FlagUs`, `FlagGbEng` and so on) with `size` (`sm`, `md`, `lg`) and `label`, plus a separate `@jpm1475/ds-components/FlagLookup` entry point that exports `flagByCode` and the `FlagCode` type.
- 5c0ed2a: Add the `IconBadge` component (Figma "Icon Badge"): an icon-only button or link with a `count` or `dot` badge, in `light` and `dark` tones.
- 42ad9e2: Add the IconBox component: an icon centered in a tinted square or circle. Props: `icon` (an icon element such as `<IconHeart />`), `size` (`xs` to `xl`, default `md`), `shape` (`sharp`, `rounded` or `circle`, default `rounded`) and `label` (accessible name; without it the box is decorative).
- e1a06d6: Add the IconButton component: an icon-only button with `variant` (`primary`, `secondary`, `ghost`), `size` (`xs` to `xl`, default `md`), a required `icon` and a required `label` that becomes its accessible name. Hover, pressed and focus are CSS states; `disabled` is native.
- c36d3df: Add the Icon component and the 88 icons from the Figma icon set, one component per icon (`IconArrowRight`, `IconClose` and so on). Each takes `size` (`xs` to `xl`), `context` (the `icon-context` colors) and `label` (accessible name; without it the icon is hidden from assistive tech). Inside a Button's `iconStart` or `iconEnd` an icon with no props takes the button's icon size and color.
- 94d359c: Add the `SocialIcon` component (Figma "Social Icon"): a link to one social network shown as its icon, in `boxed` and `plain` variants and `light` and `dark` tones.
- 690162b: Add the `StatusIndicator` component (Figma "Status Indicator"): a status dot for presence. Props: `status` (`active`, `away`, `busy` or `offline`, default `active`) and `label` (accessible name; leave it out only when the status is in visible text next to the dot).
- 27e2810: Add the ToggleButton component: a segmented control for choosing one of several options, rendered as a radiogroup of native radio inputs. Props: required `label` (the group's accessible name) and `options` (`value`, `label`, optional `disabled`), `value` or `defaultValue` with `onValueChange`, `size` (`xs` to `xl`, default `md`), `disabled` and `name`. With no value given, the first enabled option is selected.

### Patch Changes

- bdfeecc: Sync Button color tokens from Figma.

  Breaking rename: the nine `--ds-color-button-<variant>-inactive-*` tokens (primary, secondary, danger, tertiary) are now `--ds-color-button-<variant>-disabled-*`. Values are unchanged. Button uses the new names.

  Added: the eleven Ghost Icon Button tokens, `--ds-color-button-ghost-<state>-surface` and `-text` for default, hover, pressed, focus and disabled, plus `--ds-color-button-ghost-focus-border`.

- Updated dependencies [4fdb09f]
- Updated dependencies [b617fae]
- Updated dependencies [bdfeecc]
- Updated dependencies [2e22d5c]
- Updated dependencies [a01876e]
- Updated dependencies [7132f8f]
- Updated dependencies [c0cabee]
  - @jpm1475/ds-tokens@0.3.0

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
