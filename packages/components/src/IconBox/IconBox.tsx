import { forwardRef } from 'react';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import styles from './IconBox.module.css';

/** Figma `Size`: XS 20, SM 24, MD 36, LG 44, XL 64 (`size/icon-box/*`). */
export type IconBoxSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

/** Figma `Roundness`: Sharp, Rounded, Circle. */
export type IconBoxShape = 'sharp' | 'rounded' | 'circle';

export interface IconBoxProps extends Omit<ComponentPropsWithoutRef<'span'>, 'children'> {
  /** The icon to show, for example `<IconHeart />` (Figma `Icon`). The box sets its size. */
  icon: ReactNode;
  /** Box size; the icon inside scales with it. Maps to Figma `Size`. */
  size?: IconBoxSize;
  /** Corner shape. Maps to Figma `Roundness`. */
  shape?: IconBoxShape;
  /** Accessible name. With it the box is announced as an image; without it the box is decorative. */
  label?: string;
}

/** An icon centered in a tinted square or circle, for feature lists, empty states and settings rows. */
export const IconBox = forwardRef<HTMLSpanElement, IconBoxProps>(function IconBox(
  { icon, size = 'md', shape = 'rounded', label, className, ...rest },
  ref,
) {
  return (
    <span
      ref={ref}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      data-size={size}
      data-shape={shape}
      className={className ? `${styles.root} ${className}` : styles.root}
      {...rest}
    >
      {icon}
    </span>
  );
});

IconBox.displayName = 'IconBox';
