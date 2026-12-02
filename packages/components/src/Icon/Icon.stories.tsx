import type { CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Icon } from './Icon';
import type { IconContext, IconSize } from './Icon';
import * as icons from './icons';

const sizes: IconSize[] = ['xs', 'sm', 'md', 'lg', 'xl'];
const contexts: IconContext[] = ['primary', 'inverse', 'secondary', 'brand', 'disabled', 'error'];
const iconNames = Object.keys(icons) as (keyof typeof icons)[];

// Story-only layout. Inverse icons need a dark surface to be visible.
const row: CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: 'var(--ds-spacing-2xl)',
};
const cell: CSSProperties = {
  display: 'grid',
  justifyItems: 'center',
  gap: 'var(--ds-spacing-sm)',
  padding: 'var(--ds-spacing-md)',
  fontFamily: 'var(--ds-type-body7-font-family)',
  fontSize: 'var(--ds-type-body7-font-size)',
  fontWeight: 'var(--ds-type-body7-font-weight)',
  lineHeight: 'var(--ds-type-body7-line-height)',
  color: 'var(--ds-color-text-secondary)',
};
const inverseSurface: CSSProperties = { background: 'var(--ds-color-surface-inverse)' };

const meta = {
  title: 'Components/Icon',
  component: icons.IconArrowRight,
  parameters: {
    docs: {
      description: {
        component:
          'Icons from the Figma icon set (Tabler Icons, MIT license), one component per icon: `IconArrowRight`, `IconClose` and so on. ' +
          'Each is drawn in `currentColor` on a 24 by 24 grid. An icon is decorative and hidden from assistive tech unless you give it a `label`.',
      },
    },
  },
  args: { size: 'lg' },
  argTypes: {
    size: { control: 'inline-radio', options: sizes },
    context: { control: 'inline-radio', options: [undefined, ...contexts] },
    label: { control: 'text' },
  },
} satisfies Meta<typeof icons.IconArrowRight>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

// Sizes (`size/icon/*`)
export const SizeXS: Story = { name: 'Size XS', args: { size: 'xs' } };
export const SizeSM: Story = { name: 'Size SM', args: { size: 'sm' } };
export const SizeMD: Story = { name: 'Size MD', args: { size: 'md' } };
export const SizeLG: Story = { name: 'Size LG', args: { size: 'lg' } };
export const SizeXL: Story = { name: 'Size XL', args: { size: 'xl' } };

// Contexts (Figma `icon-context` modes)
export const Primary: Story = { args: { context: 'primary' } };
export const Secondary: Story = { args: { context: 'secondary' } };
export const Brand: Story = { args: { context: 'brand' } };
export const Disabled: Story = { args: { context: 'disabled' } };
export const Error: Story = { args: { context: 'error' } };
export const Inverse: Story = {
  args: { context: 'inverse' },
  decorators: [
    (Story) => (
      <div style={{ ...inverseSurface, display: 'inline-flex', padding: 'var(--ds-spacing-lg)' }}>
        <Story />
      </div>
    ),
  ],
};

/** With a `label` the icon is announced as an image with that name. */
export const WithLabel: Story = { args: { label: 'Continue' } };

/** Without a `context` the icon takes the color of the text around it. */
export const InheritsTextColor: Story = {
  render: (args) => (
    <p style={{ color: 'var(--ds-color-text-secondary)', margin: 0 }}>
      <icons.IconArrowRight {...args} /> Text and icon share one color
    </p>
  ),
  args: { size: 'md' },
};

/** Custom artwork on the 24 by 24 grid, wrapped in the base `Icon`. */
export const CustomArtwork: Story = {
  render: (args) => (
    <Icon {...args}>
      <path d="M4 12h16M12 4v16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </Icon>
  ),
};

export const AllVariants: Story = {
  name: 'All variants',
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--ds-spacing-lg)' }}>
      {contexts.map((context) => (
        <div
          key={context}
          style={{
            ...row,
            ...(context === 'inverse' ? inverseSurface : {}),
            padding: 'var(--ds-spacing-md)',
          }}
        >
          {sizes.map((size) => (
            <icons.IconHeart key={size} size={size} context={context} />
          ))}
        </div>
      ))}
    </div>
  ),
};

/** Every icon in the set. The name under each one is its import. */
export const Gallery: Story = {
  parameters: { controls: { include: ['size', 'context'] } },
  render: (args) => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
        gap: 'var(--ds-spacing-sm)',
      }}
    >
      {iconNames.map((name) => {
        const Component = icons[name];
        return (
          <div key={name} style={cell}>
            <span style={{ color: 'var(--ds-color-text-primary)', display: 'inline-flex' }}>
              <Component {...args} />
            </span>
            <code>{name}</code>
          </div>
        );
      })}
    </div>
  ),
};
