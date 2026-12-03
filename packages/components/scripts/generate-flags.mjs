// Generates one React component per flag from the SVG sources in src/Flag/svg.
//
//   node scripts/generate-flags.mjs                        regenerate src/Flag/flags and src/FlagLookup from src/Flag/svg
//   node scripts/generate-flags.mjs --from <export.svg>    first split one raw Figma export into src/Flag/svg
//
// The source is the Figma "Artwork sources" frame of the `Flag` component set in web-ds, exported
// as ONE SVG that holds every `Flag/<code>` component (`Flag/gb-eng` becomes `gb-eng.svg`). Never
// edit the files in src/Flag/flags or src/FlagLookup by hand; change the artwork in Figma,
// re-export the frame, and run this script with `--from`.
//
// Unlike icons, flags keep their original multicolor artwork: nothing is turned into currentColor.
// The faint 1px border that Figma draws on every flag is removed here because the Flag wrapper
// draws it with a token, so it follows the theme. Each source is then optimized with SVGO (2 decimal
// places, merged paths), which is what keeps the detailed flags small.
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import prettier from 'prettier';
import { optimize } from 'svgo';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const svgDir = join(root, 'src/Flag/svg');
const outDir = join(root, 'src/Flag/flags');
const lookupDir = join(root, 'src/FlagLookup');

const WIDTH = 32;
const HEIGHT = 24;
const NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const fail = (message) => {
  console.error(`generate-flags: ${message}`);
  process.exit(1);
};

// ---------------------------------------------------------------------------------------------
// A small parser for the subset of SVG that Figma exports: elements and attributes, no text.
// ---------------------------------------------------------------------------------------------

/** Parses markup into a tree of `{ tag, attrs, children }`. Attribute order is kept. */
function parse(markup, where) {
  const tagPattern = /<(\/?)([a-zA-Z]+)((?:\s+[a-zA-Z][a-zA-Z0-9:-]*="[^"]*")*)\s*(\/?)>/g;
  const top = { tag: '#root', attrs: {}, children: [] };
  const stack = [top];
  let last = 0;
  for (let m = tagPattern.exec(markup); m; m = tagPattern.exec(markup)) {
    if (markup.slice(last, m.index).trim()) {
      fail(`${where}: unexpected content "${markup.slice(last, m.index).trim().slice(0, 60)}"`);
    }
    last = tagPattern.lastIndex;
    const [, closing, tag, rawAttrs, selfClosing] = m;
    if (closing) {
      const open = stack.pop();
      if (!open || open.tag !== tag || stack.length === 0) fail(`${where}: unbalanced </${tag}>`);
      continue;
    }
    const attrs = {};
    for (const a of rawAttrs.matchAll(/([a-zA-Z][a-zA-Z0-9:-]*)="([^"]*)"/g)) attrs[a[1]] = a[2];
    const node = { tag, attrs, children: [] };
    stack[stack.length - 1].children.push(node);
    if (!selfClosing) stack.push(node);
  }
  if (markup.slice(last).trim()) fail(`${where}: unexpected trailing content`);
  if (stack.length !== 1) fail(`${where}: unclosed <${stack[stack.length - 1].tag}>`);
  return top.children;
}

const serialize = (node) => {
  const attrs = Object.entries(node.attrs)
    .map(([name, value]) => ` ${name}="${value}"`)
    .join('');
  if (node.children.length === 0) return `<${node.tag}${attrs}/>`;
  return `<${node.tag}${attrs}>\n${node.children.map(serialize).join('\n')}\n</${node.tag}>`;
};

const walk = (nodes, visit) => {
  for (const node of nodes) {
    visit(node);
    walk(node.children, visit);
  }
};

const urlRefs = (node) =>
  Object.values(node.attrs).flatMap((value) =>
    [...value.matchAll(/url\(#([^)]+)\)/g)].map((m) => m[1]),
  );

// ---------------------------------------------------------------------------------------------
// Cleaning one flag out of the raw export (only used with --from).
// ---------------------------------------------------------------------------------------------

// Coordinates are rounded to cut size: flags render at 32px at most, so 2 decimals is far below a
// pixel. Stroke widths keep 4, because many strokes are only a few thousandths wide.
const DECIMALS = 2;
const WIDTH_DECIMALS = 4;

// Path commands SVGO may write (it turns absolute commands into shorter relative ones and arcs).
const NOT_PATH_DATA = /[^MmLlHhVvCcSsQqTtAaZz0-9eE.,\s+-]/;

/** SVGO settings for one cleaned flag. */
const svgoConfig = {
  multipass: true,
  floatPrecision: DECIMALS,
  js2svg: { pretty: true, indent: 0 },
  plugins: [
    {
      name: 'preset-default',
      params: {
        overrides: {
          // Ids are already short and unique per flag (flag-<code>-a); SVGO would reuse "a", "b"
          // in every flag, and two flags on one page would then share ids.
          cleanupIds: false,
          // Stroke widths and gradient transforms need more than 2 decimals.
          cleanupNumericValues: { floatPrecision: WIDTH_DECIMALS },
          convertTransform: false,
          // No arcs: SVGO's curve-to-arc fit is loose enough to move circles visibly at this precision.
          convertPathData: { floatPrecision: DECIMALS, makeArcs: false },
          mergePaths: { floatPrecision: DECIMALS },
        },
      },
    },
  ],
};

/** Runs one cleaned flag through SVGO and puts back the root element the generator expects. */
function optimizeFlag(source, name) {
  const { data } = optimize(source, { ...svgoConfig, path: `${name}.svg` });
  const inner = data.match(/^<svg[^>]*>([\s\S]*)<\/svg>\s*$/);
  if (!inner) fail(`${name}: SVGO did not return an SVG`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" fill="none">\n${inner[1].trim()}\n</svg>\n`;
}

/** Rounds to `places` decimals. */
const round = (value, places = DECIMALS) => {
  const number = Number(value);
  if (!Number.isFinite(number)) fail(`not a number: "${value}"`);
  const rounded = Number(number.toFixed(places));
  return String(Object.is(rounded, -0) ? 0 : rounded);
};

/** Moves absolute path data by (-ox, -oy) and rounds it. Stops on anything but M L C H V Z. */
function movePath(d, ox, oy, where, places) {
  if (/[^MLCHVZ0-9eE.,\s+-]/.test(d)) {
    const bad = d.match(/[^MLCHVZ0-9eE.,\s+-]/)[0];
    fail(`${where}: path command "${bad}" is not one of the absolute commands M L C H V Z`);
  }
  let out = '';
  for (const segment of d.matchAll(/([MLCHVZ])([^MLCHVZ]*)/g)) {
    const command = segment[1];
    const numbers = segment[2].match(/[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/g) ?? [];
    const arity = { M: 2, L: 2, C: 6, H: 1, V: 1, Z: 0 }[command];
    if (arity === 0 ? numbers.length !== 0 : numbers.length === 0 || numbers.length % arity !== 0) {
      fail(`${where}: "${command}" has ${numbers.length} numbers`);
    }
    const moved = numbers.map((n, i) => {
      const isY = command === 'V' || (command !== 'H' && i % 2 === 1);
      return round(Number(n) - (isY ? oy : ox), places);
    });
    // A minus sign separates two numbers on its own, so the space before it can go.
    out += command + moved.join(' ').replace(/ -/g, '-');
  }
  if (!out.startsWith('M')) fail(`${where}: path data does not start with M`);
  return out;
}

const ALLOWED_ATTRS = {
  g: ['opacity', 'mask'],
  path: [
    'd',
    'fill',
    'fill-opacity',
    'fill-rule',
    'clip-rule',
    'opacity',
    'stroke',
    'stroke-width',
    'stroke-linecap',
    'stroke-linejoin',
    'stroke-miterlimit',
  ],
  mask: ['id', 'maskUnits', 'x', 'y', 'width', 'height'],
  linearGradient: ['id', 'x1', 'y1', 'x2', 'y2', 'gradientUnits'],
  radialGradient: ['id', 'cx', 'cy', 'r', 'gradientUnits', 'gradientTransform'],
  stop: ['offset', 'stop-color', 'stop-opacity'],
};

const isFrame = (d, ox, oy) =>
  d.replace(/\s+/g, '') === `M${ox}${oy}H${ox + WIDTH}V${oy + HEIGHT}H${ox}V${oy}Z`;

/** Deep copy, so shared definitions are never changed by one flag. */
const clone = (node) => ({
  tag: node.tag,
  attrs: { ...node.attrs },
  children: node.children.map(clone),
});

/**
 * Cleans one `<g id="Flag/<code>">` group: removes Figma's border and outer clip, moves the
 * artwork to a 0,0 origin, pulls in the gradients it uses and gives every id a short unique name.
 */
function cleanFlag(group, name, defs) {
  let children = group.children;

  // Figma wraps the artwork in a clip to the flag's own 32 by 24 frame, which the viewBox already does.
  const wrapper =
    children[0]?.tag === 'g' && /^url\(#clip\d+_/.test(children[0].attrs['clip-path'] ?? '')
      ? children[0]
      : null;
  if (wrapper) {
    const extra = Object.keys(wrapper.attrs).filter((a) => a !== 'clip-path' && a !== 'id');
    if (extra.length) fail(`${name}: outer clip group has unexpected attributes (${extra})`);
    children = [...wrapper.children, ...children.slice(1)];
  }

  // The border is a mask of the frame plus one translucent black path that uses it.
  const borderMasks = children.filter((n) => n.tag === 'mask' && /-inside-/.test(n.attrs.id ?? ''));
  if (borderMasks.length !== 1)
    fail(`${name}: expected 1 border mask, found ${borderMasks.length}`);
  const borderMask = borderMasks[0];
  const frame = borderMask.children[0]?.attrs.d?.match(/^M(-?[\d.]+) (-?[\d.]+)H/);
  if (borderMask.children.length !== 1 || !frame) fail(`${name}: border mask is not a frame`);
  const ox = Number(frame[1]);
  const oy = Number(frame[2]);
  if (!isFrame(borderMask.children[0].attrs.d, ox, oy)) {
    fail(`${name}: border mask is not a ${WIDTH} by ${HEIGHT} frame`);
  }
  const borders = children.filter((n) => n.attrs.mask === `url(#${borderMask.attrs.id})`);
  if (
    borders.length !== 1 ||
    borders[0].tag !== 'path' ||
    borders[0].attrs.fill !== 'black' ||
    borders[0].attrs['fill-opacity'] !== '0.1'
  ) {
    fail(`${name}: expected 1 border path (black at 10%) using the border mask`);
  }
  if (wrapper) {
    const clipId = wrapper.attrs['clip-path'].slice(5, -1);
    const clip = defs.get(clipId);
    if (!clip) fail(`${name}: unresolved url(#${clipId})`);
    if (clip.children.length !== 1 || !isFrame(clip.children[0].attrs.d ?? '', ox, oy)) {
      fail(`${name}: outer clip is not the flag's own ${WIDTH} by ${HEIGHT} frame`);
    }
  }
  let artwork = children.filter((n) => n !== borderMask && n !== borders[0]).map(clone);

  // Gradients live in the export's shared <defs>; copy the ones this flag uses.
  const gradients = [];
  const localIds = new Set();
  walk(artwork, (node) => {
    if (node.tag === 'mask') localIds.add(node.attrs.id);
  });
  walk(artwork, (node) => {
    for (const id of urlRefs(node)) {
      if (localIds.has(id)) continue;
      const def = defs.get(id);
      if (!def) fail(`${name}: unresolved url(#${id})`);
      if (def.tag !== 'linearGradient' && def.tag !== 'radialGradient') {
        fail(`${name}: url(#${id}) points at a <${def.tag}>, expected a gradient`);
      }
      localIds.add(id);
      gradients.push(clone(def));
    }
  });

  // Move everything to a 0,0 origin by baking the offset into the coordinates.
  const move = (node) => {
    const where = `${name} <${node.tag}>`;
    const allowed = ALLOWED_ATTRS[node.tag];
    if (!allowed) fail(`${name}: unexpected element <${node.tag}>`);
    if (node.tag === 'mask') {
      if ((node.attrs.style ?? 'mask-type:luminance') !== 'mask-type:luminance') {
        fail(`${where}: unexpected style "${node.attrs.style}"`);
      }
      // Luminance is the default mask type, so the inline style is not needed.
      delete node.attrs.style;
      if (node.attrs.maskUnits !== 'userSpaceOnUse') fail(`${where}: expected userSpaceOnUse`);
      node.attrs.x = round(Number(node.attrs.x) - ox);
      node.attrs.y = round(Number(node.attrs.y) - oy);
    } else if (
      node.tag !== 'stop' &&
      node.tag !== 'linearGradient' &&
      node.tag !== 'radialGradient'
    ) {
      // Figma layer names ("Vector_12"); nothing refers to them.
      delete node.attrs.id;
    }
    for (const attr of Object.keys(node.attrs)) {
      if (!allowed.includes(attr)) fail(`${where}: unexpected attribute ${attr}`);
    }
    if (node.tag === 'path') {
      if (!node.attrs.d) fail(`${where}: no path data`);
      // One more decimal than the final output, so SVGO's rounding is the only lossy step.
      node.attrs.d = movePath(node.attrs.d, ox, oy, name, DECIMALS + 1);
      if (node.attrs['stroke-width']) {
        node.attrs['stroke-width'] = round(node.attrs['stroke-width'], WIDTH_DECIMALS);
        if (Number(node.attrs['stroke-width']) === 0) fail(`${where}: stroke width rounds to 0`);
      }
    }
    if (node.tag === 'linearGradient' || node.tag === 'radialGradient') {
      if (node.attrs.gradientUnits !== 'userSpaceOnUse') fail(`${where}: expected userSpaceOnUse`);
    }
    if (node.tag === 'linearGradient') {
      for (const attr of ['x1', 'x2']) node.attrs[attr] = round(Number(node.attrs[attr]) - ox);
      for (const attr of ['y1', 'y2']) node.attrs[attr] = round(Number(node.attrs[attr]) - oy);
    }
    if (node.tag === 'radialGradient') {
      // Figma centers radial gradients on 0,0 and places them with the transform, either
      // "translate(x y) scale(..)" or "matrix(a b c d x y)"; only the x y part moves.
      const transform = node.attrs.gradientTransform ?? '';
      const t = transform.match(
        /^translate\((-?[\d.e]+) (-?[\d.e]+)\)((?: (?:rotate|scale)\([^)]*\))*)$/,
      );
      const m = transform.match(/^matrix\(((?:-?[\d.e]+ ){4})(-?[\d.e]+) (-?[\d.e]+)\)$/);
      if ((!t && !m) || node.attrs.cx !== '0' || node.attrs.cy !== '0') {
        fail(`${where}: radial gradient is not placed by a translate or matrix around 0,0`);
      }
      node.attrs.gradientTransform = t
        ? `translate(${round(Number(t[1]) - ox)} ${round(Number(t[2]) - oy)})${t[3]}`
        : `matrix(${m[1]}${round(Number(m[2]) - ox)} ${round(Number(m[3]) - oy)})`;
    }
    node.children.forEach(move);
  };
  artwork.forEach(move);
  gradients.forEach(move);

  // A group with no attributes left draws exactly like its children; an empty one draws nothing.
  const flatten = (nodes) =>
    nodes.flatMap((node) => {
      node.children = flatten(node.children);
      if (node.tag !== 'g') return [node];
      if (node.children.length === 0) return [];
      return Object.keys(node.attrs).length === 0 ? node.children : [node];
    });
  artwork = flatten(artwork);
  if (artwork.length === 0) fail(`${name}: no artwork`);

  // Short ids, unique per flag, so two different flags on one page never share an id.
  const all = [...artwork, ...gradients];
  const used = new Set();
  walk(all, (node) => urlRefs(node).forEach((id) => used.add(id)));
  const renamed = new Map();
  const letters = (n) =>
    (n < 26 ? '' : letters(Math.floor(n / 26) - 1)) + String.fromCharCode(97 + (n % 26));
  walk(all, (node) => {
    const id = node.attrs.id;
    if (id === undefined) return;
    if (renamed.has(id)) fail(`${name}: duplicate id ${id}`);
    renamed.set(id, `flag-${name}-${letters(renamed.size)}`);
  });
  for (const id of renamed.keys()) {
    if (!used.has(id)) fail(`${name}: id ${id} is defined but never used`);
  }
  walk(all, (node) => {
    if (node.attrs.id !== undefined) node.attrs.id = renamed.get(node.attrs.id);
    for (const [attr, value] of Object.entries(node.attrs)) {
      node.attrs[attr] = value.replace(/url\(#([^)]+)\)/g, (_, id) => {
        if (!renamed.has(id)) fail(`${name}: unresolved url(#${id})`);
        return `url(#${renamed.get(id)})`;
      });
    }
  });

  const body = artwork.map(serialize);
  if (gradients.length) body.push(`<defs>\n${gradients.map(serialize).join('\n')}\n</defs>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" fill="none">\n${body.join('\n')}\n</svg>\n`;
}

/** Splits the single Figma export into one cleaned source per flag. */
function importExport(file) {
  const raw = readFileSync(file, 'utf8');
  const svg = raw.match(/<svg[^>]*>([\s\S]*)<\/svg>\s*$/);
  if (!svg) fail(`${file}: not an SVG file`);
  const tree = parse(svg[1], file);

  const defs = new Map();
  const groups = [];
  const collect = (nodes, inDefs) => {
    for (const node of nodes) {
      if (inDefs && node.attrs.id) {
        if (defs.has(node.attrs.id)) fail(`duplicate definition ${node.attrs.id}`);
        defs.set(node.attrs.id, node);
        continue;
      }
      if (node.tag === 'g' && node.attrs.id?.startsWith('Flag/')) {
        groups.push(node);
        continue;
      }
      collect(node.children, inDefs || node.tag === 'defs');
    }
  };
  collect(tree, false);

  const expected = (raw.match(/\sid="Flag\//g) ?? []).length;
  if (groups.length === 0) fail(`${file}: no <g id="Flag/<code>"> groups`);
  if (groups.length !== expected) {
    fail(`${file}: found ${groups.length} flag groups but ${expected} ids starting with "Flag/"`);
  }

  const sources = new Map();
  for (const group of groups) {
    const name = group.attrs.id.slice('Flag/'.length);
    if (!NAME.test(name)) fail(`${name}: flag names are lowercase kebab-case`);
    if (sources.has(name)) fail(`${name}: more than one Flag/${name} in the export`);
    sources.set(name, optimizeFlag(cleanFlag(group, name, defs), name));
  }

  rmSync(svgDir, { recursive: true, force: true });
  mkdirSync(svgDir, { recursive: true });
  for (const [name, source] of sources) writeFileSync(join(svgDir, `${name}.svg`), source);
  if (readdirSync(svgDir).length !== expected) {
    fail(`wrote ${readdirSync(svgDir).length} sources, the export contains ${expected} flags`);
  }
  console.log(`generate-flags: imported ${sources.size} flags from ${basename(file)}`);
}

// ---------------------------------------------------------------------------------------------
// Sources to components.
// ---------------------------------------------------------------------------------------------

/** Checks one cleaned source and returns its artwork markup. */
function artworkOf(svg, name) {
  const match = svg.match(/^<svg([^>]*)>([\s\S]*)<\/svg>\s*$/);
  if (!match) fail(`${name}: not an SVG file`);
  if (!match[1].includes(`viewBox="0 0 ${WIDTH} ${HEIGHT}"`)) {
    fail(`${name}: viewBox must be "0 0 ${WIDTH} ${HEIGHT}"`);
  }
  const nodes = parse(match[2], name);
  if (nodes.filter((n) => n.tag !== 'defs').length === 0) fail(`${name}: no artwork`);
  const ids = new Set();
  walk(nodes, (node) => {
    for (const [attr, value] of Object.entries(node.attrs)) {
      if (/currentcolor/i.test(value))
        fail(`${name}: flags keep their own colors, found currentColor`);
      if (attr === 'transform' || attr === 'style' || attr === 'class' || /^on|href$/.test(attr)) {
        fail(`${name}: unexpected attribute ${attr}`);
      }
    }
    if (['image', 'use', 'filter', 'script', 'foreignObject', 'text'].includes(node.tag)) {
      fail(`${name}: unexpected element <${node.tag}>`);
    }
    if (node.tag === 'path' && NOT_PATH_DATA.test(node.attrs.d ?? '')) {
      fail(`${name}: path data has characters that are not path commands or numbers`);
    }
    const id = node.attrs.id;
    if (id === undefined) return;
    if (!id.startsWith(`flag-${name}-`)) fail(`${name}: id ${id} must start with flag-${name}-`);
    if (ids.has(id)) fail(`${name}: duplicate id ${id}`);
    ids.add(id);
  });
  const used = new Set();
  walk(nodes, (node) => urlRefs(node).forEach((id) => used.add(id)));
  for (const id of used) if (!ids.has(id)) fail(`${name}: unresolved url(#${id})`);
  for (const id of ids) if (!used.has(id)) fail(`${name}: id ${id} is never used`);
  return match[2];
}

const pascal = (name) =>
  name
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');

const toJsx = (markup) =>
  markup.replace(
    /\s([a-z]+(?:-[a-z]+)+)=/g,
    (_, attr) => ` ${attr.replace(/-([a-z])/g, (__, c) => c.toUpperCase())}=`,
  );

const fromIndex = process.argv.indexOf('--from');
if (fromIndex !== -1) {
  const file = process.argv[fromIndex + 1];
  if (!file) fail('--from needs the exported SVG file');
  importExport(file);
}

const names = readdirSync(svgDir)
  .filter((f) => f.endsWith('.svg'))
  .map((f) => basename(f, '.svg'))
  .sort();
if (names.length === 0) fail(`no SVG files in ${svgDir}`);

const prettierConfig = await prettier.resolveConfig(join(outDir, 'index.ts'));
const format = (source, parser) => prettier.format(source, { ...prettierConfig, parser });
const banner = '// Generated by scripts/generate-flags.mjs from src/Flag/svg. Do not edit.\n';

const components = new Map();
for (const name of names) {
  if (!NAME.test(name)) fail(`${name}: flag names are lowercase kebab-case`);
  const component = `Flag${pascal(name)}`;
  if (components.has(component)) {
    fail(`${name} and ${components.get(component)} both become ${component}`);
  }
  components.set(component, name);
}

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });
for (const [component, name] of components) {
  const artwork = toJsx(artworkOf(readFileSync(join(svgDir, `${name}.svg`), 'utf8'), name));
  const source = `${banner}import { createFlag } from '../createFlag';\n\n/** Figma \`Flag/${name}\`. */\nexport const ${component} = createFlag('${component}', <>${artwork}</>);\n`;
  writeFileSync(join(outDir, `${component}.tsx`), await format(source, 'typescript'));
}

const index = `${banner}${[...components.keys()].map((c) => `export { ${c} } from './${c}';`).join('\n')}\n`;
writeFileSync(join(outDir, 'index.ts'), await format(index, 'typescript'));

// The lookup imports every flag, so it is its own entry point (`@jpm1475/ds-components/FlagLookup`)
// and is never exported from the package root or from src/Flag.
const lookup = `${banner}// Separate entry point: importing this pulls in every flag. For a known flag, import it by name
// from the package root instead (\`import { FlagUs } from '@jpm1475/ds-components'\`).
import type { ForwardRefExoticComponent, RefAttributes } from 'react';
import type { FlagProps } from '../Flag/Flag';
${[...components.keys()].map((c) => `import { ${c} } from '../Flag/flags/${c}';`).join('\n')}

/** Every flag code: the Figma \`Flag/<code>\` name, lowercase. */
export type FlagCode = ${[...components.values()].map((name) => `'${name}'`).join(' | ')};

/** A named flag component, such as \`FlagUs\`. */
export type FlagComponent = ForwardRefExoticComponent<FlagProps & RefAttributes<SVGSVGElement>>;

/** Flag component by code, for data-driven use such as a country picker. */
export const flagByCode: Record<FlagCode, FlagComponent> = {
${[...components].map(([c, name]) => `  ${NAME.test(name) && !name.includes('-') && !/^\d/.test(name) ? name : `'${name}'`}: ${c},`).join('\n')}
};
`;
rmSync(lookupDir, { recursive: true, force: true });
mkdirSync(lookupDir, { recursive: true });
writeFileSync(join(lookupDir, 'index.ts'), await format(lookup, 'typescript'));

console.log(`generate-flags: ${names.length} flags`);
