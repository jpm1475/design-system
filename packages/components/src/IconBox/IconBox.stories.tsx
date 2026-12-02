import type { CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconBox } from './IconBox';
import type { IconBoxShape, IconBoxSize } from './IconBox';
import { IconHeart, IconSettings, IconUser } from '../Icon';

const sizes: IconBoxSize[] = ['xs', 'sm', 'md', 'lg', 'xl'];
const shapes: IconBoxShape[] = ['sharp', 'rounded', 'circle'];

// Story-only layout.
const row: CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: 'var(--ds-spacing-lg)',
};

const meta = {
  title: 'Components/Icon Box',
  component: IconBox,
  parameters: {
    docs: {
      description: {
        component:
          'An icon centered in a tinted square or circle, for feature lists, empty states and settings rows. ' +
          'Pass the icon through `icon`; the box sets its size. ' +
          'Decorative by default; give it a `label` only when it carries meaning on its own.',
      },
    },
  },
  args: { icon: <IconHeart />, size: 'md', shape: 'rounded' },
  argTypes: {
    icon: { control: false },
    size: { control: 'inline-radio', options: sizes },
    shape: { control: 'inline-radio', options: shapes },
    label: { control: 'text' },
  },
} satisfies Meta<typeof IconBox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

// Sizes (Figma `Size`)
export const SizeXS: Story = { name: 'Size XS', args: { size: 'xs' } };
export const SizeSM: Story = { name: 'Size SM', args: { size: 'sm' } };
export const SizeMD: Story = { name: 'Size MD', args: { size: 'md' } };
export const SizeLG: Story = { name: 'Size LG', args: { size: 'lg' } };
export const SizeXL: Story = { name: 'Size XL', args: { size: 'xl' } };

// Shapes (Figma `Roundness`)
export const Sharp: Story = { args: { shape: 'sharp' } };
export const Rounded: Story = { args: { shape: 'rounded' } };
export const Circle: Story = { args: { shape: 'circle' } };

/** With a `label` the box is announced as an image with that name. */
export const WithLabel: Story = { args: { icon: <IconUser />, label: 'Account' } };

/** The icon's own `context` prop changes its color inside the box. */
export const WithIconContext: Story = {
  name: 'With icon context',
  args: { icon: <IconSettings context="brand" /> },
};

export const AllVariants: Story = {
  name: 'All variants',
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--ds-spacing-lg)' }}>
      {shapes.map((shape) => (
        <div key={shape} style={row}>
          {sizes.map((size) => (
            <IconBox key={size} icon={<IconHeart />} size={size} shape={shape} />
          ))}
        </div>
      ))}
    </div>
  ),
};
