'use client';

import { forwardRef, useId, useState } from 'react';
import type { ChangeEvent, ComponentPropsWithoutRef, ReactNode } from 'react';
import styles from './ToggleButton.module.css';

/** Figma `Size`: XS to XL. Track 32 to 64, options 24 to 48 (`size/toggle-button/*`). */
export type ToggleButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

/** One option in the group (Figma `Elements/Toggle Buttons`). */
export interface ToggleButtonOption {
  /** The value reported by `onValueChange` and submitted with a form. Unique within the group. */
  value: string;
  /** The visible text of the option, which is also its accessible name. */
  label: ReactNode;
  /** Makes this one option unavailable. Arrow keys skip it. Maps to Figma `Interaction=Disabled`. */
  disabled?: boolean;
}

export interface ToggleButtonProps extends Omit<
  ComponentPropsWithoutRef<'div'>,
  'onChange' | 'defaultValue' | 'children'
> {
  /** Accessible name of the group, rendered as `aria-label` on the radiogroup. */
  label: string;
  /** The options, in order. Pass at least one; 2 or more is the intended use. */
  options: ToggleButtonOption[];
  /** The selected value (controlled). Use with `onValueChange`. */
  value?: string;
  /**
   * The value selected at first (uncontrolled). When neither `value` nor `defaultValue` is given,
   * the first enabled option is selected, because a segmented control always has one selection.
   */
  defaultValue?: string;
  /** Called with the option's value when the user selects it, by pointer or arrow keys. */
  onValueChange?: (value: string) => void;
  /** Track height, padding, option height and type role. Maps to Figma `Size`. */
  size?: ToggleButtonSize;
  /** Disables every option in the group. */
  disabled?: boolean;
  /** The `name` shared by the radios, for form submission. Defaults to a generated id. */
  name?: string;
}

/**
 * A segmented control for switching between related views or options, one selected at a time.
 * It renders a `radiogroup` of native radio inputs, each inside a label styled as the option pill,
 * so the group is one Tab stop, arrow keys move the selection, and the value submits with a form.
 *
 * Hover, pressed and focus are CSS states, not props.
 */
export const ToggleButton = forwardRef<HTMLDivElement, ToggleButtonProps>(function ToggleButton(
  {
    label,
    options,
    value,
    defaultValue,
    onValueChange,
    size = 'md',
    disabled = false,
    name,
    className,
    ...rest
  },
  ref,
) {
  const generatedName = useId();
  const groupName = name ?? generatedName;
  const [uncontrolledValue, setUncontrolledValue] = useState(
    () => defaultValue ?? options.find((option) => !option.disabled)?.value,
  );
  const isControlled = value !== undefined;
  const selectedValue = isControlled ? value : uncontrolledValue;

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (!event.target.checked) return;
    if (!isControlled) setUncontrolledValue(event.target.value);
    onValueChange?.(event.target.value);
  };

  return (
    <div
      ref={ref}
      {...rest}
      role="radiogroup"
      aria-label={label}
      aria-disabled={disabled || undefined}
      data-size={size}
      className={className ? `${styles.root} ${className}` : styles.root}
    >
      {options.map((option) => (
        <label key={option.value} className={styles.option}>
          <input
            type="radio"
            className={styles.input}
            name={groupName}
            value={option.value}
            checked={selectedValue === option.value}
            disabled={disabled || option.disabled}
            onChange={handleChange}
          />
          {option.label}
        </label>
      ))}
    </div>
  );
});

ToggleButton.displayName = 'ToggleButton';
