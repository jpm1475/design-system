import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import * as root from './index';
import * as flags from './Flag/flags';
import * as icons from './Icon/icons';

describe('package root', () => {
  it('exports every generated icon under its own name, not shadowed by a component', () => {
    for (const [name, icon] of Object.entries(icons)) {
      expect((root as Record<string, unknown>)[name], name).toBe(icon);
    }
  });

  it('exports every generated flag under its own name, not shadowed by a component', () => {
    for (const [name, flag] of Object.entries(flags)) {
      expect((root as Record<string, unknown>)[name], name).toBe(flag);
    }
  });

  it('keeps the flag lookup out of the root entry, so one flag never pulls in all of them', () => {
    expect(root).not.toHaveProperty('flagByCode');
    for (const file of ['src/index.ts', 'src/Flag/index.ts']) {
      expect(readFileSync(file, 'utf8'), file).not.toMatch(/FlagLookup/);
    }
  });
});
