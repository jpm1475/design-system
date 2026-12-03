import { forwardRef } from 'react';
import type { ComponentPropsWithoutRef } from 'react';
import { IconEmail } from '../Icon/icons/IconEmail';
import { IconFacebook } from '../Icon/icons/IconFacebook';
import { IconInstagram } from '../Icon/icons/IconInstagram';
import { IconLinkedin } from '../Icon/icons/IconLinkedin';
import { IconPinterest } from '../Icon/icons/IconPinterest';
import { IconTiktok } from '../Icon/icons/IconTiktok';
import { IconTwitter } from '../Icon/icons/IconTwitter';
import styles from './SocialIcon.module.css';

/** Figma `Icon`: Facebook, Instagram, Twitter, LinkedIn, Email, Pinterest, TikTok. */
export type SocialIconNetwork =
  'facebook' | 'instagram' | 'twitter' | 'linkedin' | 'email' | 'pinterest' | 'tiktok';

/** Figma `Style`: Boxed, Plain. */
export type SocialIconVariant = 'boxed' | 'plain';

/** Figma `Tone`: Light for light surfaces, Dark for dark surfaces. */
export type SocialIconTone = 'light' | 'dark';

export interface SocialIconProps extends Omit<
  ComponentPropsWithoutRef<'a'>,
  'children' | 'aria-label'
> {
  /** Which network's icon to show. Maps to Figma `Icon`. */
  network: SocialIconNetwork;
  /**
   * `boxed`: a 20px icon in a 36px square. `plain`: a 24px icon in a round 40px hit area.
   * Maps to Figma `Style`.
   */
  variant?: SocialIconVariant;
  /**
   * Surface the link sits on: `light` for the default surface, `dark` for an inverse surface.
   * The colors follow the theme, so this holds in both the light and the dark theme. Maps to Figma `Tone`.
   */
  tone?: SocialIconTone;
  /** Accessible name of the link, for example "Follow on Instagram". The icon itself is decorative. */
  label: string;
}

const icons = {
  facebook: IconFacebook,
  instagram: IconInstagram,
  twitter: IconTwitter,
  linkedin: IconLinkedin,
  email: IconEmail,
  pinterest: IconPinterest,
  tiktok: IconTiktok,
} satisfies Record<SocialIconNetwork, typeof IconFacebook>;

/**
 * A link to one social network, shown as its icon (Figma "Social Icon").
 * Hover, pressed and focus are CSS states, not props.
 */
export const SocialIcon = forwardRef<HTMLAnchorElement, SocialIconProps>(function SocialIcon(
  { network, variant = 'boxed', tone = 'light', label, className, ...rest },
  ref,
) {
  const NetworkIcon = icons[network];
  // Boxed sits on a filled box of the opposite surface, so its icon context is flipped.
  const onInverse = variant === 'boxed' ? tone === 'light' : tone === 'dark';
  return (
    <a
      ref={ref}
      aria-label={label}
      data-variant={variant}
      data-tone={tone}
      className={className ? `${styles.root} ${className}` : styles.root}
      {...rest}
    >
      <NetworkIcon className={styles.icon} context={onInverse ? 'inverse' : 'primary'} />
    </a>
  );
});

SocialIcon.displayName = 'SocialIcon';
