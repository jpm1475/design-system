import { createRef } from 'react';
import { readdirSync, readFileSync } from 'node:fs';
import { render, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { describe, expect, it } from 'vitest';
import { Flag } from './Flag';
import * as flags from './flags';
import { FlagGbEng, FlagUs } from './flags';
import { flagByCode } from '../FlagLookup';

describe('Flag', () => {
  it('is hidden from assistive tech when it has no label', () => {
    const { container } = render(<FlagUs />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).not.toHaveAttribute('role');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('is an image with an accessible name when it has a label', () => {
    render(<FlagUs label="United States" />);
    const svg = screen.getByRole('img', { name: 'United States' });
    expect(svg).not.toHaveAttribute('aria-hidden');
  });

  it('is large by default', () => {
    render(<FlagUs label="United States" />);
    expect(screen.getByRole('img', { name: 'United States' })).toHaveAttribute('data-size', 'lg');
  });

  it.each(['sm', 'md', 'lg'] as const)('renders size %s as a data attribute', (size) => {
    render(<FlagGbEng label="England" size={size} />);
    expect(screen.getByRole('img', { name: 'England' })).toHaveAttribute('data-size', size);
  });

  it('draws on the 32 by 24 grid and cannot be focused', () => {
    render(<FlagUs label="United States" />);
    const svg = screen.getByRole('img', { name: 'United States' });
    expect(svg).toHaveAttribute('viewBox', '0 0 32 24');
    expect(svg).toHaveAttribute('focusable', 'false');
  });

  it('has no context prop: flags are never recolored', () => {
    // @ts-expect-error flags do not take the icon-context colors
    render(<FlagUs label="United States" context="brand" />);
  });

  it('merges className onto the root and passes native props through', () => {
    render(<FlagUs label="United States" className="custom" data-testid="flag" />);
    const svg = screen.getByTestId('flag');
    expect(svg).toHaveClass('custom');
    expect(svg.getAttribute('class')?.split(' ').length).toBeGreaterThan(1);
  });

  it('forwards its ref to the svg', () => {
    const ref = createRef<SVGSVGElement>();
    render(<FlagUs ref={ref} label="United States" />);
    expect(ref.current).toBe(screen.getByRole('img', { name: 'United States' }));
  });

  it('wraps custom artwork', () => {
    render(
      <Flag label="Custom">
        <path d="M0 0H32V24H0Z" fill="#fff" />
      </Flag>,
    );
    expect(screen.getByRole('img', { name: 'Custom' }).querySelector('path')).toBeInTheDocument();
  });

  it('has one component per SVG source and a lookup entry for each of the 270 codes', () => {
    const sources = readdirSync('src/Flag/svg')
      .filter((file) => file.endsWith('.svg'))
      .map((file) => file.replace(/\.svg$/, ''))
      .sort();
    expect(sources).toHaveLength(270);
    expect(Object.keys(flags)).toHaveLength(270);
    expect(Object.keys(flagByCode).sort()).toEqual(sources);
    expect(new Set(Object.values(flagByCode)).size).toBe(270);
    for (const Component of Object.values(flagByCode)) {
      expect(Object.values(flags)).toContain(Component);
    }
    expect(flagByCode['gb-eng']).toBe(FlagGbEng);
    expect(flagByCode.us).toBe(FlagUs);
    expect(FlagGbEng.displayName).toBe('FlagGbEng');
  });

  it('renders every flag with its own artwork, unique ids and references that resolve', () => {
    for (const [code, Component] of Object.entries(flagByCode)) {
      const { container, unmount } = render(<Component />);
      const svg = container.querySelector('svg');
      expect(svg, code).toHaveAttribute('viewBox', '0 0 32 24');
      expect(svg?.querySelectorAll('path').length, code).toBeGreaterThan(0);

      const ids = [...(svg?.querySelectorAll('[id]') ?? [])].map((node) => node.id);
      expect(new Set(ids).size, `${code} ids`).toBe(ids.length);
      for (const id of ids) expect(id, code).toMatch(new RegExp(`^flag-${code}-[a-z]+$`));

      const markup = svg?.outerHTML ?? '';
      expect(markup, code).not.toMatch(/currentcolor/i);
      const refs = [...markup.matchAll(/url\(#([^)]+)\)/g)].map((match) => match[1]);
      for (const ref of refs) expect(ids, `${code} url(#${ref})`).toContain(ref);
      for (const id of ids) expect(refs, `${code} unused #${id}`).toContain(id);
      unmount();
    }
  });

  it('never uses currentColor in a generated flag', () => {
    for (const dir of ['src/Flag/svg', 'src/Flag/flags']) {
      for (const file of readdirSync(dir)) {
        expect(readFileSync(`${dir}/${file}`, 'utf8'), file).not.toMatch(/currentcolor/i);
      }
    }
  });

  it('is not reachable from the root entry through the lookup', () => {
    for (const file of ['src/index.ts', 'src/Flag/index.ts']) {
      expect(readFileSync(file, 'utf8'), file).not.toMatch(/FlagLookup|flagByCode/);
    }
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <div>
        <FlagUs label="United States" />
        <p>
          <FlagGbEng /> England
        </p>
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
