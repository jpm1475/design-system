import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { describe, expect, it } from 'vitest';
import { SocialIcon } from './SocialIcon';
import type { SocialIconNetwork } from './SocialIcon';

const networks: SocialIconNetwork[] = [
  'facebook',
  'instagram',
  'twitter',
  'linkedin',
  'email',
  'pinterest',
  'tiktok',
];

describe('SocialIcon', () => {
  it('renders a native link named by its label, with its href', () => {
    render(<SocialIcon network="instagram" label="Follow on Instagram" href="/instagram" />);
    const link = screen.getByRole('link', { name: 'Follow on Instagram' });
    expect(link.tagName).toBe('A');
    expect(link).toHaveAttribute('href', '/instagram');
  });

  it('renders variant and tone as data attributes with the Figma defaults', () => {
    const { rerender } = render(<SocialIcon network="facebook" label="Facebook" href="/fb" />);
    const link = screen.getByRole('link', { name: 'Facebook' });
    expect(link).toHaveAttribute('data-variant', 'boxed');
    expect(link).toHaveAttribute('data-tone', 'light');
    rerender(
      <SocialIcon network="facebook" label="Facebook" href="/fb" variant="plain" tone="dark" />,
    );
    expect(link).toHaveAttribute('data-variant', 'plain');
    expect(link).toHaveAttribute('data-tone', 'dark');
  });

  it.each(networks)('renders the %s icon, hidden from assistive tech', (network) => {
    render(<SocialIcon network={network} label={network} href="/go" />);
    const link = screen.getByRole('link', { name: network });
    const icon = link.querySelector('svg');
    expect(icon).not.toBeNull();
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(icon?.childElementCount).toBeGreaterThan(0);
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('draws a different icon for each network', () => {
    const { container } = render(
      <>
        {networks.map((network) => (
          <SocialIcon key={network} network={network} label={network} href="/go" />
        ))}
      </>,
    );
    const artwork = [...container.querySelectorAll('svg')].map((svg) => svg.innerHTML);
    expect(new Set(artwork).size).toBe(networks.length);
  });

  it.each([
    ['boxed', 'light', 'inverse'],
    ['boxed', 'dark', 'primary'],
    ['plain', 'light', 'primary'],
    ['plain', 'dark', 'inverse'],
  ] as const)('gives the %s, %s icon the %s context', (variant, tone, context) => {
    render(
      <SocialIcon network="twitter" label="Twitter" href="/x" variant={variant} tone={tone} />,
    );
    const icon = screen.getByRole('link', { name: 'Twitter' }).querySelector('svg');
    expect(icon).toHaveAttribute('data-context', context);
  });

  it('is reachable with Tab', async () => {
    const user = userEvent.setup();
    render(<SocialIcon network="linkedin" label="Connect on LinkedIn" href="/in" />);
    await user.tab();
    expect(screen.getByRole('link', { name: 'Connect on LinkedIn' })).toHaveFocus();
  });

  it('merges className onto the root and passes native props through', () => {
    render(
      <SocialIcon
        network="email"
        label="Email us"
        href="mailto:hello@example.com"
        className="custom"
        target="_blank"
        rel="noopener noreferrer"
      />,
    );
    const link = screen.getByRole('link', { name: 'Email us' });
    expect(link).toHaveClass('custom');
    expect(link.className.split(' ').length).toBeGreaterThan(1);
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('forwards its ref to the anchor element', () => {
    const ref = createRef<HTMLAnchorElement>();
    render(<SocialIcon ref={ref} network="tiktok" label="TikTok" href="/tt" />);
    expect(ref.current).toBe(screen.getByRole('link', { name: 'TikTok' }));
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <div>
        <SocialIcon network="facebook" label="Follow on Facebook" href="/a" />
        <SocialIcon network="instagram" label="Follow on Instagram" href="/b" tone="dark" />
        <SocialIcon network="pinterest" label="Follow on Pinterest" href="/c" variant="plain" />
        <SocialIcon
          network="email"
          label="Email us"
          href="mailto:hello@example.com"
          variant="plain"
          tone="dark"
        />
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
