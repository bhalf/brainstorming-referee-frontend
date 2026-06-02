import { describe, expect, it } from 'vitest';
import { filterOptions, nextEnabledIndex, type ChoiceOption } from '@/components/form/filter';
import {
  addDays,
  addMonths,
  isSameDay,
  monthGrid,
  parseISODate,
  toISODate,
} from '@/components/form/date';
import { countryOptions, countryName, PRIORITY_COUNTRY_CODES } from '@/lib/i18n/countries';
import { languageOptions, languageName, PRIORITY_LANGUAGE_CODES } from '@/lib/i18n/languages';
import { formCopy } from '@/lib/i18n/form-copy';

const OPTS: ChoiceOption[] = [
  { value: 'a', label: 'Zürich', keywords: 'CH' },
  { value: 'b', label: 'Genève', keywords: 'GE' },
  { value: 'c', label: 'Bern', disabled: true },
];

describe('filterOptions', () => {
  it('returns all options for an empty query', () => {
    expect(filterOptions(OPTS, '  ')).toHaveLength(3);
  });

  it('is diacritic-insensitive', () => {
    expect(filterOptions(OPTS, 'geneve').map((o) => o.value)).toEqual(['b']);
    expect(filterOptions(OPTS, 'zurich').map((o) => o.value)).toEqual(['a']);
  });

  it('matches keywords', () => {
    expect(filterOptions(OPTS, 'ch').map((o) => o.value)).toEqual(['a']);
  });
});

describe('nextEnabledIndex', () => {
  it('skips disabled options and wraps', () => {
    expect(nextEnabledIndex(OPTS, 0, 1)).toBe(1);
    expect(nextEnabledIndex(OPTS, 1, 1)).toBe(0); // skips disabled c, wraps to a
    expect(nextEnabledIndex(OPTS, 0, -1)).toBe(1); // wraps backward skipping c
  });
});

describe('date helpers', () => {
  it('round-trips ISO dates', () => {
    const d = parseISODate('2026-06-02');
    expect(d).not.toBeNull();
    expect(toISODate(d!)).toBe('2026-06-02');
  });

  it('rejects malformed input', () => {
    expect(parseISODate('not-a-date')).toBeNull();
    expect(parseISODate(null)).toBeNull();
  });

  it('adds days and months', () => {
    expect(toISODate(addDays(parseISODate('2026-01-31')!, 1))).toBe('2026-02-01');
    expect(toISODate(addMonths(parseISODate('2026-01-15')!, 1))).toBe('2026-02-01');
  });

  it('builds a full 6x7 monday-first grid', () => {
    const grid = monthGrid(parseISODate('2026-06-02')!);
    expect(grid).toHaveLength(42);
    expect(grid[0].getDay()).toBe(1); // Monday
    expect(isSameDay(grid[0], grid[0])).toBe(true);
  });
});

describe('country data', () => {
  it('surfaces priority countries first in order', () => {
    const codes = countryOptions('en')
      .slice(0, PRIORITY_COUNTRY_CODES.length)
      .map((o) => o.value);
    expect(codes).toEqual([...PRIORITY_COUNTRY_CODES]);
  });

  it('sorts the remainder alphabetically by locale', () => {
    const rest = countryOptions('en').slice(PRIORITY_COUNTRY_CODES.length);
    const labels = rest.map((o) => o.label);
    expect(labels).toEqual([...labels].sort((a, b) => a.localeCompare(b, 'en')));
  });

  it('localizes names', () => {
    expect(countryName('CH', 'de')).toBe('Schweiz');
    expect(countryName('CH', 'en')).toBe('Switzerland');
  });
});

describe('language data', () => {
  it('surfaces priority languages first in order', () => {
    const codes = languageOptions('de')
      .slice(0, PRIORITY_LANGUAGE_CODES.length)
      .map((o) => o.value);
    expect(codes).toEqual([...PRIORITY_LANGUAGE_CODES]);
  });

  it('localizes names', () => {
    expect(languageName('fr', 'de')).toBe('Französisch');
    expect(languageName('fr', 'en')).toBe('French');
  });
});

describe('form copy', () => {
  it('provides DE and EN strings', () => {
    expect(formCopy('de').country).toBe('Land');
    expect(formCopy('en').country).toBe('Country');
  });
});
