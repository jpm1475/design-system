import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { describe, expect, it } from 'vitest';
import { IconBox } from './IconBox';
import { IconHeart } from '../Icon';

describe('IconBox', () => {
  it('renders the icon and is decorative when it has no label', () => {
    const { container } = render(<IconBox icon={<IconHeart />} />);
    const box = container.firstElementChild;
    expect(box?.querySelector('svg')).toBeInTheDocument();
    expect(box).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('is an image with an accessible name when it has a label', () => {
    render(<IconBox icon={<IconHeart />} label="Favorites" />);
    const box = screen.getByRole('img', { name: 'Favorites' });
    expect(box).not.toHaveAttribute('aria-hidden');
    // The icon inside stays hidden, so the name is announced once.
    expect(box.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('defaults to the Figma default variant, MD and Rounded', () => {
    render(<IconBox icon={<IconHeart />} label="Favorites" />);
    const box = screen.getByRole('img', { name: 'Favorites' });
    expect(box).toHaveAttribute('data-size', 'md');
    expect(box).toHaveAttribute('data-shape', 'rounded');
  });

  it('renders size and shape as data attributes', () => {
    render(<IconBox icon={<IconHeart />} label="Favorites" size="xl" shape="circle" />);
    const box = screen.getByRole('img', { name: 'Favorites' });
    expect(box).toHaveAttribute('data-size', 'xl');
    expect(box).toHaveAttribute('data-shape', 'circle');
  });

  it('merges className onto the root and passes native props through', () => {
    render(<IconBox icon={<IconHeart />} className="custom" data-testid="box" />);
    const box = screen.getByTestId('box');
    expect(box).toHaveClass('custom');
    expect(box.className.split(' ').length).toBeGreaterThan(1);
  });

  it('forwards its ref to the span', () => {
    const ref = createRef<HTMLSpanElement>();
    render(<IconBox ref={ref} icon={<IconHeart />} label="Favorites" />);
    expect(ref.current).toBe(screen.getByRole('img', { name: 'Favorites' }));
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <div>
        <IconBox icon={<IconHeart />} />
        <IconBox icon={<IconHeart />} label="Favorites" />
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
