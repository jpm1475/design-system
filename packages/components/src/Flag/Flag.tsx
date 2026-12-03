import { forwardRef } from 'react';
import type { ComponentPropsWithoutRef } from 'react';
import styles from './Flag.module.css';

/** Figma `Size`: Small 16 by 12, Medium 24 by 18, Large 32 by 24. */
export type FlagSize = 'sm' | 'md' | 'lg';

export interface FlagProps extends Omit<ComponentPropsWithoutRef<'svg'>, 'children'> {
  /** Width; the height follows the 4:3 shape. Defaults to `lg` (32 by 24). */
  size?: FlagSize;
  /**
   * Accessible name, usually the country name. With it the flag is announced as an image; without it
   * the flag is hidden from assistive tech. A flag alone is not a label: leave this out only when the
   * country name is visible next to the flag.
   */
  label?: string;
}

export interface FlagBaseProps extends FlagProps {
  /** The artwork, in its own colors, drawn on a 32 by 24 grid. */
  children: React.ReactNode;
}

/**
 * Base for every flag. Use the named flags (`FlagUs`, `FlagGbEng` and so on) in product code; use
 * `Flag` directly only to wrap custom artwork drawn on the same 32 by 24 grid.
 *
 * Flags keep their original multicolor artwork: they never take `currentColor` or the
 * `icon-context` colors. The faint border comes from this wrapper, not from the artwork.
 */
export const Flag = forwardRef<SVGSVGElement, FlagBaseProps>(function Flag(
  { size = 'lg', label, className, children, ...rest },
  ref,
) {
  return (
    <svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 24"
      fill="none"
      focusable="false"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      data-size={size}
      className={className ? `${styles.root} ${className}` : styles.root}
      {...rest}
    >
      {children}
    </svg>
  );
});

Flag.displayName = 'Flag';
