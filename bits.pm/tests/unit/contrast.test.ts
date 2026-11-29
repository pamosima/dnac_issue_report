import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contrastRatio } from '../../src/lib/contrast';

const css = readFileSync(new URL('../../src/styles/global.css', import.meta.url), 'utf8');

function tokens(selector: string): Record<string, string> {
  const pattern = new RegExp(`${selector.replace(/[[\]'.]/g, '\\$&')} \\{([^}]*)\\}`, 'g');
  const found: Record<string, string> = {};
  for (const block of css.matchAll(pattern)) {
    for (const m of (block[1] ?? '').matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})/g)) {
      found[m[1]!] = m[2]!;
    }
  }
  if (Object.keys(found).length === 0) throw new Error(`Token block not found: ${selector}`);
  return found;
}

const themes = {
  dark: tokens(':root'),
  light: { ...tokens(':root'), ...tokens(":root[data-theme='light']") },
};

describe.each(Object.entries(themes))('%s theme contrast (WCAG AA)', (_name, t) => {
  const text = (fg: string, bg: string) => contrastRatio(t[fg]!, t[bg]!);

  it.each([
    ['c-fg', 'c-canvas'],
    ['c-fg-2', 'c-canvas'],
    ['c-muted', 'c-canvas'],
    ['c-accent', 'c-canvas'],
    ['c-fg', 'c-surface'],
    ['c-fg-2', 'c-surface'],
    ['c-muted', 'c-surface'],
    ['c-accent', 'c-surface'],
    ['c-on-accent', 'c-accent'],
  ])('%s on %s has at least 4.5:1', (fg, bg) => {
    expect(text(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });

  it.each(['c-canvas', 'c-surface'])('control borders have at least 3:1 on %s', (bg) => {
    expect(text('c-control', bg)).toBeGreaterThanOrEqual(3);
  });

  it.each(['c-canvas', 'c-surface'])('syntax token colours have at least 4.5:1 on %s', (bg) => {
    for (const token of ['tok-warm', 'tok-violet', 'tok-red']) {
      expect(text(token, bg)).toBeGreaterThanOrEqual(4.5);
    }
  });
});
