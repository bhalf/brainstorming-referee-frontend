import { describe, it, expect } from 'vitest';
// @ts-expect-error - plain ESM guard module, no type declarations needed.
import { findHardcodedLiterals } from '@/scripts/i18n/find-literals.mjs';

const texts = (src: string) =>
  findHardcodedLiterals(src, 'sample.tsx').map((l: { text: string }) => l.text);

describe('SWI-605 i18n guard', () => {
  it('flags hardcoded JSX text (DoD: fails on a hardcoded sample)', () => {
    const found = texts(`export const C = () => <h1>Welcome to the admin panel</h1>;`);
    expect(found).toContain('Welcome to the admin panel');
  });

  it('flags hardcoded user-facing attributes', () => {
    const found = texts(
      `export const C = () => <input placeholder="Search customers" title="Filter" />;`,
    );
    expect(found).toEqual(expect.arrayContaining(['Search customers', 'Filter']));
  });

  it('flags string literals used directly as JSX children', () => {
    expect(texts(`export const C = () => <span>{'Sneaky literal'}</span>;`)).toContain(
      'Sneaky literal',
    );
  });

  it('allows non-UI attributes like className, value, type', () => {
    const found = texts(
      `export const C = () => <button className="btn primary" type="submit" value="x" />;`,
    );
    expect(found).toEqual([]);
  });

  it('allows translated text via lookups', () => {
    const src = `export const C = ({ t }: any) => <h1>{t.welcome}</h1>;`;
    expect(texts(src)).toEqual([]);
  });

  it('does not flag literals inside logic such as comparisons or map keys', () => {
    const src = `export const C = ({ rows }: any) => (
      <ul>{rows.filter((r: any) => r.type === 'active').map((r: any) => <li key={r.id}>{r.name}</li>)}</ul>
    );`;
    expect(texts(src)).toEqual([]);
  });

  it('honors the // i18n-ignore escape hatch', () => {
    const src = `export const C = () => <code title="SHA256">x</code>; // i18n-ignore`;
    expect(texts(src)).toEqual([]);
  });
});
