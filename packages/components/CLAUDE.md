# Components

Reference component: `src/Button`, approved 2026-10-07. Every later component matches its structure exactly.

Patterns live in `src/patterns/<Name>/` with the same anatomy and rules, built only from components in this package. Figma properties map to props with the naming map in `docs/figma-conventions.md`.

## File anatomy

`Name/Name.tsx`, `Name.module.css`, `Name.stories.tsx`, `Name.test.tsx`, `index.ts`, and an export line in `src/index.ts`.

## API conventions

- Function components with `forwardRef`; set `displayName`.
- Extend the native element's props (`React.ComponentPropsWithoutRef<'button'>`), and merge `className` onto the root.
- Variants as a `variant` prop, sizes as a `size` prop; render them as `data-variant` and `data-size` on the root element.
- Booleans are adjectives: `disabled`, `loading`, `invalid`, `fullWidth`.
- No default export. Named exports for the component and its props type (`ButtonProps`).
- Add `'use client'` at the top only when the component uses state, effects or event handlers that need it.

## Styling

- CSS Modules. Every rule inside `@layer ds { }`.
- Only `var(--ds-*)` values. Never raw colors, sizes, letter spacing or shadows.
- Style states with real selectors: `:hover`, `:focus-visible`, `:disabled`, `[aria-invalid="true"]`, `[data-loading]`.
- Focus is always visible, using the focus-ring token.
- Never declare `@font-face` or import fonts in a component; fonts come from `@jpm1475/ds-fonts` at the app level.
- Text uses `typography-semantics` tokens only (never `typography-primitives`). Don't add your own font-size media queries; the tokens already change per breakpoint.
- Icons get color from `icon-context` tokens through the Icon component's `context` prop (`--ds-icon-primary`, `--ds-icon-brand` and so on), set as `color` with icons drawn in `currentColor`.
- Shadows use only `var(--ds-elevation-*)`; stacking uses only `var(--ds-z-*)`.
- Never use `primitives` or `typography-primitives` variables; check `@jpm1475/ds-tokens/tier-map.json` if unsure.
- Respect `prefers-reduced-motion` for any transition or animation.
- Breakpoints in `@media` and `@container` queries are the other allowed raw value, because queries cannot read custom properties. Use only the widths in `@jpm1475/ds-tokens` `breakpoints.json` (tablet `834px`, desktop `1200px`) and name the token in a comment.
- There are no motion tokens yet: durations are the one allowed raw value (Button's spinner uses `0.8s`). Switch to tokens once they exist in Figma.

## Behavior and accessibility (required per pattern)

- Native elements first. Never put click handlers on a div.
- Button: `type="button"` by default; loading sets `aria-busy` and keeps the label for screen readers.
- Inputs: label always associated; errors linked with `aria-describedby`; `aria-invalid` when invalid.
- Dialog: native `<dialog>` or equivalent focus trap; Escape closes; focus returns to the trigger; labelled by its heading.
- Menu and listbox: arrow-key navigation, Home and End, typeahead, Escape closes, roving tabindex or `aria-activedescendant`.
- Tabs: arrow keys move between tabs; Tab moves into the panel.
- Every interactive component is reachable and operable by keyboard alone.

## Tests

- Testing Library, user-centric queries (`getByRole`).
- Keyboard interactions with `user-event`.
- One axe check per component with no violations.

## Stories

Title `Components/<Name>` (or `Patterns/<Name>` for patterns). One story per variant and size, a states story using the pseudo-states addon for hover, active and focus-visible, and an "All variants" story. Use args so controls work. The docs intro comes from the Figma component set description.

## Icons

- One component per icon (`IconArrowRight`), generated from `src/Icon/svg/<name>.svg` into `src/Icon/icons/`. Never edit the generated files.
- The SVG sources are the Figma `Icon/<name>` components on the Icons page. To add or change an icon: change it in Figma, export it, then run `pnpm --filter @jpm1475/ds-components icons:generate` (add `-- --from <folder>` to import raw Figma exports).
- Artwork is single color, drawn in `currentColor` on a 24 by 24 grid, with no masks, clips or gradients. The generator stops on anything else.
- Removing or renaming an icon is a breaking change.

## Flags

- One component per flag (`FlagUs`, `FlagGbEng`), generated from `src/Flag/svg/<code>.svg` into `src/Flag/flags/`. Never edit the generated files.
- The SVG sources are the Figma `Flag/<code>` components in the "Artwork sources" frame on the Icons page. To add or change a flag: change it in Figma, export that frame as one SVG, then run `pnpm --filter @jpm1475/ds-components flags:generate -- --from <export.svg>`.
- The import removes the 1px border Figma draws on each flag and optimizes every source with SVGO (2 decimal places, merged paths). Check the size report after an import: the heaviest flag (`FlagRs`) has its own size limit.
- Flags keep their original multicolor artwork on a 32 by 24 grid. Never apply `currentColor` or `icon-context` to them.
- The border is drawn by the `Flag` wrapper with `--ds-color-flag-border`, never inside the artwork.
- The main entry exports flags by name only. Anything that imports every flag (such as `flagByCode`) lives in the separate `FlagLookup` entry point and is never imported by `src/index.ts`.
- Removing or renaming a flag is a breaking change.
