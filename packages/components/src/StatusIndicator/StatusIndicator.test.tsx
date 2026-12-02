import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { describe, expect, it } from 'vitest';
import { StatusIndicator } from './StatusIndicator';

describe('StatusIndicator', () => {
  it('is an image with an accessible name when it has a label', () => {
    render(<StatusIndicator status="busy" label="Busy" />);
    const dot = screen.getByRole('img', { name: 'Busy' });
    expect(dot).toHaveAttribute('data-status', 'busy');
    expect(dot).not.toHaveAttribute('aria-hidden');
  });

  it('is hidden from assistive tech when it has no label', () => {
    const { container } = render(<StatusIndicator status="away" />);
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('defaults to the Figma default variant, Active', () => {
    render(<StatusIndicator label="Active" />);
    expect(screen.getByRole('img', { name: 'Active' })).toHaveAttribute('data-status', 'active');
  });

  it.each(['active', 'away', 'busy', 'offline'] as const)('renders the %s status', (status) => {
    render(<StatusIndicator status={status} label={status} />);
    expect(screen.getByRole('img', { name: status })).toHaveAttribute('data-status', status);
  });

  it('merges className onto the root and passes native props through', () => {
    render(<StatusIndicator className="custom" data-testid="dot" />);
    const dot = screen.getByTestId('dot');
    expect(dot).toHaveClass('custom');
    expect(dot.className.split(' ').length).toBeGreaterThan(1);
  });

  it('forwards its ref to the span', () => {
    const ref = createRef<HTMLSpanElement>();
    render(<StatusIndicator ref={ref} label="Active" />);
    expect(ref.current).toBe(screen.getByRole('img', { name: 'Active' }));
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <p>
        <StatusIndicator status="active" label="Active" />
        <StatusIndicator status="offline" /> Offline
      </p>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
