import type { ComponentType, CSSProperties, ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconBag, IconHeart, IconNotification } from '../Icon';
import { IconBadge } from './IconBadge';
import type { IconBadgeBadge, IconBadgeTone } from './IconBadge';

const badges: IconBadgeBadge[] = ['count', 'dot'];
const tones: IconBadgeTone[] = ['light', 'dark'];

// Story-only layout. Dark tone is shown on the inverse surface it is made for.
const row: CSSProperties = {
  display: 'inline-flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: 'var(--ds-spacing-lg)',
  padding: 'var(--ds-spacing-lg)',
};
const surfaces: Record<IconBadgeTone, CSSProperties> = {
  light: { ...row, background: 'var(--ds-color-surface-default)' },
  dark: { ...row, background: 'var(--ds-color-surface-inverse)' },
};
const stack: CSSProperties = {
  display: 'grid',
  gap: 'var(--ds-spacing-sm)',
  justifyItems: 'start',
};

/*
 * The props are a union (count or dot, button or link), which Storybook's arg types cannot follow,
 * so the stories see one flat shape of the props the controls drive. The component is the real one.
 */
interface IconBadgeStoryArgs {
  icon: ReactNode;
  badge?: IconBadgeBadge;
  count?: number;
  tone?: IconBadgeTone;
  label: string;
}
const IconBadgeForStories = IconBadge as ComponentType<IconBadgeStoryArgs>;

// Annotated (not `satisfies`) because the decorator's inferred type cannot be named in the build.
const meta: Meta<typeof IconBadgeForStories> = {
  title: 'Components/Icon Badge',
  component: IconBadgeForStories,
  parameters: {
    docs: {
      description: {
        component:
          'An icon-only control with a badge, such as a cart or notifications. ' +
          'Icon: swap the icon (bag, notification or any icon). ' +
          'Badge: Count shows a number in a pill (Badge/count text style, size/badge-count/md, widens for 2 or more digits; set it with `count`); ' +
          'Dot shows that something is new (color/badge/dot, size/badge-dot/md). ' +
          'Below the tablet breakpoint (834px) the badge uses the sm badge tokens. ' +
          'Tone: Light for light surfaces, Dark for dark. ' +
          'State: Hover and Pressed add a round tint (color/state/*), Focus adds the color/border/focus ring. ' +
          'The control needs an accessible name that includes the badge, for example: Cart, 3 items or Notifications, new activity. ' +
          'It is a link when `href` is given, otherwise a button.',
      },
    },
  },
  args: {
    icon: <IconBag />,
    badge: 'count',
    count: 3,
    tone: 'light',
    label: 'Cart',
  },
  argTypes: {
    icon: { control: false },
    badge: { control: 'inline-radio', options: badges },
    count: { control: 'number', if: { arg: 'badge', neq: 'dot' } },
    tone: { control: 'inline-radio', options: tones },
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

// Badge (Figma `Badge`) by tone (Figma `Tone`)
export const CountLight: Story = {
  name: 'Count, light',
  args: { badge: 'count', count: 3, tone: 'light', label: 'Cart' },
};
export const CountDark: Story = {
  name: 'Count, dark',
  args: { badge: 'count', count: 3, tone: 'dark', label: 'Cart' },
};
export const DotLight: Story = {
  name: 'Dot, light',
  args: {
    icon: <IconNotification />,
    badge: 'dot',
    count: undefined,
    tone: 'light',
    label: 'Notifications, new activity',
  },
};
export const DotDark: Story = {
  name: 'Dot, dark',
  args: {
    icon: <IconNotification />,
    badge: 'dot',
    count: undefined,
    tone: 'dark',
    label: 'Notifications, new activity',
  },
};

const cartLabel = (count: number) => `Cart, ${count} items`;

/** The pill grows outward for two or more digits, so it never covers more of the icon. */
export const LargeCounts: Story = {
  name: 'Large counts',
  argTypes: { badge: { control: false }, count: { control: false }, label: { control: false } },
  render: (args) => (
    <>
      {[2, 12, 128].map((count) => (
        <IconBadge key={count} icon={args.icon} tone={args.tone} count={count} label={cartLabel} />
      ))}
    </>
  ),
};

/**
 * With an `href` the control is a link. Here the label is a function of the count,
 * so the link is announced as "Cart, 3 items".
 */
export const AsALink: Story = {
  name: 'As a link',
  argTypes: { badge: { control: false }, label: { control: false } },
  render: (args) => (
    <IconBadge
      icon={args.icon}
      tone={args.tone}
      count={args.count ?? 3}
      label={cartLabel}
      href="#cart"
    />
  ),
};

/** Any icon fits (Figma `Icon`): the control sets its size and color. */
export const OtherIcons: Story = {
  name: 'Other icons',
  argTypes: { badge: { control: false }, count: { control: false }, label: { control: false } },
  render: (args) => (
    <>
      <IconBadge icon={<IconBag />} tone={args.tone} count={3} label={cartLabel} />
      <IconBadge
        icon={<IconNotification />}
        tone={args.tone}
        badge="dot"
        label="Notifications, new activity"
      />
      <IconBadge
        icon={<IconHeart />}
        tone={args.tone}
        count={12}
        label={(count) => `Wishlist, ${count} items`}
      />
    </>
  ),
};

const pseudoStates = [
  { name: 'Default', pseudo: undefined },
  { name: 'Hover', pseudo: 'hover' },
  { name: 'Pressed', pseudo: 'hover active' },
  { name: 'Focus', pseudo: 'focus-visible' },
];

/**
 * Figma `State`: Default, Hover, Pressed and Focus, in that order, for each badge and tone.
 * Shown with storybook-addon-pseudo-states.
 */
export const States: Story = {
  parameters: {
    controls: { disable: true },
    surface: false,
    // The addon applies each pseudo state to the controls marked for it below.
    pseudo: {
      hover: '[data-pseudo~="hover"]',
      active: '[data-pseudo~="active"]',
      focusVisible: '[data-pseudo~="focus-visible"]',
    },
  },
  render: () => (
    <div style={stack}>
      {badges.map((badge) =>
        tones.map((tone) => (
          <div key={`${badge}-${tone}`} style={surfaces[tone]}>
            {pseudoStates.map((state) =>
              badge === 'dot' ? (
                <IconBadge
                  key={state.name}
                  icon={<IconNotification />}
                  badge="dot"
                  tone={tone}
                  label={`Notifications, new activity (${state.name})`}
                  data-pseudo={state.pseudo}
                />
              ) : (
                <IconBadge
                  key={state.name}
                  icon={<IconBag />}
                  count={3}
                  tone={tone}
                  label={(count) => `Cart, ${count} items (${state.name})`}
                  data-pseudo={state.pseudo}
                />
              ),
            )}
          </div>
        )),
      )}
    </div>
  ),
};

const allVariants = (
  <div style={stack}>
    {tones.map((tone) => (
      <div key={tone} style={surfaces[tone]}>
        <IconBadge icon={<IconBag />} tone={tone} count={3} label={cartLabel} />
        <IconBadge icon={<IconBag />} tone={tone} count={12} label={cartLabel} />
        <IconBadge
          icon={<IconNotification />}
          tone={tone}
          badge="dot"
          label="Notifications, new activity"
        />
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
