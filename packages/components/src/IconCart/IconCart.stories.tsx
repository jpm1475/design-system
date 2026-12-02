import type { CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconCart } from './IconCart';

// Story-only layout. Dark tone is shown on the inverse surface it is made for.
const row: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 'var(--ds-spacing-lg)',
  padding: 'var(--ds-spacing-lg)',
};
const surfaces: Record<'light' | 'dark', CSSProperties> = {
  light: { ...row, background: 'var(--ds-color-surface-default)' },
  dark: { ...row, background: 'var(--ds-color-surface-inverse)' },
};

// Annotated (not `satisfies`) because the decorator's inferred type cannot be named in the build.
const meta: Meta<typeof IconCart> = {
  title: 'Components/Icon Cart',
  component: IconCart,
  parameters: {
    docs: {
      description: {
        component:
          'Cart icon with a badge: Number shows an item count, Dot shows that something is new. ' +
          'Light for light surfaces, Dark for dark. ' +
          'The count needs an accessible label that includes the number, for example: 3 items in cart. ' +
          'The icon and badge are smaller below the tablet breakpoint (834px).',
      },
    },
  },
  args: { count: 2, tone: 'light', label: '2 items in cart' },
  argTypes: {
    count: { control: 'number' },
    tone: { control: 'inline-radio', options: ['light', 'dark'] },
    label: { control: 'text' },
  },
  decorators: [
    (Story, context) => (
      <div style={surfaces[context.args.tone ?? 'light']}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof meta>;

// Style (Figma `Style`) by tone (Figma `Color`)
export const NumberLight: Story = {
  name: 'Number, light',
  args: { count: 2, tone: 'light', label: '2 items in cart' },
};
export const NumberDark: Story = {
  name: 'Number, dark',
  args: { count: 2, tone: 'dark', label: '2 items in cart' },
};
export const DotLight: Story = {
  name: 'Dot, light',
  args: { count: undefined, tone: 'light', label: 'Cart, new items' },
};
export const DotDark: Story = {
  name: 'Dot, dark',
  args: { count: undefined, tone: 'dark', label: 'Cart, new items' },
};

/** The pill grows wider for two or more digits. */
export const LargeCounts: Story = {
  name: 'Large counts',
  parameters: { controls: { disable: true } },
  render: () => (
    <>
      <IconCart count={2} label="2 items in cart" />
      <IconCart count={12} label="12 items in cart" />
      <IconCart count={128} label="128 items in cart" />
    </>
  ),
};

/** Icon Cart is not interactive on its own: wrap it in a link or button, which takes its label. */
export const InsideALink: Story = {
  name: 'Inside a link',
  render: (args) => (
    <a href="#cart">
      <IconCart {...args} />
    </a>
  ),
};

export const AllVariants: Story = {
  name: 'All variants',
  parameters: { controls: { disable: true } },
  decorators: [],
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--ds-spacing-sm)', justifyItems: 'start' }}>
      {(['light', 'dark'] as const).map((tone) => (
        <div key={tone} style={surfaces[tone]}>
          <IconCart tone={tone} count={2} label="2 items in cart" />
          <IconCart tone={tone} count={12} label="12 items in cart" />
          <IconCart tone={tone} label="Cart, new items" />
        </div>
      ))}
    </div>
  ),
};
