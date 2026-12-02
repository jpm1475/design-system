import type { CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Indicator } from './Indicator';
import type { IndicatorStatus } from './Indicator';
import { Text } from '../Text';

const statuses: IndicatorStatus[] = ['active', 'away', 'busy', 'offline'];
const names: Record<IndicatorStatus, string> = {
  active: 'Active',
  away: 'Away',
  busy: 'Busy',
  offline: 'Offline',
};

// Story-only layout. The muted surface makes the ring around each dot visible.
const surface: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 'var(--ds-spacing-lg)',
  padding: 'var(--ds-spacing-lg)',
  background: 'var(--ds-color-surface-muted)',
};
const pair: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 'var(--ds-spacing-sm)',
};

// Annotated (not `satisfies`) because the decorator's inferred type cannot be named in the build.
const meta: Meta<typeof Indicator> = {
  title: 'Components/Indicator',
  component: Indicator,
  parameters: {
    docs: {
      description: {
        component:
          'Status dot for presence: Active, Away, Busy or Offline. Used on Avatar. ' +
          'Always pair with a text label or accessible name; color alone does not convey status.',
      },
    },
  },
  args: { status: 'active', label: 'Active' },
  argTypes: {
    status: { control: 'inline-radio', options: statuses },
    label: { control: 'text' },
  },
  decorators: [
    (Story) => (
      <div style={surface}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof meta>;

// Status (Figma `Status`)
export const Active: Story = { args: { status: 'active', label: 'Active' } };
export const Away: Story = { args: { status: 'away', label: 'Away' } };
export const Busy: Story = { args: { status: 'busy', label: 'Busy' } };
export const Offline: Story = { args: { status: 'offline', label: 'Offline' } };

/** Next to visible text the dot needs no `label`; it is hidden from assistive tech. */
export const WithVisibleText: Story = {
  name: 'With visible text',
  args: { status: 'away', label: undefined },
  render: (args) => (
    <span style={pair}>
      <Indicator {...args} />
      <Text as="span" variant="body6">
        Away
      </Text>
    </span>
  ),
};

export const AllVariants: Story = {
  name: 'All variants',
  parameters: { controls: { disable: true } },
  render: () => (
    <>
      {statuses.map((status) => (
        <span key={status} style={pair}>
          <Indicator status={status} />
          <Text as="span" variant="body6">
            {names[status]}
          </Text>
        </span>
      ))}
    </>
  ),
};
