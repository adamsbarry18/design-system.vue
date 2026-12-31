import { afterEach, describe, expect, it } from 'vitest';
import { getColorContrast, hexToRgb, lightenColor, resolveCssColorToHex } from '../Color';

describe('utils/Color', () => {
  afterEach(() => {
    document.documentElement.removeAttribute('style');
  });

  it('converts 3-digit and 6-digit hex strings to RGB tuples', () => {
    expect(hexToRgb('#ffffff')).toEqual([255, 255, 255]);
    expect(hexToRgb('#000')).toEqual([0, 0, 0]);
    expect(hexToRgb('0369a1')).toEqual([3, 105, 161]);
    expect(hexToRgb('invalid')).toEqual([0, 0, 0]);
  });

  it('determines readable foreground contrast polarity', () => {
    expect(getColorContrast('#ffffff')).toBe('dark');
    expect(getColorContrast('#000000')).toBe('light');
    expect(getColorContrast('rgb(250, 250, 250)')).toBe('dark');
    expect(getColorContrast(null)).toBe('light');
  });

  it('lightens colors in pure TypeScript without tinycolor2', () => {
    expect(lightenColor('#000000', 50)).toBe('hsl(0, 0%, 50%)');
    expect(lightenColor('#000000', 50, 0.5)).toBe('hsla(0, 0%, 50%, 0.5)');
    expect(lightenColor('rgb(0, 0, 0)', 20)).toBe('hsl(0, 0%, 20%)');
    expect(lightenColor('not-a-color', 10)).toBe('not-a-color');
  });

  it('resolves CSS custom property aliases to uppercase hex', () => {
    document.documentElement.style.setProperty('--base-blue', '#0369a1');
    document.documentElement.style.setProperty('--alias-blue', 'var(--base-blue)');
    document.documentElement.style.setProperty('--rgb-green', 'rgb(4, 120, 87)');

    expect(resolveCssColorToHex('--alias-blue')).toBe('#0369A1');
    expect(resolveCssColorToHex('--rgb-green')).toBe('#047857');
  });
});
