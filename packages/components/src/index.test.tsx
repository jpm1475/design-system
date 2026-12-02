import { describe, expect, it } from 'vitest';
import * as root from './index';
import * as icons from './Icon/icons';

describe('package root', () => {
  it('exports every generated icon under its own name, not shadowed by a component', () => {
    for (const [name, icon] of Object.entries(icons)) {
      expect((root as Record<string, unknown>)[name], name).toBe(icon);
    }
  });
});
