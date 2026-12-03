import { useState } from 'react';
import type { CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { FlagSize } from './Flag';
import { FlagDe, FlagEe, FlagId, FlagJp, FlagUs } from './flags';
// The catalog shows every flag, so it uses the lookup entry point. Product code that knows its
// flags imports them by name instead.
import { flagByCode } from '../FlagLookup';
import type { FlagCode } from '../FlagLookup';

const sizes: FlagSize[] = ['sm', 'md', 'lg'];
const codes = Object.keys(flagByCode) as FlagCode[];

// Story-only layout.
const row: CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: 'var(--ds-spacing-2xl)',
};
const caption: CSSProperties = {
  fontFamily: 'var(--ds-type-body7-font-family)',
  fontSize: 'var(--ds-type-body7-font-size)',
  fontWeight: 'var(--ds-type-body7-font-weight)',
  lineHeight: 'var(--ds-type-body7-line-height)',
  color: 'var(--ds-color-text-secondary)',
};
const cell: CSSProperties = {
  ...caption,
  display: 'grid',
  justifyItems: 'center',
  gap: 'var(--ds-spacing-sm)',
  padding: 'var(--ds-spacing-md)',
};
const countryName: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 'var(--ds-spacing-sm)',
  margin: 0,
  fontFamily: 'var(--ds-type-body5-font-family)',
  fontSize: 'var(--ds-type-body5-font-size)',
  fontWeight: 'var(--ds-type-body5-font-weight)',
  lineHeight: 'var(--ds-type-body5-line-height)',
  color: 'var(--ds-color-text-primary)',
};

const meta = {
  title: 'Components/Flag',
  component: FlagUs,
  parameters: {
    docs: {
      description: {
        component:
          'Country, region and organization flag. There are 270 flags, one component per flag, named after the Figma `Flag/<code>` components with lowercase ISO codes: `FlagUs`, `FlagGbEng`, `FlagEu` and so on. ' +
          'Choose the size with `size`: Small 16x12, Medium 24x18, Large 32x24. Default: Large. ' +
          'Flags keep their original multicolor artwork and 4:3 shape; never recolor them with icon-context. ' +
          'Always pair a flag with a visible or accessible country name; a flag alone is not a label. ' +
          'Every flag has a faint 1px inside border (`color/flag/border`) so white or dark edges stay visible; the Flag wrapper draws it, not the artwork. ' +
          'To pick a flag from data, use `flagByCode` from `@jpm1475/ds-components/FlagLookup`, a separate entry point that loads every flag.',
      },
    },
  },
  args: { size: 'lg' },
  argTypes: {
    size: { control: 'inline-radio', options: sizes },
    label: { control: 'text' },
  },
} satisfies Meta<typeof FlagUs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

// Sizes (Figma `Size`)
export const Small: Story = { args: { size: 'sm' } };
export const Medium: Story = { args: { size: 'md' } };
export const Large: Story = { args: { size: 'lg' } };

export const AllSizes: Story = {
  name: 'All sizes',
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={row}>
      {sizes.map((size) => (
        <div key={size} style={cell}>
          <FlagUs size={size} />
          <code>{size}</code>
        </div>
      ))}
    </div>
  ),
};

/**
 * A flag alone is not a label. Standing alone it needs a `label`, which makes it an image with that
 * name. Next to a visible country name it stays decorative, so the name is not announced twice.
 */
export const WithLabel: Story = {
  name: 'With label',
  parameters: { controls: { include: ['size'] } },
  render: (args) => (
    <div style={row}>
      <div style={cell}>
        <FlagUs {...args} label="United States" />
        <span>
          Alone: <code>label</code> names it
        </span>
      </div>
      <div style={cell}>
        <p style={countryName}>
          <FlagUs {...args} />
          United States
        </p>
        <span>Decorative next to the name</span>
      </div>
    </div>
  ),
};

/**
 * The border follows the theme (`color/flag/border`), so light-edged flags (Japan, Indonesia) and
 * dark-edged flags (Germany, Estonia) both keep a visible edge on a dark surface.
 */
export const DarkTheme: Story = {
  name: 'Dark theme',
  parameters: { controls: { include: ['size'] } },
  render: (args) => (
    <div
      data-theme="dark"
      style={{
        ...row,
        background: 'var(--ds-color-surface-default)',
        padding: 'var(--ds-spacing-lg)',
      }}
    >
      {(
        [
          ['jp', FlagJp],
          ['id', FlagId],
          ['de', FlagDe],
          ['ee', FlagEe],
        ] as const
      ).map(([code, Component]) => (
        <div key={code} style={cell}>
          <Component {...args} />
          <code>{code}</code>
        </div>
      ))}
    </div>
  ),
};

function CatalogGrid({ size }: { size?: FlagSize }) {
  const [query, setQuery] = useState('');
  const term = query.trim().toLowerCase();
  const matches = codes.filter((code) => code.includes(term));
  return (
    <div style={{ display: 'grid', gap: 'var(--ds-spacing-lg)' }}>
      <div style={{ ...row, gap: 'var(--ds-spacing-md)' }}>
        <label style={{ ...countryName, gap: 'var(--ds-spacing-sm)' }}>
          Filter by code
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="gb"
            style={{
              font: 'inherit',
              color: 'var(--ds-color-text-primary)',
              background: 'var(--ds-color-surface-default)',
              border: 'var(--ds-border-width-thin) solid var(--ds-color-border-default)',
              borderRadius: 'var(--ds-radius-none)',
              padding: 'var(--ds-spacing-sm) var(--ds-spacing-md)',
            }}
          />
        </label>
        <span style={caption} role="status">
          {matches.length} of {codes.length} flags
        </span>
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(96px, 1fr))',
          gap: 'var(--ds-spacing-sm)',
        }}
      >
        {matches.map((code) => {
          const Component = flagByCode[code];
          return (
            <div key={code} style={cell}>
              <Component size={size} />
              <code>{code}</code>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Every flag in the set. The code under each one is its Figma name; `gb-eng` is `FlagGbEng`. */
export const Catalog: Story = {
  parameters: { controls: { include: ['size'] } },
  render: (args) => <CatalogGrid size={args.size} />,
};
