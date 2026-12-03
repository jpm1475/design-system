import type { CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { SocialIcon } from './SocialIcon';
import type { SocialIconNetwork, SocialIconTone, SocialIconVariant } from './SocialIcon';

const networks: SocialIconNetwork[] = [
  'facebook',
  'instagram',
  'twitter',
  'linkedin',
  'email',
  'pinterest',
  'tiktok',
];
const variants: SocialIconVariant[] = ['boxed', 'plain'];
const tones: SocialIconTone[] = ['light', 'dark'];

const labels: Record<SocialIconNetwork, string> = {
  facebook: 'Follow on Facebook',
  instagram: 'Follow on Instagram',
  twitter: 'Follow on Twitter',
  linkedin: 'Follow on LinkedIn',
  email: 'Send an email',
  pinterest: 'Follow on Pinterest',
  tiktok: 'Follow on TikTok',
};

// Story-only layout. Dark tone is shown on the inverse surface it is made for.
const row: CSSProperties = {
  display: 'inline-flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: 'var(--ds-spacing-lg)',
  padding: 'var(--ds-spacing-lg)',
};
const surfaces: Record<SocialIconTone, CSSProperties> = {
  light: { ...row, background: 'var(--ds-color-surface-default)' },
  dark: { ...row, background: 'var(--ds-color-surface-inverse)' },
};
const stack: CSSProperties = {
  display: 'grid',
  gap: 'var(--ds-spacing-sm)',
  justifyItems: 'start',
};

// Annotated (not `satisfies`) because the decorator's inferred type cannot be named in the build.
const meta: Meta<typeof SocialIcon> = {
  title: 'Components/Social Icon',
  component: SocialIcon,
  parameters: {
    docs: {
      description: {
        component:
          'A link to one social network, shown as its icon. ' +
          'Icon: swap between Facebook, Instagram, Twitter, LinkedIn, Email, Pinterest and TikTok. ' +
          'Style: Boxed (20px icon in a 36px square, size/icon-box/md) or Plain (24px icon with spacing/sm padding in a round 40px hit area). ' +
          'Tone: Light for light surfaces, Dark for dark surfaces. ' +
          'State: Hover and Pressed add a tint (color/state/*), Focus adds the color/border/focus ring. ' +
          'Every link needs an accessible name, for example: Follow on Instagram.',
      },
    },
  },
  args: {
    network: 'instagram',
    variant: 'boxed',
    tone: 'light',
    label: 'Follow on Instagram',
    href: '#',
  },
  argTypes: {
    network: { control: 'select', options: networks },
    variant: { control: 'inline-radio', options: variants },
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

// Style (Figma `Style`) by tone (Figma `Tone`)
export const BoxedLight: Story = {
  name: 'Boxed, light',
  args: { variant: 'boxed', tone: 'light' },
};
export const BoxedDark: Story = {
  name: 'Boxed, dark',
  args: { variant: 'boxed', tone: 'dark' },
};
export const PlainLight: Story = {
  name: 'Plain, light',
  args: { variant: 'plain', tone: 'light' },
};
export const PlainDark: Story = {
  name: 'Plain, dark',
  args: { variant: 'plain', tone: 'dark' },
};

/** All seven networks (Figma `Icon`), in the style and tone set in the controls. */
export const Networks: Story = {
  argTypes: { network: { control: false }, label: { control: false } },
  render: (args) => (
    <>
      {networks.map((network) => (
        <SocialIcon key={network} {...args} network={network} label={labels[network]} />
      ))}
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
 * Figma `State`: Default, Hover, Pressed and Focus, in that order, for each style and tone.
 * Shown with storybook-addon-pseudo-states.
 */
export const States: Story = {
  parameters: {
    controls: { disable: true },
    surface: false,
    // The addon applies each pseudo state to the links marked for it below.
    pseudo: {
      hover: '[data-pseudo~="hover"]',
      active: '[data-pseudo~="active"]',
      focusVisible: '[data-pseudo~="focus-visible"]',
    },
  },
  render: (args) => (
    <div style={stack}>
      {variants.map((variant) =>
        tones.map((tone) => (
          <div key={`${variant}-${tone}`} style={surfaces[tone]}>
            {pseudoStates.map((state) => (
              <SocialIcon
                key={state.name}
                network={args.network}
                href={args.href}
                variant={variant}
                tone={tone}
                label={`${labels[args.network]} (${state.name})`}
                data-pseudo={state.pseudo}
              />
            ))}
          </div>
        )),
      )}
    </div>
  ),
};

const allVariants = (
  <div style={stack}>
    {variants.map((variant) =>
      tones.map((tone) => (
        <div key={`${variant}-${tone}`} style={surfaces[tone]}>
          {networks.map((network) => (
            <SocialIcon
              key={network}
              network={network}
              variant={variant}
              tone={tone}
              label={labels[network]}
              href="#"
            />
          ))}
        </div>
      )),
    )}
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
