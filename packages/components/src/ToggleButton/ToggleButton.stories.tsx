import { useState } from 'react';
import type { CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Text } from '../Text';
import { ToggleButton } from './ToggleButton';
import type { ToggleButtonOption, ToggleButtonSize } from './ToggleButton';

const sizes: ToggleButtonSize[] = ['xl', 'lg', 'md', 'sm', 'xs'];

const timeRange: ToggleButtonOption[] = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
];

// Story-only layout.
const row: CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: 'var(--ds-spacing-lg)',
};
const stack: CSSProperties = {
  display: 'grid',
  gap: 'var(--ds-spacing-lg)',
  justifyItems: 'start',
};
const statesGrid: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'auto auto',
  justifyContent: 'start',
  alignItems: 'center',
  columnGap: 'var(--ds-spacing-lg)',
  rowGap: 'var(--ds-spacing-lg)',
};

const meta = {
  title: 'Components/ToggleButton',
  component: ToggleButton,
  parameters: {
    docs: {
      description: {
        component:
          'Segmented control for switching between 2 or more related views or options, one selected at a time. ' +
          'Choose Size XS to XL; the track and option heights follow the size/toggle-button tokens. ' +
          'Built from Elements/Toggle Buttons options. ' +
          'Use when every option is visible at once; for many options use a select or tabs. ' +
          'In code, it renders a radiogroup of native radio inputs named by the `label` prop: the group is one Tab stop, arrow keys move the selection, and the value submits with a form.',
      },
    },
  },
  args: {
    label: 'Time range',
    options: timeRange,
    size: 'md',
    disabled: false,
  },
  argTypes: {
    size: { control: 'inline-radio', options: sizes },
    label: { control: 'text' },
    options: { control: 'object' },
    value: { control: false },
    onValueChange: { control: false },
  },
} satisfies Meta<typeof ToggleButton>;

export default meta;
type Story = StoryObj<typeof meta>;

// Sizes (Figma `Size`)
export const SizeXL: Story = { name: 'Size XL', args: { size: 'xl' } };
export const SizeLG: Story = { name: 'Size LG', args: { size: 'lg' } };
export const SizeMD: Story = { name: 'Size MD', args: { size: 'md' } };
export const SizeSM: Story = { name: 'Size SM', args: { size: 'sm' } };
export const SizeXS: Story = { name: 'Size XS', args: { size: 'xs' } };

/** One option disabled (Figma `Interaction=Disabled`). Arrow keys skip it. */
export const DisabledOption: Story = {
  name: 'Disabled option',
  args: {
    options: [
      { value: 'day', label: 'Day' },
      { value: 'week', label: 'Week', disabled: true },
      { value: 'month', label: 'Month' },
    ],
  },
};

/** The whole group disabled. The selected option keeps its surface. */
export const DisabledGroup: Story = { name: 'Disabled group', args: { disabled: true } };

/** Controlled with `value` and `onValueChange`. */
export const Controlled: Story = {
  parameters: { controls: { include: ['size', 'disabled'] } },
  render: function Render(args) {
    const [value, setValue] = useState('week');
    return (
      <div style={stack}>
        <ToggleButton {...args} value={value} onValueChange={setValue} />
        <Text as="span" variant="body5" tone="secondary">
          Selected value: {value}
        </Text>
      </div>
    );
  },
};

const states = [
  { name: 'Default', pseudo: undefined, disabled: false, note: 'resting' },
  { name: 'Hover', pseudo: 'hover', disabled: false, note: 'every option hovered' },
  { name: 'Pressed', pseudo: 'hover active', disabled: false, note: 'every option pressed' },
  { name: 'Focus', pseudo: 'focus-visible', disabled: false, note: 'every option focused' },
  { name: 'Disabled', pseudo: undefined, disabled: true, note: 'group disabled' },
];

/**
 * Figma `Interaction`: Default, Hover, Pressed, Focus and Disabled, one row each. In every row,
 * Day is selected and Week and Month are unselected, so each row shows the state on both.
 * Hover, Pressed and Focus are shown with storybook-addon-pseudo-states.
 */
export const States: Story = {
  parameters: {
    controls: { include: ['size'] },
    // The addon applies each pseudo state to the options (or radios) in the rows marked for it.
    pseudo: {
      hover: '[data-pseudo~="hover"] label',
      active: '[data-pseudo~="active"] label',
      focusVisible: '[data-pseudo~="focus-visible"] input',
    },
  },
  render: (args) => (
    <div style={statesGrid}>
      {states.map((state) => (
        // display: contents keeps each row's caption and group in the grid's two columns.
        <div key={state.name} style={{ display: 'contents' }} data-pseudo={state.pseudo}>
          <Text as="span" variant="body5" tone="secondary">
            {state.name} ({state.note})
          </Text>
          <ToggleButton
            label={`${args.label} (${state.name})`}
            options={args.options}
            size={args.size}
            disabled={state.disabled}
            defaultValue="day"
          />
        </div>
      ))}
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
          <ToggleButton {...args} label={`${args.label} (${size})`} size={size} />
          <ToggleButton
            {...args}
            label={`${args.label} (${size}, disabled)`}
            size={size}
            disabled
          />
        </div>
      ))}
    </div>
  ),
};
