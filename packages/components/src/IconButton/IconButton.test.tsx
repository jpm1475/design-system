import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { describe, expect, it, vi } from 'vitest';
import { IconClose, IconDotsHorizontal } from '../Icon';
import { IconButton } from './IconButton';

describe('IconButton', () => {
  it('renders a native button with type="button" by default', () => {
    render(<IconButton icon={<IconClose />} label="Close" />);
    const button = screen.getByRole('button', { name: 'Close' });
    expect(button.tagName).toBe('BUTTON');
    expect(button).toHaveAttribute('type', 'button');
  });

  it('respects an explicit type', () => {
    render(<IconButton icon={<IconClose />} label="Send" type="submit" />);
    expect(screen.getByRole('button', { name: 'Send' })).toHaveAttribute('type', 'submit');
  });

  it('uses the label as aria-label and hides the icon from assistive tech', () => {
    render(<IconButton icon={<IconClose data-testid="icon" />} label="Close" />);
    const button = screen.getByRole('button', { name: 'Close' });
    expect(button).toHaveAttribute('aria-label', 'Close');
    expect(button).toHaveTextContent('');
    expect(button.children).toHaveLength(1);
    expect(button.firstElementChild).toHaveAttribute('aria-hidden', 'true');
    expect(button).toContainElement(screen.getByTestId('icon'));
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('renders variant and size as data attributes with defaults', () => {
    const { rerender } = render(<IconButton icon={<IconClose />} label="Close" />);
    const button = screen.getByRole('button', { name: 'Close' });
    expect(button).toHaveAttribute('data-variant', 'primary');
    expect(button).toHaveAttribute('data-size', 'md');
    rerender(<IconButton icon={<IconClose />} label="Close" variant="ghost" size="xs" />);
    expect(button).toHaveAttribute('data-variant', 'ghost');
    expect(button).toHaveAttribute('data-size', 'xs');
  });

  it('sets the icon context for the resting and disabled states', () => {
    const { rerender } = render(<IconButton icon={<IconClose />} label="Close" />);
    const button = screen.getByRole('button', { name: 'Close' });
    expect(button).toHaveAttribute('data-icon-context', 'inverse');
    rerender(<IconButton icon={<IconClose />} label="Close" disabled />);
    expect(button).toHaveAttribute('data-icon-context', 'disabled');
    rerender(<IconButton icon={<IconClose />} label="Close" variant="secondary" />);
    expect(button).not.toHaveAttribute('data-icon-context');
    rerender(<IconButton icon={<IconClose />} label="Close" variant="secondary" disabled />);
    expect(button).toHaveAttribute('data-icon-context', 'secondary');
    rerender(<IconButton icon={<IconClose />} label="Close" variant="ghost" disabled />);
    expect(button).not.toHaveAttribute('data-icon-context');
  });

  it('activates with click, Enter and Space', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<IconButton icon={<IconClose />} label="Close" onClick={onClick} />);
    const button = screen.getByRole('button', { name: 'Close' });

    await user.tab();
    expect(button).toHaveFocus();
    await user.keyboard('{Enter}');
    await user.keyboard(' ');
    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(3);
  });

  it('does not fire onClick when disabled and is not focusable', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<IconButton icon={<IconClose />} label="Close" disabled onClick={onClick} />);
    const button = screen.getByRole('button', { name: 'Close' });
    expect(button).toBeDisabled();

    await user.click(button);
    await user.tab();
    expect(button).not.toHaveFocus();
    await user.keyboard('{Enter}');
    await user.keyboard(' ');
    expect(onClick).not.toHaveBeenCalled();
  });

  it('merges className onto the root and passes native props through', () => {
    render(<IconButton icon={<IconClose />} label="Close" className="custom" name="close" />);
    const button = screen.getByRole('button', { name: 'Close' });
    expect(button).toHaveClass('custom');
    expect(button.className.split(' ').length).toBeGreaterThan(1);
    expect(button).toHaveAttribute('name', 'close');
  });

  it('forwards its ref to the button element', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<IconButton ref={ref} icon={<IconClose />} label="Close" />);
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
    expect(ref.current).toBe(screen.getByRole('button', { name: 'Close' }));
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <div>
        <IconButton icon={<IconClose />} label="Close" />
        <IconButton icon={<IconDotsHorizontal />} label="More actions" variant="secondary" />
        <IconButton icon={<IconClose />} label="Dismiss" variant="ghost" size="xs" />
        <IconButton icon={<IconClose />} label="Close" variant="primary" size="xl" disabled />
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
