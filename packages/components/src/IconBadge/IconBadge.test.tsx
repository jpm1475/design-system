import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { describe, expect, it, vi } from 'vitest';
import { IconBag, IconNotification } from '../Icon';
import { IconBadge } from './IconBadge';

describe('IconBadge', () => {
  it('renders a native button with type="button" by default', () => {
    render(<IconBadge icon={<IconBag />} count={3} label="Cart" />);
    const button = screen.getByRole('button', { name: 'Cart, 3' });
    expect(button.tagName).toBe('BUTTON');
    expect(button).toHaveAttribute('type', 'button');
  });

  it('lets the button type be overridden', () => {
    render(<IconBadge icon={<IconBag />} count={3} label="Cart" type="submit" />);
    expect(screen.getByRole('button', { name: 'Cart, 3' })).toHaveAttribute('type', 'submit');
  });

  it('renders a link when href is given', () => {
    render(<IconBadge icon={<IconBag />} count={3} label="Cart" href="/cart" />);
    const link = screen.getByRole('link', { name: 'Cart, 3' });
    expect(link.tagName).toBe('A');
    expect(link).toHaveAttribute('href', '/cart');
    expect(link).not.toHaveAttribute('type');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('names the control with a string label and the count', () => {
    render(<IconBadge icon={<IconBag />} count={3} label="Cart" />);
    expect(screen.getByRole('button', { name: 'Cart, 3' })).toHaveTextContent('3');
  });

  it('names the control with what a function label returns for the count', () => {
    const label = vi.fn((count: number) => `Cart, ${count} items`);
    render(<IconBadge icon={<IconBag />} count={12} label={label} />);
    expect(screen.getByRole('button', { name: 'Cart, 12 items' })).toHaveTextContent('12');
    expect(label).toHaveBeenCalledWith(12);
  });

  it('names the dot control with the label as given, and shows no number', () => {
    render(
      <IconBadge icon={<IconNotification />} badge="dot" label="Notifications, new activity" />,
    );
    const button = screen.getByRole('button', { name: 'Notifications, new activity' });
    expect(button).toHaveTextContent('');
  });

  it.each([
    [-2, '0'],
    [2.7, '2'],
    [Number.NaN, '0'],
    [Number.POSITIVE_INFINITY, '0'],
  ])('sanitises a count of %s to %s in the text and the name', (count, shown) => {
    const { unmount } = render(<IconBadge icon={<IconBag />} count={count} label="Cart" />);
    expect(screen.getByRole('button', { name: `Cart, ${shown}` })).toHaveTextContent(shown);
    unmount();
    render(<IconBadge icon={<IconBag />} count={count} label={(n) => `Cart, ${n} items`} />);
    expect(screen.getByRole('button', { name: `Cart, ${shown} items` })).toHaveTextContent(shown);
  });

  it('treats a count that is not a number at runtime as 0', () => {
    // @ts-expect-error count must be a number
    render(<IconBadge icon={<IconBag />} count="7" label="Cart" />);
    expect(screen.getByRole('button', { name: 'Cart, 0' })).toHaveTextContent('0');
  });

  it('shows a zero count', () => {
    render(<IconBadge icon={<IconBag />} count={0} label="Cart" />);
    expect(screen.getByRole('button', { name: 'Cart, 0' })).toHaveTextContent('0');
  });

  it('hides the icon and the badge from assistive tech, leaving only the label', () => {
    const { rerender } = render(<IconBadge icon={<IconBag />} count={3} label="Cart" />);
    const button = screen.getByRole('button');
    expect(button.children).toHaveLength(2);
    for (const child of button.children) expect(child).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByText('3')).toHaveAttribute('aria-hidden', 'true');
    rerender(<IconBadge icon={<IconBag />} badge="dot" label="Cart, new items" />);
    expect(button.children).toHaveLength(2);
    for (const child of button.children) expect(child).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('renders the passed icon', () => {
    render(<IconBadge icon={<IconBag data-testid="icon" />} count={1} label="Cart" />);
    expect(screen.getByRole('button')).toContainElement(screen.getByTestId('icon'));
  });

  it('renders badge and tone as data attributes with the Figma defaults', () => {
    const { rerender } = render(<IconBadge icon={<IconBag />} count={3} label="Cart" />);
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('data-badge', 'count');
    expect(button).toHaveAttribute('data-tone', 'light');
    rerender(<IconBadge icon={<IconBag />} badge="dot" tone="dark" label="Cart, new items" />);
    expect(button).toHaveAttribute('data-badge', 'dot');
    expect(button).toHaveAttribute('data-tone', 'dark');
  });

  it('forwards its ref to the button element', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<IconBadge ref={ref} icon={<IconBag />} count={3} label="Cart" />);
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
    expect(ref.current).toBe(screen.getByRole('button'));
  });

  it('forwards its ref to the anchor element', () => {
    const ref = createRef<HTMLAnchorElement>();
    render(<IconBadge ref={ref} icon={<IconBag />} count={3} label="Cart" href="/cart" />);
    expect(ref.current).toBeInstanceOf(HTMLAnchorElement);
    expect(ref.current).toBe(screen.getByRole('link'));
  });

  it('merges className onto the root and passes native props through', () => {
    const { rerender } = render(
      <IconBadge icon={<IconBag />} count={3} label="Cart" className="custom" name="cart" />,
    );
    const button = screen.getByRole('button');
    expect(button).toHaveClass('custom');
    expect(button.className.split(' ').length).toBeGreaterThan(1);
    expect(button).toHaveAttribute('name', 'cart');
    rerender(
      <IconBadge
        icon={<IconBag />}
        count={3}
        label="Cart"
        href="/cart"
        className="custom"
        target="_blank"
        rel="noopener noreferrer"
      />,
    );
    const link = screen.getByRole('link');
    expect(link).toHaveClass('custom');
    expect(link.className.split(' ').length).toBeGreaterThan(1);
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('calls onClick when clicked', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<IconBadge icon={<IconBag />} count={3} label="Cart" onClick={onClick} />);
    await user.click(screen.getByRole('button', { name: 'Cart, 3' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('is reachable with Tab and activates with Enter and Space', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<IconBadge icon={<IconBag />} count={3} label="Cart" onClick={onClick} />);
    await user.tab();
    expect(screen.getByRole('button', { name: 'Cart, 3' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledTimes(1);
    await user.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it('does not call onClick when natively disabled', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<IconBadge icon={<IconBag />} count={3} label="Cart" onClick={onClick} disabled />);
    await user.click(screen.getByRole('button', { name: 'Cart, 3' }));
    expect(onClick).not.toHaveBeenCalled();
  });

  it('is reachable with Tab as a link', async () => {
    const user = userEvent.setup();
    render(<IconBadge icon={<IconBag />} count={3} label="Cart" href="/cart" />);
    await user.tab();
    expect(screen.getByRole('link', { name: 'Cart, 3' })).toHaveFocus();
  });

  it('has no axe violations as a button', async () => {
    const { container } = render(
      <div>
        <IconBadge icon={<IconBag />} count={3} label={(count) => `Cart, ${count} items`} />
        <IconBadge
          icon={<IconNotification />}
          badge="dot"
          tone="dark"
          label="Notifications, new activity"
        />
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it('has no axe violations as a link', async () => {
    const { container } = render(
      <div>
        <IconBadge icon={<IconBag />} count={3} label="Cart" href="/cart" />
        <IconBadge
          icon={<IconNotification />}
          badge="dot"
          tone="dark"
          label="Notifications, new activity"
          href="/notifications"
        />
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
