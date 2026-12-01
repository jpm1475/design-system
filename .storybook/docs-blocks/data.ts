// Token index for the Foundations pages, read from the DTCG source (descriptions and aliases)
// and the built tier map (every CSS variable, including composites). Values are read live
// from tokens.css at render time, so the pages always match the build.
import { themes, tierMap } from '@jpm1475/ds-tokens';

export type Collection = (typeof tierMap)[keyof typeof tierMap];

export interface TokenInfo {
  name: string;
  collection: Collection;
  /** CSS variable this token references, if it is an alias. */
  alias?: string;
  description?: string;
}

type Node = { $value?: unknown; $description?: string; [key: string]: unknown };

const sources = import.meta.glob<Node>('../../packages/tokens/src/**/*.json', {
  eager: true,
  import: 'default',
});

// Same rule as style-dictionary.config.js: lowercase, spaces to hyphens, joined with hyphens.
export const cssName = (path: string[]) =>
  ['--ds', ...path.map((s) => s.toLowerCase().replace(/\s+/g, '-'))].join('-');

/** Theme modes of the `semantics` collection; the first is the default (also on :root). */
export const themeModes = Object.keys(themes);
const themeOf = (file: string) => file.match(/\/semantics\/([^/]+)\.json$/)?.[1];
// Alias per theme mode, for tokens whose alias differs between modes.
const themeAlias = new Map<string, Map<string, string>>();

const info = new Map<string, Omit<TokenInfo, 'name' | 'collection'>>();
// Source $value by dotted path, for raw values the build output no longer shows (Figma px).
const sourceValue = new Map<string, unknown>();
const walk = (node: Node, path: string[], theme?: string) => {
  if ('$value' in node) {
    if (!sourceValue.has(path.join('.'))) sourceValue.set(path.join('.'), node.$value);
    const name = cssName(path);
    const ref = typeof node.$value === 'string' && node.$value.match(/^\{([^}]+)\}$/)?.[1];
    if (theme && ref) {
      if (!themeAlias.has(theme)) themeAlias.set(theme, new Map());
      themeAlias.get(theme)!.set(name, cssName(ref.split('.')));
    }
    if (info.has(name)) return;
    info.set(name, {
      alias: ref ? cssName(ref.split('.')) : undefined,
      description: node.$description,
    });
    return;
  }
  for (const [k, v] of Object.entries(node))
    if (!k.startsWith('$') && v && typeof v === 'object') walk(v as Node, [...path, k], theme);
};
// Mode files repeat paths and the first one read wins, so the default theme goes first.
const themeRank = (file: string) => {
  const i = themeModes.indexOf(themeOf(file) ?? '');
  return i < 0 ? 0 : i;
};
for (const [file, json] of Object.entries(sources).sort(
  ([a], [b]) => themeRank(a) - themeRank(b) || a.localeCompare(b),
))
  if (!file.includes('/docs/')) walk(json, [], themeOf(file));

const elevationParts = (level: string) =>
  Object.keys(tierMap).filter((n) => new RegExp(`^--ds-elevations?-${level}-`).test(n));

export function token(name: string): TokenInfo {
  const collection = tierMap[name as keyof typeof tierMap];
  const level = name.match(/^--ds-elevation-(l\d+)$/)?.[1];
  if (level)
    return {
      name,
      collection,
      description: `Composite box-shadow of ${elevationParts(level).join(', ')}`,
    };
  return { name, collection, ...info.get(name) };
}

/** CSS variables whose name starts with `prefix`, optionally limited to one collection. */
export const varsWhere = (prefix: string, collection?: Collection) =>
  Object.entries(tierMap)
    .filter(([name, c]) => name.startsWith(prefix) && (!collection || c === collection))
    .map(([name]) => name);

/** Groups names by the segment right after the prefix (`--ds-color-text-primary` -> `text`). */
export const groupBy = (names: string[], prefix: string) => {
  const groups = new Map<string, string[]>();
  for (const name of names) {
    const key = name.slice(prefix.length).split('-')[0];
    groups.set(key, [...(groups.get(key) ?? []), name]);
  }
  return groups;
};

/** Live value from tokens.css (references already substituted). Docs render in the browser only. */
export const live = (name: string) =>
  typeof document === 'undefined'
    ? ''
    : getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** CSS variable a token aliases in one theme mode. */
export const aliasIn = (mode: string, name: string) => themeAlias.get(mode)?.get(name);

const probes = new Map<string, HTMLElement>();
/** Live value of a token inside `[data-theme="<mode>"]`, whatever theme the page is in. */
export function liveIn(mode: string, name: string) {
  if (typeof document === 'undefined') return '';
  let probe = probes.get(mode);
  if (!probe?.isConnected) {
    probe = document.createElement('div');
    probe.dataset.theme = mode;
    probe.hidden = true;
    document.body.appendChild(probe);
    probes.set(mode, probe);
  }
  return getComputedStyle(probe).getPropertyValue(name).trim();
}

const modeSource = (mode: string) =>
  Object.entries(sources).find(([f]) => f.endsWith(`/typography-semantics/${mode}.json`))?.[1];

/**
 * Figma px of a role's letter spacing in one typography mode. The source keeps the px alias;
 * the build outputs em, so the docs read the px from the source.
 */
export function letterSpacingPx(mode: string, role: string) {
  const roles = (modeSource(mode)?.type ?? {}) as Record<string, Node>;
  const node = (roles[role] ??
    role
      .split('-')
      .reduce<Node | undefined>((acc, seg) => acc?.[seg] as Node | undefined, roles)) as
    Node | undefined;
  const v = (node?.['letter-spacing'] as Node | undefined)?.$value;
  const ref = typeof v === 'string' ? v.match(/^\{([^}]+)\}$/)?.[1] : undefined;
  return String(ref ? sourceValue.get(ref) : (v ?? ''));
}
