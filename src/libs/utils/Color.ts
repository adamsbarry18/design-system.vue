import { getCssVariable } from './Style';

type RgbTuple = [number, number, number];

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function normalizeHex(hex: string): string | null {
  const clean = hex.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return clean
      .split('')
      .map((char) => char + char)
      .join('');
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return clean;
  }
  if (/^[0-9a-fA-F]{8}$/.test(clean)) {
    return clean.slice(0, 6);
  }
  return null;
}

function rgbToHsl([r, g, b]: RgbTuple): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;
  const l = (max + min) / 2;

  if (delta === 0) {
    return [0, 0, l * 100];
  }

  const s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);
  let h: number;

  if (max === rn) {
    h = (gn - bn) / delta + (gn < bn ? 6 : 0);
  } else if (max === gn) {
    h = (bn - rn) / delta + 2;
  } else {
    h = (rn - gn) / delta + 4;
  }

  return [h * 60, s * 100, l * 100];
}

function hslToRgb(h: number, s: number, l: number): RgbTuple {
  const hn = (((h % 360) + 360) % 360) / 360;
  const sn = clamp(s, 0, 100) / 100;
  const ln = clamp(l, 0, 100) / 100;

  if (sn === 0) {
    const grey = Math.round(ln * 255);
    return [grey, grey, grey];
  }

  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;

  const hueToChannel = (t: number): number => {
    let tn = t;
    if (tn < 0) tn += 1;
    if (tn > 1) tn -= 1;
    if (tn < 1 / 6) return p + (q - p) * 6 * tn;
    if (tn < 1 / 2) return q;
    if (tn < 2 / 3) return p + (q - p) * (2 / 3 - tn) * 6;
    return p;
  };

  return [
    Math.round(hueToChannel(hn + 1 / 3) * 255),
    Math.round(hueToChannel(hn) * 255),
    Math.round(hueToChannel(hn - 1 / 3) * 255),
  ];
}

function parseColorToRgb(color: string): RgbTuple | null {
  const trimmed = color.trim();
  const normalizedHex = normalizeHex(trimmed);
  if (normalizedHex) {
    return [
      parseInt(normalizedHex.slice(0, 2), 16),
      parseInt(normalizedHex.slice(2, 4), 16),
      parseInt(normalizedHex.slice(4, 6), 16),
    ];
  }

  const rgbMatch = trimmed.match(
    /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*[\d.]+)?\s*\)$/i
  );
  if (rgbMatch) {
    return [
      Math.round(clamp(parseFloat(rgbMatch[1]), 0, 255)),
      Math.round(clamp(parseFloat(rgbMatch[2]), 0, 255)),
      Math.round(clamp(parseFloat(rgbMatch[3]), 0, 255)),
    ];
  }

  const hslMatch = trimmed.match(
    /^hsla?\(\s*([\d.-]+)(?:deg)?\s*,\s*([\d.]+)%\s*,\s*([\d.]+)%(?:\s*,\s*[\d.]+)?\s*\)$/i
  );
  if (hslMatch) {
    return hslToRgb(parseFloat(hslMatch[1]), parseFloat(hslMatch[2]), parseFloat(hslMatch[3]));
  }

  return null;
}

function rgbToHex([r, g, b]: RgbTuple): string {
  return (
    '#' +
    [r, g, b]
      .map((channel) => clamp(Math.round(channel), 0, 255).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

/**
 * Convertit une couleur hexadécimale en un tableau RGB.
 * @param hex - Chaîne de couleur hexadécimale (par exemple, "#FFFFFF", "#FFF" ou "FFFFFF").
 * @returns Un tableau contenant les valeurs RGB [rouge, vert, bleu].
 */
export function hexToRgb(hex: string): [number, number, number] {
  const normalized = normalizeHex(hex);
  if (!normalized) {
    return [0, 0, 0];
  }
  return [
    parseInt(normalized.slice(0, 2), 16),
    parseInt(normalized.slice(2, 4), 16),
    parseInt(normalized.slice(4, 6), 16),
  ];
}

/**
 * Détermine la couleur de texte contrastante (clair ou foncé) en fonction de la couleur d'arrière-plan fournie.
 * @param color - Chaîne de couleur hexadécimale (par exemple, "#000000").
 * @returns 'light' ou 'dark' selon le contraste de la couleur.
 */
export function getColorContrast(color?: string | null): 'light' | 'dark' {
  if (!color) {
    return 'light';
  }
  const colorRgb = parseColorToRgb(color) ?? hexToRgb(color);
  const yiq = (colorRgb[0] * 299 + colorRgb[1] * 587 + colorRgb[2] * 114) / 1000;
  return yiq >= 160 ? 'dark' : 'light';
}

/**
 * Éclaircit une couleur donnée (hex, rgb/rgba ou hsl/hsla).
 * @param color - Chaîne de couleur (par exemple, "#808080").
 * @param amount - Pourcentage d'éclaircissement (par défaut 10).
 * @param alpha - Valeur alpha (opacité) (par défaut 1).
 * @returns Chaîne de couleur au format HSL/HSLA.
 */
export function lightenColor(color: string, amount = 10, alpha = 1): string {
  const rgb = parseColorToRgb(color);
  if (!rgb) {
    return color;
  }
  const [h, s, l] = rgbToHsl(rgb);
  const nextH = Math.round(h);
  const nextS = Math.round(s);
  const nextL = Math.round(clamp(l + amount, 0, 100));
  const clampedAlpha = clamp(alpha, 0, 1);

  if (clampedAlpha < 1) {
    return `hsla(${nextH}, ${nextS}%, ${nextL}%, ${clampedAlpha})`;
  }
  return `hsl(${nextH}, ${nextS}%, ${nextL}%)`;
}

/**
 * Récupère la palette de couleurs à utiliser dans les graphiques ECharts.
 * @returns Un tableau de chaînes de couleurs.
 */
export function getGraphColorPalette(): string[] {
  return [
    getCssVariable('--color-dataviz-1'),
    getCssVariable('--color-dataviz-2'),
    getCssVariable('--color-dataviz-3'),
    getCssVariable('--color-dataviz-4'),
    getCssVariable('--color-dataviz-5'),
    getCssVariable('--color-dataviz-6'),
  ];
}

/**
 * Suit les alias `var(--token)` jusqu’à la valeur concrète (hex, rgb, etc.).
 */
export function resolveCssVariableValue(variable: string): string {
  if (typeof document === 'undefined') {
    return '';
  }

  const seen = new Set<string>();
  let current = variable.startsWith('--') ? variable : `--${variable}`;

  while (!seen.has(current)) {
    seen.add(current);
    const raw = getCssVariable(current);
    const nested = raw.match(/^var\(\s*(--[^,\s)]+)/);
    if (nested) {
      current = nested[1];
      continue;
    }
    return raw;
  }

  return '';
}

/**
 * Résout un token CSS couleur vers un hex en majuscules, y compris via les alias.
 */
export function resolveCssColorToHex(variable: string): string {
  const value = resolveCssVariableValue(variable);
  const rgb = parseColorToRgb(value);
  return rgb ? rgbToHex(rgb) : value;
}
