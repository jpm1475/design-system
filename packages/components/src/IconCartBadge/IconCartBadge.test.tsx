import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { describe, expect, it } from 'vitest';
import { IconCartBadge } from './IconCartBadge';

describe('IconCartBadge', () => {
  it('is an image named by its label', () => {
    render(<IconCartBadge count={3} label="3 items in cart" />);
    expect(screen.getByRole('img', { name: '3 items in cart' })).toBeInTheDocument();
  });

  it('shows the count as the Number style', () => {
    render(<IconCartBadge count={12} label="12 items in cart" />);
    const cart = screen.getByRole('img', { name: '12 items in cart' });
    expect(cart).toHaveAttribute('data-variant', 'number');
    expect(cart).toHaveTextContent('12');
  });

  it('shows a zero count rather than falling back to the dot', () => {
    render(<IconCartBadge count={0} label="Cart is empty" />);
    const cart = screen.getByRole('img', { name: 'Cart is empty' });
    expect(cart).toHaveAttribute('data-variant', 'number');
    expect(cart).toHaveTextContent('0');
  });

  it.each([null, Number.NaN, Number.POSITIVE_INFINITY])(
    'falls back to the dot when the count is %s',
    (count) => {
      render(<IconCartBadge count={count} label="Cart" />);
      const cart = screen.getByRole('img', { name: 'Cart' });
      expect(cart).toHaveAttribute('data-variant', 'dot');
      expect(cart).toHaveTextContent('');
    },
  );

  it('shows 0 for a negative count and drops fractions', () => {
    const { rerender } = render(<IconCartBadge count={-2} label="Cart" />);
    expect(screen.getByRole('img', { name: 'Cart' })).toHaveTextContent('0');
    rerender(<IconCartBadge count={2.7} label="Cart" />);
    expect(screen.getByRole('img', { name: 'Cart' })).toHaveTextContent('2');
  });

  it('shows the Dot style when there is no count', () => {
    render(<IconCartBadge label="Cart, new items" />);
    const cart = screen.getByRole('img', { name: 'Cart, new items' });
    expect(cart).toHaveAttribute('data-variant', 'dot');
    expect(cart).toHaveTextContent('');
  });

  it('hides the icon and the badge from assistive tech, leaving only the label', () => {
    render(<IconCartBadge count={3} label="3 items in cart" />);
    const cart = screen.getByRole('img', { name: '3 items in cart' });
    expect(screen.getAllByRole('img')).toHaveLength(1);
    for (const child of cart.children) expect(child).toHaveAttribute('aria-hidden', 'true');
  });

  it('defaults to the Figma default tone, Light', () => {
    render(<IconCartBadge count={1} label="1 item in cart" />);
    expect(screen.getByRole('img', { name: '1 item in cart' })).toHaveAttribute(
      'data-tone',
      'light',
    );
  });

  it('renders the dark tone', () => {
    render(<IconCartBadge count={1} tone="dark" label="1 item in cart" />);
    expect(screen.getByRole('img', { name: '1 item in cart' })).toHaveAttribute(
      'data-tone',
      'dark',
    );
  });

  it('merges className onto the root and passes native props through', () => {
    render(<IconCartBadge label="Cart" className="custom" data-testid="cart" />);
    const cart = screen.getByTestId('cart');
    expect(cart).toHaveClass('custom');
    expect(cart.className.split(' ').length).toBeGreaterThan(1);
  });

  it('forwards its ref to the span', () => {
    const ref = createRef<HTMLSpanElement>();
    render(<IconCartBadge ref={ref} label="Cart" />);
    expect(ref.current).toBe(screen.getByRole('img', { name: 'Cart' }));
  });

  it('has no axe violations, alone or inside a link', async () => {
    const { container } = render(
      <div>
        <IconCartBadge count={3} label="3 items in cart" />
        <a href="/cart">
          <IconCartBadge label="Cart, new items" />
        </a>
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
