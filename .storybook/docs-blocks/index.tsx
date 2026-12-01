// Shared blocks for the Foundations pages (packages/tokens/src/docs/*.mdx).
// Everything renders from the built tokens, so the pages follow token changes without edits.
// These style the docs chrome only; component and block rules don't apply here.
import { useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';
import { Markdown } from '@storybook/addon-docs/blocks';
import { breakpoints, typography } from '@jpm1475/ds-tokens';
import { aliasIn, letterSpacingPx, live, liveIn, token } from './data';

export { groupBy, themeModes, varsWhere } from './data';

const mono: CSSProperties = {
  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
  fontSize: 12,
};
const muted: CSSProperties = { ...mono, color: '#666' };
const row: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 16,
  padding: '8px 0',
  borderBottom: '1px solid #eee',
};
const accent = '#0d6efd';

const readTheme = () => document.documentElement.dataset.theme ?? '';
const watchTheme = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ['data-theme'] });
  return () => observer.disconnect();
};
/**
 * Current theme mode (the `data-theme` on <html>, set by the Theme toolbar switch).
 * Blocks that print live values call this so they render again when the theme changes.
 */
function useThemeMode() {
  return useSyncExternalStore(watchTheme, readTheme, () => '');
}

function Label({ name, children }: { name: string; children?: ReactNode }) {
  const t = token(name);
  const alias = aliasIn(useThemeMode(), name) ?? t.alias;
  return (
    <div style={{ minWidth: 0 }}>
      <div style={{ ...mono, fontWeight: 600 }}>{name}</div>
      <div style={muted}>
        {children ?? live(name)}
        {alias && <> · {alias}</>}
      </div>
      {t.description && <div style={{ ...muted, fontFamily: 'inherit' }}>{t.description}</div>}
    </div>
  );
}

// --- Written content from Figma ------------------------------------------------------------

const content = import.meta.glob<string>('../../packages/tokens/src/docs/content/*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
});

/** Guidance pulled from the matching Figma foundation page, if there is any. */
export function FoundationContent({ page }: { page: string }) {
  const entry = Object.entries(content).find(([file]) => file.endsWith(`/${page}.md`));
  const text = entry?.[1].replace(/<!--[\s\S]*?-->/g, '').trim();
  return text ? <Markdown>{text}</Markdown> : null;
}

// --- Token table ---------------------------------------------------------------------------

/** Name, live value, alias and description for any group of tokens. */
export function TokenTable({ names }: { names: string[] }) {
  const mode = useThemeMode();
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ textAlign: 'left' }}>
            <th>CSS variable</th>
            <th>Value</th>
            <th>Alias</th>
            <th>Description</th>
          </tr>
        </thead>
        <tbody>
          {names.map((name) => {
            const t = token(name);
            return (
              <tr key={name} style={{ borderTop: '1px solid #eee', verticalAlign: 'top' }}>
                <td style={{ ...mono, fontWeight: 600 }}>{name}</td>
                <td style={mono}>{live(name)}</td>
                <td style={mono}>{aliasIn(mode, name) ?? t.alias ?? ''}</td>
                <td>{t.description ?? ''}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// --- Colors --------------------------------------------------------------------------------

/** Resolves any CSS color (including color-mix) to sRGB over `base` with a 1px canvas. */
function rgbOf(value: string, base = '#fff'): [number, number, number] | null {
  if (typeof document === 'undefined' || !value) return null;
  const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 1, 1);
  ctx.fillStyle = value;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return [r, g, b];
}

const luminance = ([r, g, b]: [number, number, number]) => {
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};

/** WCAG contrast of `text` on `surface`, with the surface painted over `base` first. */
const contrast = (text: string, surface: string, base = '#fff') => {
  const y = rgbOf(surface, base);
  const x = y && rgbOf(text, `rgb(${y.join(' ')})`);
  if (!x || !y) return '';
  const [hi, lo] = [luminance(x), luminance(y)].sort((m, n) => n - m);
  return `${((hi + 0.05) / (lo + 0.05)).toFixed(2)}:1`;
};

const checker = 'repeating-conic-gradient(#e6e6e6 0% 25%, #fff 0% 50%) 50% / 12px 12px';

const COLOR = '--ds-color-';
const title = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const short = (name?: string) => name?.replace(COLOR, '').replace(/-(\d+)$/, ' $1') ?? '';
const SURFACE = `var(${COLOR}surface-default)`;
/** `color-mix(in srgb, #000000 6%, transparent)` reads better as `#000000 at 6%`. */
const pretty = (value: string) =>
  value.replace(/^color-mix\(in srgb, (\S+) (\d+(?:\.\d+)?)%, transparent\)$/, '$1 at $2%');

const tableGrid: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1.5fr) minmax(0, 1fr) minmax(0, 1fr)',
  columnGap: 12,
  alignItems: 'stretch',
};
const headCell: CSSProperties = {
  fontSize: 11,
  fontWeight: 700,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: '#666',
  padding: '0 12px 6px',
};
const modePanel: CSSProperties = {
  background: SURFACE,
  color: `var(${COLOR}text-primary)`,
  padding: '10px 12px',
  display: 'flex',
  alignItems: 'center',
  gap: 12,
  minWidth: 0,
};
// Rounds the first and last cell of a mode column so each mode reads as one panel.
const panelRadius = (i: number, count: number): CSSProperties => ({
  borderTopLeftRadius: i === 0 ? 8 : 0,
  borderTopRightRadius: i === 0 ? 8 : 0,
  borderBottomLeftRadius: i === count - 1 ? 8 : 0,
  borderBottomRightRadius: i === count - 1 ? 8 : 0,
});

function ModeHead({ first, modes }: { first: string; modes: string[] }) {
  return (
    <>
      <div style={{ ...headCell, paddingLeft: 0 }}>{first}</div>
      {modes.map((mode) => (
        <div key={mode} style={headCell}>
          {title(mode)}
        </div>
      ))}
    </>
  );
}

/**
 * One row per color token: its name and description, then one panel per theme mode showing
 * the color on that mode's page surface, its value and the primitive it aliases.
 */
export function ColorTable({ names, modes }: { names: string[]; modes: string[] }) {
  return (
    <div style={{ ...tableGrid, margin: '12px 0 24px' }}>
      <ModeHead first="Token" modes={modes} />
      {names.map((name, i) => (
        <div key={name} style={{ display: 'contents' }}>
          <div
            style={{
              padding: '10px 0',
              borderTop: i ? '1px solid #eee' : undefined,
              minWidth: 0,
            }}
          >
            <div style={{ ...mono, fontWeight: 600, overflowWrap: 'anywhere' }}>{name}</div>
            {token(name).description && (
              <div style={{ fontSize: 12, color: '#666', marginTop: 2 }}>
                {token(name).description}
              </div>
            )}
          </div>
          {modes.map((mode) => (
            <div key={mode} data-theme={mode} style={{ ...modePanel, ...panelRadius(i, names.length) }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  flex: 'none',
                  borderRadius: 6,
                  background: checker,
                  boxShadow: `0 0 0 1px var(${COLOR}border-default)`,
                }}
              >
                <div
                  style={{ width: '100%', height: '100%', borderRadius: 6, background: `var(${name})` }}
                />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={mono}>{pretty(liveIn(mode, name))}</div>
                <div style={{ ...mono, color: `var(${COLOR}text-secondary)` }}>
                  {short(aliasIn(mode, name))}
                </div>
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

const PARTS = ['surface', 'text', 'border'];

/**
 * Tokens that work as a set (`<set>-surface`, `-text`, `-border`) shown together as one
 * sample per theme mode, with the contrast of its text on its surface. The single tokens
 * are listed underneath, collapsed.
 */
export function ColorSets({
  names,
  prefix,
  modes,
  sample = 'Label',
  pill = false,
}: {
  names: string[];
  /** Part of the name to drop from the row labels, for example `--ds-color-button-primary-`. */
  prefix: string;
  modes: string[];
  sample?: string;
  pill?: boolean;
}) {
  const sets = new Map<string, Record<string, string>>();
  for (const name of names) {
    const part = PARTS.find((p) => name.endsWith(`-${p}`));
    const key = part ? name.slice(0, -part.length - 1) : name;
    sets.set(key, { ...sets.get(key), [part ?? 'surface']: name });
  }
  const rows = [...sets];
  return (
    <div style={{ margin: '12px 0 24px' }}>
      <div style={tableGrid}>
        <ModeHead first="State" modes={modes} />
        {rows.map(([key, parts], i) => (
          <div key={key} style={{ display: 'contents' }}>
            <div
              style={{
                padding: '14px 0',
                borderTop: i ? '1px solid #eee' : undefined,
                fontWeight: 600,
                fontSize: 14,
              }}
            >
              {title(key.replace(prefix, '').replace(/-/g, ' '))}
              <div style={{ ...muted, fontWeight: 400 }}>
                {PARTS.filter((p) => parts[p]).join(' · ')}
              </div>
            </div>
            {modes.map((mode) => (
              <div
                key={mode}
                data-theme={mode}
                style={{ ...modePanel, ...panelRadius(i, rows.length), justifyContent: 'space-between' }}
              >
                <span
                  style={{
                    display: 'inline-block',
                    padding: '8px 18px',
                    borderRadius: pill ? 999 : 6,
                    fontSize: 14,
                    fontWeight: 600,
                    background: parts.surface ? `var(${parts.surface})` : 'transparent',
                    color: parts.text ? `var(${parts.text})` : 'inherit',
                    border: `2px solid ${parts.border ? `var(${parts.border})` : 'transparent'}`,
                  }}
                >
                  {sample}
                </span>
                {parts.text && parts.surface && (
                  <span style={{ ...mono, color: `var(${COLOR}text-secondary)` }}>
                    {contrast(
                      liveIn(mode, parts.text),
                      liveIn(mode, parts.surface),
                      liveIn(mode, `${COLOR}surface-default`),
                    )}
                  </span>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
      <details style={{ marginTop: 8 }}>
        <summary style={{ cursor: 'pointer', fontSize: 13, color: '#444' }}>
          Show the {names.length} tokens
        </summary>
        <ColorTable names={names} modes={modes} />
      </details>
    </div>
  );
}

/** The primitive palette: one row per hue, one tile per stop with its value. */
export function ColorRamps({ names }: { names: string[] }) {
  const hues = new Map<string, string[]>();
  for (const name of names) {
    const hue = name.replace(COLOR, '').replace(/-\d+$/, '');
    hues.set(hue, [...(hues.get(hue) ?? []), name]);
  }
  return (
    <div style={{ display: 'grid', gap: 12, margin: '12px 0 24px' }}>
      {[...hues].map(([hue, stops]) => (
        <div
          key={hue}
          style={{ display: 'grid', gridTemplateColumns: '96px minmax(0, 1fr)', alignItems: 'center' }}
        >
          <div style={{ fontWeight: 600, fontSize: 14 }}>{title(hue.replace(/-/g, ' '))}</div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(10, minmax(0, 1fr))',
              borderRadius: 8,
              overflow: 'hidden',
              boxShadow: '0 0 0 1px #ddd',
            }}
          >
            {stops.map((name) => {
              const value = live(name);
              const rgb = rgbOf(value);
              return (
                <div
                  key={name}
                  title={name}
                  style={{
                    background: `var(${name})`,
                    color: rgb && luminance(rgb) > 0.4 ? '#000' : '#fff',
                    padding: '10px 6px 8px',
                    minWidth: 0,
                  }}
                >
                  <div style={{ ...mono, fontWeight: 700 }}>{name.match(/\d+$/)?.[0]}</div>
                  <div style={{ ...mono, fontSize: 10, opacity: 0.85 }}>{value}</div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

// --- Scales --------------------------------------------------------------------------------

/** Spacing, sizing and border widths as proportional bars. */
export function ScaleBars({ names, as = 'width' }: { names: string[]; as?: 'width' | 'border' }) {
  return (
    <div>
      {names.map((name) => (
        <div key={name} style={row}>
          <div style={{ width: 240, flex: 'none', overflow: 'hidden' }}>
            {as === 'width' ? (
              <div
                style={{ height: 16, width: `var(${name})`, background: accent, borderRadius: 2 }}
              />
            ) : (
              <div style={{ width: 64, height: 40, border: `var(${name}) solid ${accent}` }} />
            )}
          </div>
          <Label name={name} />
        </div>
      ))}
    </div>
  );
}

/** One box per radius token. */
export function RadiusSamples({ names }: { names: string[] }) {
  return (
    <div>
      {names.map((name) => (
        <div key={name} style={row}>
          <div
            style={{
              width: 64,
              height: 40,
              flex: 'none',
              borderRadius: `var(${name})`,
              background: accent,
            }}
          />
          <Label name={name} />
        </div>
      ))}
    </div>
  );
}

/** Opacity tokens on a solid square over a checkerboard. */
export function OpacitySamples({ names }: { names: string[] }) {
  return (
    <div>
      {names.map((name) => (
        <div key={name} style={row}>
          <div style={{ width: 40, height: 40, flex: 'none', background: checker }}>
            <div
              style={{ width: '100%', height: '100%', background: accent, opacity: `var(${name})` }}
            />
          </div>
          <Label name={name} />
        </div>
      ))}
    </div>
  );
}

// --- Elevation -----------------------------------------------------------------------------

const LEVEL_PARTS = ['x-offset', 'y-offset', 'blur', 'spread', 'color'];
const cellLine: CSSProperties = { padding: '10px 0', minWidth: 0 };

/**
 * One row per elevation level: the composite token and what it is made of, then a raised
 * card per theme mode carrying that shadow.
 */
export function ElevationLevels({ levels, modes }: { levels: string[]; modes: string[] }) {
  return (
    <div style={{ ...tableGrid, margin: '12px 0 24px' }}>
      <ModeHead first="Level" modes={modes} />
      {levels.map((name, i) => (
        <div key={name} style={{ display: 'contents' }}>
          <div style={{ ...cellLine, borderTop: i ? '1px solid #eee' : undefined }}>
            <div style={{ ...mono, fontWeight: 600 }}>{name}</div>
            <div style={{ ...muted, marginTop: 4 }}>
              {LEVEL_PARTS.map((part) => (
                <div key={part}>
                  {part}: {pretty(live(`${name}-${part}`))}
                </div>
              ))}
            </div>
          </div>
          {modes.map((mode) => (
            <div
              key={mode}
              data-theme={mode}
              style={{
                ...modePanel,
                ...panelRadius(i, levels.length),
                justifyContent: 'center',
                padding: '36px 24px',
              }}
            >
              <div
                style={{
                  width: '100%',
                  maxWidth: 180,
                  height: 88,
                  borderRadius: 8,
                  background: `var(${COLOR}surface-raised)`,
                  boxShadow: `var(${name})`,
                  display: 'grid',
                  placeItems: 'center',
                  ...mono,
                  fontWeight: 600,
                }}
              >
                {name.replace('--ds-elevation-', '').toUpperCase()}
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/** The parts of every level as a matrix: one row per part, one column per level. */
export function ElevationParts({ levels }: { levels: string[] }) {
  const mode = useThemeMode();
  const columns = `minmax(0, 1fr) repeat(${levels.length}, minmax(0, 1.4fr))`;
  return (
    <div style={{ display: 'grid', gridTemplateColumns: columns, columnGap: 12, margin: '12px 0 24px' }}>
      <div style={{ ...headCell, paddingLeft: 0 }}>Part</div>
      {levels.map((name) => (
        <div key={name} style={{ ...headCell, paddingLeft: 0 }}>
          {name.replace('--ds-elevation-', '')}
        </div>
      ))}
      {LEVEL_PARTS.map((part) => (
        <div key={part} style={{ display: 'contents' }}>
          <div style={{ ...cellLine, borderTop: '1px solid #eee', fontWeight: 600, fontSize: 14 }}>
            {part}
          </div>
          {levels.map((name) => {
            const partName = `${name}-${part}`;
            const alias = aliasIn(mode, partName) ?? token(partName).alias;
            return (
              <div key={name} style={{ ...cellLine, borderTop: '1px solid #eee' }}>
                <div style={mono}>{pretty(live(partName))}</div>
                <div style={muted}>{alias?.replace(/^--ds-(color-)?/, '')}</div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

/** The z-index scale, lowest first, with a bar that grows with the stacking order. */
export function ZIndexScale({ names }: { names: string[] }) {
  const sorted = [...names].sort((a, b) => Number(live(a)) - Number(live(b)));
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr) 64px minmax(0, 1.5fr)',
        columnGap: 12,
        alignItems: 'center',
        margin: '12px 0 24px',
      }}
    >
      <div style={{ ...headCell, paddingLeft: 0 }}>Token</div>
      <div style={{ ...headCell, paddingLeft: 0, textAlign: 'right' }}>Value</div>
      <div style={headCell}>Stacking order</div>
      {sorted.map((name, i) => (
        <div key={name} style={{ display: 'contents' }}>
          <div style={{ ...cellLine, ...mono, fontWeight: 600, borderTop: i ? '1px solid #eee' : undefined }}>
            {name}
          </div>
          <div style={{ ...cellLine, ...mono, textAlign: 'right', borderTop: i ? '1px solid #eee' : undefined }}>
            {live(name)}
          </div>
          <div style={{ padding: '0 12px' }}>
            <div
              style={{
                width: `${((i + 1) / sorted.length) * 100}%`,
                height: 10,
                borderRadius: 5,
                background: accent,
                opacity: 0.25 + (0.75 * (i + 1)) / sorted.length,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

// --- Typography ----------------------------------------------------------------------------

const ROLE_PROPS = ['font-family', 'font-weight', 'font-size', 'line-height', 'letter-spacing'];
type Mode = keyof typeof typography;
const typeModes = (Object.keys(breakpoints) as Mode[]).sort(
  (a, b) => breakpoints[a] - breakpoints[b],
);

const roleStyle = (role: string): CSSProperties =>
  Object.fromEntries(
    ROLE_PROPS.map((p) => [
      p.replace(/-(\w)/g, (_, c: string) => c.toUpperCase()),
      `var(--ds-type-${role}-${p})`,
    ]),
  );

type Tree = Record<string, unknown>;
// Roles are flat keys (button-xl) or nested groups (button.xl).
const at = (tree: Tree, role: string) =>
  (tree[role] as Tree | undefined) ??
  role.split('-').reduce<Tree>((acc, seg) => (acc?.[seg] as Tree) ?? {}, tree);

/**
 * Each type role rendered with the live variables, with its values at every breakpoint:
 * font size / line height / weight / letter spacing as Figma px = code em.
 */
export function TypeScale({
  sample = 'The quick brown fox jumps over the lazy dog',
}: {
  sample?: string;
}) {
  const base = typography[typeModes[0]] as Tree;
  const roles = Object.keys(base).flatMap((role) => {
    const node = base[role] as Tree;
    // Button roles nest one level deeper (button.xl, button.lg, ...).
    return 'font-size' in node ? [role] : Object.keys(node).map((k) => `${role}-${k}`);
  });
  return (
    <div>
      {roles.map((role) => (
        <div
          key={role}
          style={{
            ...row,
            alignItems: 'flex-start',
            flexDirection: 'column',
            gap: 8,
            padding: '16px 0',
          }}
        >
          <div style={{ ...roleStyle(role), overflowWrap: 'anywhere' }}>{sample}</div>
          <div style={{ ...muted, overflowWrap: 'anywhere' }}>
            <strong style={{ color: '#000' }}>--ds-type-{role}-*</strong>{' '}
            {typeModes
              .map((mode) => {
                const v = at(typography[mode] as Tree, role);
                const ls = `${letterSpacingPx(mode, role)} = ${v['letter-spacing']}`;
                return `${mode}: ${v['font-size']} / ${v['line-height']} / ${v['font-weight']} / ${ls}`;
              })
              .join('  ·  ')}
          </div>
        </div>
      ))}
    </div>
  );
}

// --- Breakpoints ---------------------------------------------------------------------------

/** Each breakpoint's min-width and the typography mode that starts there. */
export function BreakpointList() {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ textAlign: 'left' }}>
            <th>Breakpoint</th>
            <th>Min width</th>
            <th>Typography mode</th>
            <th>CSS</th>
          </tr>
        </thead>
        <tbody>
          {typeModes.map((mode) => (
            <tr key={mode} style={{ borderTop: '1px solid #eee' }}>
              <td style={{ fontWeight: 600 }}>{mode}</td>
              <td style={mono}>{breakpoints[mode]}px</td>
              <td style={mono}>typography-semantics / {mode}</td>
              <td style={mono}>
                {breakpoints[mode] === 0 ? ':root' : `@media (min-width: ${breakpoints[mode]}px)`}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// --- Icons ---------------------------------------------------------------------------------

const STAR = 'M12 2l2.9 6.9L22 9.3l-5.5 4.8L18.2 21 12 17.3 5.8 21l1.7-6.9L2 9.3l7.1-.4z';

/**
 * One row per icon context: its variable and the `context` prop value, then the color on an
 * icon per theme mode. The inverse context sits on the inverse surface it is meant for.
 */
export function IconContexts({ names, modes }: { names: string[]; modes: string[] }) {
  return (
    <div style={{ ...tableGrid, margin: '12px 0 24px' }}>
      <ModeHead first="Context" modes={modes} />
      {names.map((name, i) => {
        const context = name.replace('--ds-icon-', '');
        const inverse = context === 'inverse';
        return (
          <div key={name} style={{ display: 'contents' }}>
            <div style={{ ...cellLine, borderTop: i ? '1px solid #eee' : undefined }}>
              <div style={{ ...mono, fontWeight: 600 }}>{name}</div>
              <div style={{ fontSize: 12, color: '#666', marginTop: 2 }}>
                <code>context=&quot;{context}&quot;</code>
                {inverse && ' · shown on the inverse surface'}
              </div>
            </div>
            {modes.map((mode) => (
              <div
                key={mode}
                data-theme={mode}
                style={{
                  ...modePanel,
                  ...panelRadius(i, names.length),
                  ...(inverse && {
                    background: `var(${COLOR}surface-inverse)`,
                    color: `var(${COLOR}text-inverse)`,
                  }),
                }}
              >
                <svg
                  width="32"
                  height="32"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  style={{ flex: 'none', color: `var(${name})` }}
                >
                  <path fill="currentColor" d={STAR} />
                </svg>
                <div style={{ minWidth: 0 }}>
                  <div style={mono}>{pretty(liveIn(mode, name))}</div>
                  <div style={{ ...mono, opacity: 0.7 }}>{short(token(name).alias)}</div>
                </div>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
