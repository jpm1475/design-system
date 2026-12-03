import { forwardRef } from 'react';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import styles from './IconButton.module.css';

/** Figma `Type`: Primary (filled), Secondary (outlined), Ghost (no background until hover). */
export type IconButtonVariant = 'primary' | 'secondary' | 'ghost';

/** Figma `Size`: XS 40, SM 48, MD 56, LG 64, XL 72 (`size/icon-button/*`). */
export type IconButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface IconButtonProps extends Omit<
  ComponentPropsWithoutRef<'button'>,
  'children' | 'aria-label'
> {
  /** Visual style. Maps to Figma `Type`. */
  variant?: IconButtonVariant;
  /** Box and icon size. Maps to Figma `Size`. */
  size?: IconButtonSize;
  /** The one icon to show, for example `<IconClose />` (Figma `Icon`). Draw it in `currentColor`; the button sets its size and color. */
  icon: ReactNode;
  /** Accessible name, rendered as `aria-label`. The icon is hidden from assistive tech, so say what the button does. */
  label: string;
}

/**
 * Icon context (Figma icon-context mode) for the resting and disabled states. Hover and pressed
 * contexts are switched in CSS. Ghost takes its icon color from the ghost text tokens instead.
 */
const restingIconContext: Record<IconButtonVariant, string | undefined> = {
  primary: 'inverse',
  secondary: undefined,
  ghost: undefined,
};

const disabledIconContext: Record<IconButtonVariant, string | undefined> = {
  primary: 'disabled',
  secondary: 'secondary',
  ghost: undefined,
};

/** An icon-only button for compact actions, such as close, overflow and toolbar actions. */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  {
    variant = 'primary',
    size = 'md',
    disabled = false,
    icon,
    label,
    type = 'button',
    className,
    ...rest
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      aria-label={label}
      data-variant={variant}
      data-size={size}
      data-icon-context={disabled ? disabledIconContext[variant] : restingIconContext[variant]}
      className={className ? `${styles.root} ${className}` : styles.root}
      {...rest}
    >
      <span className={styles.icon} aria-hidden="true">
        {icon}
      </span>
    </button>
  );
});

IconButton.displayName = 'IconButton';
