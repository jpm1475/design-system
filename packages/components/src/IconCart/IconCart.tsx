import { forwardRef } from 'react';
import type { ComponentPropsWithoutRef } from 'react';
import { IconBag } from '../Icon';
import styles from './IconCart.module.css';

/** Figma `Color`: Light for light surfaces, Dark for dark surfaces. */
export type IconCartTone = 'light' | 'dark';

export interface IconCartProps extends Omit<ComponentPropsWithoutRef<'span'>, 'children'> {
  /**
   * Number of items. With it the badge shows the number (Figma `Style` Number);
   * without it a dot shows that something is new (Figma `Style` Dot).
   */
  count?: number;
  /** Surface the icon sits on. Maps to Figma `Color`. */
  tone?: IconCartTone;
  /** Accessible name. Include the number when there is one, for example "3 items in cart". */
  label: string;
}

/**
 * Cart icon with a badge: a number for an item count, or a dot for something new.
 * It is not interactive on its own; wrap it in a link or button.
 * The size follows the viewport (Figma `Device`): smaller below the tablet breakpoint.
 */
export const IconCart = forwardRef<HTMLSpanElement, IconCartProps>(function IconCart(
  { count, tone = 'light', label, className, ...rest },
  ref,
) {
  const hasCount = count !== undefined;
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
          {count}
        </span>
      ) : (
        <span className={styles.dot} aria-hidden="true" />
      )}
    </span>
  );
});

IconCart.displayName = 'IconCart';
