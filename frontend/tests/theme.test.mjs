import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const bootstrap = html.match(/<script>([\s\S]*?)<\/script>/)[1];
for (const { stored, dark, blocked, expected } of [
  { stored: null, dark: false, expected: 'light' },
  { stored: null, dark: true, expected: 'dark' },
  { stored: 'light', dark: true, expected: 'light' },
  { stored: 'dark', dark: false, expected: 'dark' },
  { stored: 'invalid', dark: true, expected: 'dark' },
  { blocked: true, dark: true, expected: 'dark' },
]) {
  test(`theme before React: ${JSON.stringify({ stored, dark, blocked })}`, () => {
    const dataset = {};
    runInNewContext(bootstrap, {
      document: { documentElement: { dataset } },
      localStorage: { getItem() { if (blocked) throw new Error('Storage denied'); return stored; } },
      window: { matchMedia: () => ({ matches: dark }) },
    });
    assert.equal(dataset.theme, expected);
    assert.equal(dataset.themeTransition, undefined, 'Initial paint must not animate');
  });
}

const css = readFileSync(new URL('../src/styles/theme.css', import.meta.url), 'utf8');
const tokens = block => Object.fromEntries([...block.matchAll(/(--[\w-]+):\s*(#[\da-f]+);/gi)].map(([, name, hex]) => [name, hex]));
const light = tokens(css.split(":root[data-theme='dark']")[0]);
const dark = { ...light, ...tokens(css.split(":root[data-theme='dark']")[1]) };
function luminance(hex) {
  let value = hex.slice(1);
  if (value.length === 3) value = value.split('').map(c => c + c).join('');
  const rgb = [0, 2, 4].map(i => parseInt(value.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
  return rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722;
}
for (const [name, palette] of Object.entries({ light, dark })) {
  test(`${name}: readable text, controls and semantic feedback (WCAG AA)`, () => {
    const pairs = [
      ...['background', 'surface', 'surface-raised', 'surface-muted', 'surface-hover', 'auth-art'].flatMap(bg => ['text', 'text-secondary', 'text-muted'].map(fg => [fg, bg])),
      ['on-primary', 'primary'], ['on-primary', 'primary-hover'],
      ['primary', 'surface'], ['primary', 'surface-muted'],
      ['success', 'success-surface'], ['error', 'error-surface'],
      ['warning', 'warning-surface'], ['info', 'info-surface'],
      ['sidebar-text', 'sidebar'], ['sidebar-muted', 'sidebar'],
      ['avatar-text', 'avatar'], ['on-solid', 'danger-button'], ['on-solid', 'warning-button'],
    ];
    for (const [fg, bg] of pairs) {
      const a = luminance(palette[`--color-${fg}`]), b = luminance(palette[`--color-${bg}`]);
      const ratio = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
      assert.ok(ratio >= 4.5, `${fg} on ${bg}: ${ratio.toFixed(2)}:1`);
    }
  });
}
