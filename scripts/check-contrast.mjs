import fs from 'node:fs';
import path from 'node:path';

const readJson = (filePath) => JSON.parse(fs.readFileSync(path.resolve(filePath), 'utf8'));

const primitives = readJson('tokens/primitives.tokens.json');
const light = readJson('tokens/semantic.light.tokens.json');
const dark = readJson('tokens/semantic.dark.tokens.json');

function resolveToken(value, sources) {
  if (typeof value !== 'string' || !value.startsWith('{') || !value.endsWith('}')) {
    return value;
  }
  const refPath = value.slice(1, -1).split('.');
  for (const source of sources) {
    let cursor = source;
    for (const part of refPath) {
      cursor = cursor?.[part];
    }
    if (cursor && typeof cursor === 'object' && '$value' in cursor) {
      return resolveToken(cursor.$value, sources);
    }
  }
  throw new Error(`Unable to resolve token reference: ${value}`);
}

function relativeLuminance(hex) {
  const clean = hex.replace('#', '');
  const rgb = [0, 2, 4].map((index) => parseInt(clean.slice(index, index + 2), 16) / 255);
  const linear = rgb.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrastRatio(hexA, hexB) {
  const [bright, darkLum] = [relativeLuminance(hexA), relativeLuminance(hexB)].sort((a, b) => b - a);
  return (bright + 0.05) / (darkLum + 0.05);
}

const checks = [
  { name: 'text.primary on surface.default', fg: 'text.primary', bg: 'surface.default', min: 4.5 },
  { name: 'text.secondary on surface.default', fg: 'text.secondary', bg: 'surface.default', min: 4.5 },
  { name: 'text.placeholder on surface.default', fg: 'text.placeholder', bg: 'surface.default', min: 3.0 },
  { name: 'text.link on surface.default', fg: 'text.link', bg: 'surface.default', min: 4.5 },
  { name: 'text.on-primary on status.active', fg: 'text.on-primary', bg: 'status.active', min: 4.5 },
  { name: 'text.on-success on status.success', fg: 'text.on-success', bg: 'status.success', min: 4.5 },
  { name: 'text.on-warning on status.warning', fg: 'text.on-warning', bg: 'status.warning', min: 4.5 },
  { name: 'text.on-error on status.error', fg: 'text.on-error', bg: 'status.error', min: 4.5 },
  { name: 'focus.color on surface.default', fg: 'focus.color', bg: 'surface.default', min: 3.0 },
];

let failed = false;

for (const [modeName, theme] of [
  ['light', light],
  ['dark', dark],
]) {
  const sources = [theme, primitives];
  console.log(`\nChecking WCAG 2.2 AA contrast (${modeName}):`);
  for (const check of checks) {
    const get = (key) => {
      const [group, name] = key.split('.');
      return resolveToken(theme.semantic[group][name].$value, sources);
    };
    const fg = get(check.fg);
    const bg = get(check.bg);
    const ratio = contrastRatio(fg, bg);
    const ok = ratio >= check.min;
    if (!ok) failed = true;
    console.log(
      `  ${ok ? 'PASS' : 'FAIL'}  ${check.name}: ${ratio.toFixed(2)}:1 (${fg} on ${bg}, min ${check.min}:1)`
    );
  }
}

if (failed) {
  process.exitCode = 1;
}
