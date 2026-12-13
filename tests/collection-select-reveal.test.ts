import { describe, expect, it } from 'vitest';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { compile } from 'tailwindcss';
import { checkBox, checkButton, selectVisibility } from '@/components/collection/classes';

const entry = resolve(__dirname, '..', 'src/app/tailwind.css');
const require = createRequire(import.meta.url);
const compiler = () => readFile(entry, 'utf8').then(css => compile(css, {
  base: dirname(entry),
  async loadStylesheet(id, base) {
    const path = id.startsWith('.') ? resolve(base, id) : require.resolve(id);
    return { path, base: dirname(path), content: await readFile(path, 'utf8') };
  },
}));

const classes = ['opacity-0', 'group-hover/row:opacity-100', 'group-focus-visible/row:opacity-100', 'group-hover/head:opacity-100', 'group-has-focus-visible/head:opacity-100', 'max-desktop:opacity-100', 'pointer-coarse:opacity-100'];

describe('widoczność pola zaznaczania — CSS z Tailwinda', () => {
  it('każda klasa osobno generuje regułę', async () => {
    const empty = (await compiler()).build([]);
    for (const c of classes) expect((await compiler()).build([c]), c).not.toBe(empty);
  }, 30_000);

  it('reguły celują w właściwe elementy i media', async () => {
    const css = (await compiler()).build(classes);
    // oba selektory :hover w bloku @media (hover: hover) (Tailwind łączy je w jeden blok)
    const start = css.indexOf('@media (hover: hover)');
    expect(start).toBeGreaterThanOrEqual(0);
    const rest = css.slice(start + 1);
    const next = rest.indexOf('@media');
    const hoverBlock = next < 0 ? css.slice(start) : css.slice(start, start + 1 + next);
    expect(hoverBlock).toContain(':where(.group\\/row):hover');
    expect(hoverBlock).toContain(':where(.group\\/head):hover');
    expect(css).toContain(':where(.group\\/row):focus-visible');
    expect(css).not.toMatch(/:where\(\.group\\\/row\):focus-within/);
    expect(css).toContain(':where(.group\\/head):has(:focus-visible)');
    expect(css).toContain('@media (width < 761px)');
    expect(css).toContain('@media (pointer: coarse)');
    expect(css).not.toContain('any-pointer');
  }, 30_000);
});

describe('checkBox — klasy widoczności', () => {
  it('bez drugiego argumentu bez opacity', () => {
    expect(checkBox(true)).not.toContain('opacity');
    expect(checkBox(false)).not.toContain('opacity');
  });
  it('wiersz i nagłówek ukryte bez zaznaczenia', () => {
    const row = checkBox(false, 'row'), head = checkBox(false, 'head');
    for (const c of ['opacity-0', 'group-hover/row:opacity-100', 'group-focus-visible/row:opacity-100', 'max-desktop:opacity-100', 'pointer-coarse:opacity-100']) expect(row).toContain(c);
    for (const c of ['opacity-0', 'group-hover/head:opacity-100', 'group-has-focus-visible/head:opacity-100', 'max-desktop:opacity-100', 'pointer-coarse:opacity-100']) expect(head).toContain(c);
    for (const s of [row, head]) { expect(s).not.toContain('transition-opacity'); expect(s).not.toContain('any-pointer'); }
  });
});

describe('klasy zgodne z main', () => {
  it('checkButton identyczny jak na main', () => {
    expect(checkButton).toBe('m-0 inline-flex min-h-0 items-center border-0 py-0 font-sans transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 bg-transparent font-normal size-4 justify-center rounded-xs px-0');
  });
  it('checkBox bez widoczności identyczny jak na main', () => {
    expect(checkBox(true)).toBe('inline-flex size-3.5 shrink-0 items-center justify-center rounded-xs border border-accent bg-accent text-on-accent');
    expect(checkBox(false)).toBe('inline-flex size-3.5 shrink-0 items-center justify-center rounded-xs border border-border-strong bg-transparent text-transparent');
  });
});

describe('selectVisibility', () => {
  it('przy zaznaczeniu brak ukrywania (brak opacity-0)', () => {
    expect(selectVisibility(true, 'row')).toBeUndefined();
    expect(selectVisibility(true, 'head')).toBeUndefined();
    expect(checkBox(false, selectVisibility(true, 'row'))).not.toContain('opacity-0');
    expect(checkBox(false, selectVisibility(true, 'head'))).not.toContain('opacity-0');
  });
  it('bez zaznaczenia zwraca rodzaj', () => {
    expect(selectVisibility(false, 'row')).toBe('row');
    expect(selectVisibility(false, 'head')).toBe('head');
  });
});
