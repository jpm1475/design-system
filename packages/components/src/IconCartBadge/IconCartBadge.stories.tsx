import type { CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconCartBadge } from './IconCartBadge';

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
const meta: Meta<typeof IconCartBadge> = {
  title: 'Components/Icon Cart',
  component: IconCartBadge,
  parameters: {
    docs: {
      description: {
        component:
          'Cart icon with a badge: Number shows an item count, Dot shows that something is new. ' +
          'Light for the default surface, Dark for an inverse surface; the colors follow the theme. ' +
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
    // Stories that draw their own surfaces opt out with `parameters.surface: false`.
    (Story, context) =>
      context.parameters.surface === false ? (
        <Story />
      ) : (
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
      <IconCartBadge count={2} label="2 items in cart" />
      <IconCartBadge count={12} label="12 items in cart" />
      <IconCartBadge count={128} label="128 items in cart" />
    </>
  ),
};

/** Icon Cart is not interactive on its own: wrap it in a link or button, which takes its label. */
export const InsideALink: Story = {
  name: 'Inside a link',
  render: (args) => (
    <a href="#cart">
      <IconCartBadge {...args} />
    </a>
  ),
};

const allVariants = (
  <div style={{ display: 'grid', gap: 'var(--ds-spacing-sm)', justifyItems: 'start' }}>
    {(['light', 'dark'] as const).map((tone) => (
      <div key={tone} style={surfaces[tone]}>
        <IconCartBadge tone={tone} count={2} label="2 items in cart" />
        <IconCartBadge tone={tone} count={12} label="12 items in cart" />
        <IconCartBadge tone={tone} label="Cart, new items" />
      </div>
    ))}
  </div>
);

export const AllVariants: Story = {
  name: 'All variants',
  parameters: { controls: { disable: true }, surface: false },
  render: () => allVariants,
};

/**
 * The colors follow the theme. In the dark theme the default surface is dark,
 * so `light` still means the default surface and `dark` the inverse one.
 */
export const DarkTheme: Story = {
  name: 'Dark theme',
  parameters: { controls: { disable: true }, surface: false },
  render: () => <div data-theme="dark">{allVariants}</div>,
};
