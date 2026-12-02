import { forwardRef } from 'react';
import type { ComponentPropsWithoutRef } from 'react';
import { IconBag } from '../Icon';
import styles from './IconCartBadge.module.css';

/** Figma `Color`: Light for light surfaces, Dark for dark surfaces. */
export type IconCartBadgeTone = 'light' | 'dark';

export interface IconCartBadgeProps extends Omit<ComponentPropsWithoutRef<'span'>, 'children'> {
  /**
   * Number of items. With it the badge shows the number (Figma `Style` Number);
   * without it a dot shows that something is new (Figma `Style` Dot).
   * There is no separate `variant` prop: the style follows from whether a count is given.
   * Anything that is not a finite number shows the dot; negative numbers show 0.
   */
  count?: number | null;
  /**
   * Surface the icon sits on: `light` for the default surface, `dark` for an inverse surface.
   * The colors follow the theme, so this holds in both the light and the dark theme. Maps to Figma `Color`.
   */
  tone?: IconCartBadgeTone;
  /** Accessible name. Include the number when there is one, for example "3 items in cart". */
  label: string;
}

/**
 * Cart icon with a badge (Figma "Icon Cart"; the plain cart glyph is `IconCart`): a number for an item count, or a dot for something new.
 * It is not interactive on its own; wrap it in a link or button.
 * The size follows the viewport (Figma `Device`): smaller below the tablet breakpoint.
 */
export const IconCartBadge = forwardRef<HTMLSpanElement, IconCartBadgeProps>(function IconCartBadge(
  { count, tone = 'light', label, className, ...rest },
  ref,
) {
  const hasCount = typeof count === 'number' && Number.isFinite(count);
  return (
    <span
      ref={ref}
      role="img"
      aria-label={label}
      data-variant={hasCount ? 'number' : 'dot'}
      data-tone={tone}
      className={className ? `${styles.root} ${className}` : styles.root}
      {...rest}
    >
      <IconBag className={styles.icon} context={tone === 'dark' ? 'inverse' : 'primary'} />
      {hasCount ? (
        <span className={styles.count} aria-hidden="true">
          {Math.max(0, Math.trunc(count))}
        </span>
      ) : (
        <span className={styles.dot} aria-hidden="true" />
      )}
    </span>
  );
});

IconCartBadge.displayName = 'IconCartBadge';
