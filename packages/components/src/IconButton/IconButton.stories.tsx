import type { CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconArrowRight, IconClose, IconDotsHorizontal } from '../Icon';
import { IconButton } from './IconButton';
import type { IconButtonSize, IconButtonVariant } from './IconButton';

const variants: IconButtonVariant[] = ['primary', 'secondary', 'ghost'];
const sizes: IconButtonSize[] = ['xl', 'lg', 'md', 'sm', 'xs'];

// Story-only layout.
const row: CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: 'var(--ds-spacing-lg)',
};
const stack: CSSProperties = { display: 'grid', gap: 'var(--ds-spacing-lg)' };

const meta = {
  title: 'Components/IconButton',
  component: IconButton,
  parameters: {
    docs: {
      description: {
        component:
          'Icon-only button for compact actions. ' +
          'Type: Primary (filled), Secondary (outlined) or Ghost (no background until hover, for toolbars, close and overflow actions). ' +
          'Size: XS to XL. State: Default, Hover, Pressed, Focus and Disabled. ' +
          'Colors come from the color/button tokens for each type. ' +
          'Always provide an accessible name in implementation.',
      },
    },
  },
  args: {
    // The arrow used by the Figma component's `Icon` slot.
    icon: <IconArrowRight />,
    label: 'Next',
    variant: 'primary',
    size: 'md',
    disabled: false,
  },
  argTypes: {
    variant: { control: 'inline-radio', options: variants },
    size: { control: 'inline-radio', options: sizes },
    icon: { control: false },
    label: { control: 'text' },
  },
} satisfies Meta<typeof IconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

// Variants (Figma `Type`)
export const Primary: Story = { args: { variant: 'primary' } };
export const Secondary: Story = { args: { variant: 'secondary' } };
export const Ghost: Story = { args: { variant: 'ghost', icon: <IconClose />, label: 'Close' } };

// Sizes (Figma `Size`)
export const SizeXL: Story = { name: 'Size XL', args: { size: 'xl' } };
export const SizeLG: Story = { name: 'Size LG', args: { size: 'lg' } };
export const SizeMD: Story = { name: 'Size MD', args: { size: 'md' } };
export const SizeSM: Story = { name: 'Size SM', args: { size: 'sm' } };
export const SizeXS: Story = { name: 'Size XS', args: { size: 'xs' } };

export const Disabled: Story = { name: 'Disabled', args: { disabled: true } };

const states = [
  { name: 'Default', pseudo: undefined, disabled: false },
  { name: 'Hover', pseudo: 'hover', disabled: false },
  { name: 'Pressed', pseudo: 'hover active', disabled: false },
  { name: 'Focus', pseudo: 'focus-visible', disabled: false },
  { name: 'Disabled', pseudo: undefined, disabled: true },
];

/**
 * Figma `State`: Default, Hover, Pressed, Focus and Disabled, in that order, for each type.
 * Hover, Pressed and Focus are shown with storybook-addon-pseudo-states.
 */
export const States: Story = {
  parameters: {
    controls: { include: ['size'] },
    // The addon applies each pseudo state to the buttons marked for it below.
    pseudo: {
      hover: '[data-pseudo~="hover"]',
      active: '[data-pseudo~="active"]',
      focusVisible: '[data-pseudo~="focus-visible"]',
    },
  },
  render: (args) => (
    <div style={stack}>
      {variants.map((variant) => (
        <div key={variant} style={row}>
          {states.map((state) => (
            <IconButton
              key={state.name}
              icon={args.icon}
              size={args.size}
              variant={variant}
              disabled={state.disabled}
              label={`${args.label} (${variant}, ${state.name})`}
              data-pseudo={state.pseudo}
            />
          ))}
        </div>
      ))}
    </div>
  ),
};

/** Any icon fits (Figma `Icon`): the button sets its size and color. */
export const OtherIcons: Story = {
  name: 'Other icons',
  parameters: { controls: { include: ['variant', 'size', 'disabled'] } },
  render: (args) => (
    <div style={row}>
      <IconButton {...args} icon={<IconArrowRight />} label="Next" />
      <IconButton {...args} icon={<IconClose />} label="Close" />
      <IconButton {...args} icon={<IconDotsHorizontal />} label="More actions" />
    </div>
  ),
};

export const AllVariants: Story = {
  name: 'All variants',
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div style={stack}>
      {sizes.map((size) => (
        <div key={size} style={row}>
          {variants.map((variant) => (
            <div key={variant} style={row}>
              <IconButton {...args} variant={variant} size={size} />
              <IconButton {...args} variant={variant} size={size} disabled />
            </div>
          ))}
        </div>
      ))}
    </div>
  ),
};
