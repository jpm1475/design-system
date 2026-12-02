import { forwardRef } from 'react';
import type { ComponentPropsWithoutRef } from 'react';
import styles from './StatusIndicator.module.css';

/** Figma `Status`: Active, Away, Busy, Offline. */
export type StatusIndicatorStatus = 'active' | 'away' | 'busy' | 'offline';

export interface StatusIndicatorProps extends Omit<ComponentPropsWithoutRef<'span'>, 'children'> {
  /** Presence status, shown as the dot color. Maps to Figma `Status`. */
  status?: StatusIndicatorStatus;
  /**
   * Accessible name, for example "Active". With it the dot is announced as an image.
   * Leave it out only when the status is already in visible text next to the dot;
   * color alone does not convey status.
   */
  label?: string;
}

/** Status dot for presence: active, away, busy or offline. */
export const StatusIndicator = forwardRef<HTMLSpanElement, StatusIndicatorProps>(
  function StatusIndicator({ status = 'active', label, className, ...rest }, ref) {
    return (
      <span
        ref={ref}
        role={label ? 'img' : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
        data-status={status}
        className={className ? `${styles.root} ${className}` : styles.root}
        {...rest}
      />
    );
  },
);

StatusIndicator.displayName = 'StatusIndicator';
