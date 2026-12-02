import { createRef } from 'react';
import { readdirSync } from 'node:fs';
import { render, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { describe, expect, it } from 'vitest';
import { Icon } from './Icon';
import * as icons from './icons';
import { IconArrowRight, IconClose } from './icons';

describe('Icon', () => {
  it('is hidden from assistive tech when it has no label', () => {
    const { container } = render(<IconArrowRight />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).not.toHaveAttribute('role');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('is an image with an accessible name when it has a label', () => {
    render(<IconClose label="Close" />);
    const svg = screen.getByRole('img', { name: 'Close' });
    expect(svg).not.toHaveAttribute('aria-hidden');
  });

  it('renders size and context as data attributes', () => {
    render(<IconClose label="Close" size="sm" context="brand" />);
    const svg = screen.getByRole('img', { name: 'Close' });
    expect(svg).toHaveAttribute('data-size', 'sm');
    expect(svg).toHaveAttribute('data-context', 'brand');
  });

  it('sets no size or context by default, so a parent can size and color it', () => {
    render(<IconClose label="Close" />);
    const svg = screen.getByRole('img', { name: 'Close' });
    expect(svg).not.toHaveAttribute('data-size');
    expect(svg).not.toHaveAttribute('data-context');
  });

  it('cannot be focused', () => {
    render(<IconClose label="Close" />);
    expect(screen.getByRole('img', { name: 'Close' })).toHaveAttribute('focusable', 'false');
  });

  it('merges className onto the root and passes native props through', () => {
    render(<IconClose label="Close" className="custom" data-testid="icon" />);
    const svg = screen.getByTestId('icon');
    expect(svg).toHaveClass('custom');
    expect(svg.getAttribute('class')?.split(' ').length).toBeGreaterThan(1);
  });

  it('forwards its ref to the svg', () => {
    const ref = createRef<SVGSVGElement>();
    render(<IconClose ref={ref} label="Close" />);
    expect(ref.current).toBe(screen.getByRole('img', { name: 'Close' }));
  });

  it('wraps custom artwork', () => {
    render(
      <Icon label="Plus">
        <path d="M4 12h16M12 4v16" stroke="currentColor" />
      </Icon>,
    );
    expect(screen.getByRole('img', { name: 'Plus' }).querySelector('path')).toBeInTheDocument();
  });

  it('has one component per SVG source, each drawn only in currentColor', () => {
    const sources = readdirSync('src/Icon/svg').filter((file) => file.endsWith('.svg'));
    const entries = Object.entries(icons);
    expect(entries).toHaveLength(sources.length);
    for (const [name, Component] of entries) {
      const { container, unmount } = render(<Component />);
      const svg = container.querySelector('svg');
      expect(svg, name).toHaveAttribute('viewBox', '0 0 24 24');
      expect(svg?.children.length, name).toBeGreaterThan(0);
      for (const node of svg?.querySelectorAll('[fill], [stroke]') ?? []) {
        for (const attr of ['fill', 'stroke']) {
          const value = node.getAttribute(attr);
          if (value !== null) expect(['currentColor', 'none'], `${name} ${attr}`).toContain(value);
        }
      }
      unmount();
    }
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <div>
        <IconArrowRight />
        <IconClose label="Close" />
        <button type="button">
          <IconArrowRight /> Next
        </button>
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
