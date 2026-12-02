import { forwardRef } from 'react';
import type { ComponentPropsWithoutRef } from 'react';
import styles from './Icon.module.css';

/** Figma icon sizes (`size/icon/*`): XS 12, S 16, M 20, L 24, XL 32. */
export type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

/** Modes of the Figma `icon-context` collection. */
export type IconContext = 'primary' | 'inverse' | 'secondary' | 'brand' | 'disabled' | 'error';

export interface IconProps extends Omit<ComponentPropsWithoutRef<'svg'>, 'children'> {
  /** Width and height. Defaults to `lg` (24px); inside a Button the button sets the size. */
  size?: IconSize;
  /** Color from the `icon-context` tokens. Without it the icon takes the surrounding text color. */
  context?: IconContext;
  /** Accessible name. With it the icon is announced as an image; without it the icon is hidden from assistive tech. */
  label?: string;
}

export interface IconBaseProps extends IconProps {
  /** The artwork, drawn in `currentColor` on a 24 by 24 grid. */
  children: React.ReactNode;
}

/**
 * Base for every icon. Use the named icons (`IconArrowRight`, `IconClose` and so on) in product code;
 * use `Icon` directly only to wrap custom artwork drawn on the same 24 by 24 grid.
 */
export const Icon = forwardRef<SVGSVGElement, IconBaseProps>(function Icon(
  { size, context, label, className, children, ...rest },
  ref,
) {
  return (
    <svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      focusable="false"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      data-size={size}
      data-context={context}
      className={className ? `${styles.root} ${className}` : styles.root}
      {...rest}
    >
      {children}
    </svg>
  );
});

Icon.displayName = 'Icon';
