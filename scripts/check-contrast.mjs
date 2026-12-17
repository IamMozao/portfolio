#!/usr/bin/env node
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../src/styles/_themes.scss', import.meta.url), 'utf8');

const themes = {};
for (const [, name, body] of source.matchAll(/\$([\w-]+): \(([\s\S]*?)\);/g)) {
  themes[name] = Object.fromEntries(
    [...body.matchAll(/([\w-]+): (#[0-9a-f]{6})/gi)].map(([, key, value]) => [key, value]),
  );
}

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((index) => {
    const channel = parseInt(hex.slice(index, index + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const ratio = (a, b) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};

const PAIRS = [
  ['fg', 'ide-main', 4.5, 'editor text'],
  ['fg', 'ide-20', 4.5, 'panel and tab text'],
  ['fg', 'ide-30', 4.5, 'activity bar'],
  ['ide-minus-80', 'ide-40', 4.5, 'menu bar'],
  ['ide-minus-80', 'ide-minus-10', 4.5, 'search box'],
  ['ide-minus-60', 'ide-main', 4.5, 'muted text'],
  ['ide-minus-60', 'ide-20', 4.5, 'muted terminal text'],
  ['ide-minus-70', 'ide-10', 4.5, 'year rail'],
  ['accent', 'ide-main', 4.5, 'links and highlights'],
  ['accent', 'ide-20', 4.5, 'terminal prompt'],
  ['accent-contrast', 'accent', 4.5, 'skip link, selected items'],
  ['success', 'ide-20', 4.5, 'terminal success'],
  ['warning', 'ide-20', 4.5, 'terminal warning'],
  ['danger', 'ide-20', 4.5, 'terminal error'],
  ...['keyword', 'type', 'class', 'class-name', 'function', 'property', 'string', 'number', 'comment', 'syntax'].map(
    (token) => [`code-${token}`, 'ide-main', 4.5, `code ${token}`],
  ),
  ['ide-minus-40', 'ide-main', 3, 'tile and control outlines (non-text)'],
];

const technologies = readFileSync(new URL('../src/app/data/content/technologies.content.ts', import.meta.url), 'utf8');
const TECH_COLORS = [...technologies.matchAll(/color: '(#[0-9a-f]{6})'/gi)].map(([, hex]) => hex);

const inkShares = Object.fromEntries(
  [...source.matchAll(/\$([\w-]+): \(([\s\S]*?)\);/g)].map(([, name, body]) => [
    name,
    Number(/tech-ink: (\d+)%/.exec(body)?.[1] ?? 0) / 100,
  ]),
);

const mix = (color, ink, share) =>
  `#${[1, 3, 5]
    .map((index) => {
      const value =
        parseInt(color.slice(index, index + 2), 16) * (1 - share) + parseInt(ink.slice(index, index + 2), 16) * share;
      return Math.round(value).toString(16).padStart(2, '0');
    })
    .join('')}`;

let failures = 0;
for (const [theme, palette] of Object.entries(themes)) {
  const rows = PAIRS.map(([fg, bg, min, usage]) => {
    const value = ratio(palette[fg], palette[bg]);
    const ok = value >= min;
    if (!ok) failures++;
    return `${ok ? '✓' : '✗'} ${value.toFixed(2).padStart(5)}:1  ${fg} on ${bg} (${usage}, needs ${min})`;
  });
  const share = inkShares[theme] ?? 0;
  const [worst] = TECH_COLORS.map((color) => ({
    color,
    value: ratio(mix(color, palette['fg'], share), palette['ide-main']),
  })).sort((a, b) => a.value - b.value);
  if (worst) {
    const ok = worst.value >= 3;
    if (!ok) failures++;
    rows.push(
      `${ok ? '✓' : '✗'} ${worst.value.toFixed(2).padStart(5)}:1  technology monograms, ${TECH_COLORS.length} brand colours with ${Math.round(share * 100)}% fg (worst ${worst.color}, needs 3)`,
    );
  }
  console.log(`\n${theme}\n${rows.join('\n')}`);
}
console.log(failures ? `\n${failures} pair(s) below WCAG AA` : '\nAll pairs meet WCAG AA');
process.exit(failures ? 1 : 0);
