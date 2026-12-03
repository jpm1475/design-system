import { forwardRef } from 'react';
import type { ComponentPropsWithoutRef, ReactNode, Ref } from 'react';
import styles from './IconBadge.module.css';

/** Figma `Badge`: Count shows a number in a pill, Dot shows that something is new. */
export type IconBadgeBadge = 'count' | 'dot';

/** Figma `Tone`: Light for light surfaces, Dark for dark surfaces. */
export type IconBadgeTone = 'light' | 'dark';

interface IconBadgeBaseProps {
  /** The icon to show, for example `<IconBag />` (Figma `Icon`). The control sets its size (32px). */
  icon: ReactNode;
  /**
   * Surface the control sits on: `light` for the default surface, `dark` for an inverse surface.
   * The colors follow the theme, so this holds in both the light and the dark theme. Maps to Figma `Tone`.
   */
  tone?: IconBadgeTone;
}

type IconBadgeCountProps = {
  /** `count` (the default) shows a number in a pill; `dot` shows that something is new. Maps to Figma `Badge`. */
  badge?: 'count';
  /**
   * The number in the pill (Figma `Count`). Fractions are dropped and negative numbers show 0;
   * anything that is not a finite number shows 0. The pill widens for two or more digits.
   */
  count: number;
  /**
   * Accessible name of the control. The badge itself is hidden from assistive tech, so the name carries the count:
   * a string gets the shown count added ("Cart" with a count of 3 is announced as "Cart, 3");
   * a function receives the shown count and returns the whole name, for example
   * `(count) => \`Cart, ${count} items\``.
   */
  label: string | ((count: number) => string);
};

type IconBadgeDotProps = {
  /** `count` (the default) shows a number in a pill; `dot` shows that something is new. Maps to Figma `Badge`. */
  badge: 'dot';
  count?: never;
  /**
   * Accessible name of the control, used as given. The dot is hidden from assistive tech,
   * so say what it means here, for example "Notifications, new activity".
   */
  label: string;
};

type IconBadgeLinkProps = Omit<
  ComponentPropsWithoutRef<'a'>,
  'children' | 'aria-label' | 'href'
> & {
  /** With an `href` the control is a link (`<a>`); without one it is a `<button>`. */
  href: string;
};

type IconBadgeButtonProps = Omit<ComponentPropsWithoutRef<'button'>, 'children' | 'aria-label'> & {
  href?: undefined;
};

export type IconBadgeProps = IconBadgeBaseProps &
  (IconBadgeCountProps | IconBadgeDotProps) &
  (IconBadgeLinkProps | IconBadgeButtonProps);

/**
 * An icon-only control with a badge, such as a cart or notifications (Figma "Icon Badge").
 * It renders a link when `href` is given, otherwise a button with `type="button"`.
 *
 * Accessible name (`aria-label` on the control; the icon and the badge are hidden from assistive tech):
 * - `badge="count"` with a string label: the label and the shown count, "Cart, 3".
 * - `badge="count"` with a function label: what the function returns for the shown count.
 * - `badge="dot"`: the label as given.
 *
 * Hover, pressed and focus are CSS states, not props. The badge is smaller below the tablet breakpoint.
 */
export const IconBadge = forwardRef<HTMLButtonElement | HTMLAnchorElement, IconBadgeProps>(
  function IconBadge(
    { icon, badge = 'count', count, tone = 'light', label, className, ...rest },
    ref,
  ) {
    // The same sanitised number is shown and announced.
    const shown =
      typeof count === 'number' && Number.isFinite(count) ? Math.max(0, Math.trunc(count)) : 0;
    const name =
      typeof label === 'function' ? label(shown) : badge === 'dot' ? label : `${label}, ${shown}`;

    const shared = {
      'aria-label': name,
      'data-badge': badge,
      'data-tone': tone,
      className: className ? `${styles.root} ${className}` : styles.root,
    };
    const content = (
      <>
        <span className={styles.icon} aria-hidden="true">
          {icon}
        </span>
        {badge === 'dot' ? (
          <span className={styles.dot} aria-hidden="true" />
        ) : (
          <span className={styles.count} aria-hidden="true">
            {shown}
          </span>
        )}
      </>
    );

    if (rest.href !== undefined) {
      return (
        <a ref={ref as Ref<HTMLAnchorElement>} {...shared} {...rest}>
          {content}
        </a>
      );
    }
    const { type = 'button', ...buttonRest } = rest;
    return (
      <button ref={ref as Ref<HTMLButtonElement>} type={type} {...shared} {...buttonRest}>
        {content}
      </button>
    );
  },
);

IconBadge.displayName = 'IconBadge';
