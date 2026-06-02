export interface ChoiceOption {
  value: string;
  label: string;
  /** Optional extra searchable text, e.g. an ISO code. */
  keywords?: string;
  disabled?: boolean;
}

// Combining diacritical marks (U+0300–U+036F); built via constructor so the
// source stays ASCII and avoids no-misleading-character-class.
const DIACRITICS = new RegExp('[\\u0300-\\u036f]', 'g');

function normalize(s: string): string {
  return s.toLowerCase().normalize('NFD').replace(DIACRITICS, '');
}

/**
 * Diacritic-insensitive substring filter over label + keywords. Pure so it can
 * be unit-tested without a DOM.
 */
export function filterOptions<T extends ChoiceOption>(options: T[], query: string): T[] {
  const q = normalize(query.trim());
  if (!q) return options;
  return options.filter((opt) => {
    const haystack = normalize(`${opt.label} ${opt.keywords ?? ''}`);
    return haystack.includes(q);
  });
}

/** Index of the next enabled option for keyboard navigation, wrapping around. */
export function nextEnabledIndex<T extends ChoiceOption>(
  options: T[],
  current: number,
  direction: 1 | -1,
): number {
  if (options.length === 0) return -1;
  let i = current;
  for (let step = 0; step < options.length; step++) {
    i = (i + direction + options.length) % options.length;
    if (!options[i]?.disabled) return i;
  }
  return current;
}
