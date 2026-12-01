import { createElement, useEffect, type ReactNode } from 'react';
import type { Decorator, Preview } from '@storybook/react-vite';
import { addons } from 'storybook/preview-api';
import { GLOBALS_UPDATED, SET_GLOBALS } from 'storybook/internal/core-events';
import { breakpoints, themes } from '@jpm1475/ds-tokens';
import '@jpm1475/ds-fonts/fonts.css';
import '@jpm1475/ds-tokens/tokens.css';

// Width used for the base breakpoint, whose min-width is 0.
const BASE_VIEWPORT_WIDTH = 375;

const viewports = Object.fromEntries(
  Object.entries(breakpoints)
    .sort(([, a], [, b]) => a - b)
    .map(([name, minWidth]) => {
      const width = minWidth || BASE_VIEWPORT_WIDTH;
      return [
        name,
        {
          name: `${name[0].toUpperCase()}${name.slice(1)} (${width}px)`,
          styles: { width: `${width}px`, height: '900px' },
          type: width < 600 ? 'mobile' : width < 1200 ? 'tablet' : 'desktop',
        },
      ];
    }),
);

// Theme modes come from the tokens package (the `semantics` modes in Figma). The first one
// is the default, which tokens.css also puts on :root.
const themeNames = Object.keys(themes);
const DEFAULT_THEME = themeNames[0];
const SURFACE = 'var(--ds-color-surface-default)';

const applyTheme = (theme: unknown) => {
  document.documentElement.dataset.theme =
    typeof theme === 'string' && themeNames.includes(theme) ? theme : DEFAULT_THEME;
};

// Docs pages without stories (the Foundations MDX pages) never run decorators, so the
// toolbar choice is also applied to <html> straight from the globals events.
applyTheme(DEFAULT_THEME);
const channel = addons.getChannel();
for (const event of [SET_GLOBALS, GLOBALS_UPDATED])
  channel.on(event, ({ globals }: { globals?: { theme?: unknown } }) => applyTheme(globals?.theme));

function ThemeSurface({
  theme,
  docs,
  padded,
  children,
}: {
  theme: string;
  docs: boolean;
  padded: boolean;
  children?: ReactNode;
}) {
  // Canvas: theme the whole page. Docs: theme only the story's own box, below.
  useEffect(() => {
    if (docs) return;
    applyTheme(theme);
    document.body.style.backgroundColor = SURFACE;
  }, [theme, docs]);
  if (!docs) return children;
  const themed = theme !== DEFAULT_THEME;
  return createElement(
    'div',
    {
      'data-theme': theme,
      style: themed ? { background: SURFACE, padding: padded ? 16 : 0 } : undefined,
    },
    children,
  );
}

const withTheme: Decorator = (Story, context) =>
  createElement(
    ThemeSurface,
    {
      theme: (context.globals.theme as string | undefined) ?? DEFAULT_THEME,
      docs: context.viewMode === 'docs',
      padded: context.parameters.layout !== 'fullscreen',
    },
    createElement(Story),
  );

const preview: Preview = {
  globalTypes: {
    theme: {
      description: 'Theme mode (sets data-theme)',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: themeNames.map((name) => ({
          value: name,
          title: `${name[0].toUpperCase()}${name.slice(1)}`,
        })),
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: DEFAULT_THEME },
  decorators: [withTheme],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    viewport: { options: viewports },
    options: {
      storySort: { order: ['Foundations', 'Components', 'Patterns', 'Blocks'] },
    },
    a11y: { test: 'error' },
  },
  // Load every THICCCBOI face before a story renders, so Storybook and Chromatic
  // never capture the fallback font.
  loaders: [
    async () => {
      const faces = [...document.fonts].filter((f) => f.family.replace(/"/g, '') === 'THICCCBOI');
      await Promise.all(faces.map((f) => f.load()));
      await document.fonts.ready;
      return {};
    },
  ],
};

export default preview;
