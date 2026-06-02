import type { ChoiceOption } from '@/components/form/filter';

export interface Language {
  /** ISO-639-1 code, lowercase. */
  code: string;
  de: string;
  en: string;
}

/** Surfaced first (Swiss national languages + English). */
export const PRIORITY_LANGUAGE_CODES = ['de', 'fr', 'it', 'en'] as const;

export const LANGUAGES: Language[] = [
  { code: 'de', de: 'Deutsch', en: 'German' },
  { code: 'fr', de: 'Französisch', en: 'French' },
  { code: 'it', de: 'Italienisch', en: 'Italian' },
  { code: 'en', de: 'Englisch', en: 'English' },
  { code: 'rm', de: 'Rätoromanisch', en: 'Romansh' },
  { code: 'es', de: 'Spanisch', en: 'Spanish' },
  { code: 'pt', de: 'Portugiesisch', en: 'Portuguese' },
  { code: 'nl', de: 'Niederländisch', en: 'Dutch' },
  { code: 'pl', de: 'Polnisch', en: 'Polish' },
  { code: 'ru', de: 'Russisch', en: 'Russian' },
  { code: 'uk', de: 'Ukrainisch', en: 'Ukrainian' },
  { code: 'cs', de: 'Tschechisch', en: 'Czech' },
  { code: 'sk', de: 'Slowakisch', en: 'Slovak' },
  { code: 'sl', de: 'Slowenisch', en: 'Slovenian' },
  { code: 'hr', de: 'Kroatisch', en: 'Croatian' },
  { code: 'sr', de: 'Serbisch', en: 'Serbian' },
  { code: 'hu', de: 'Ungarisch', en: 'Hungarian' },
  { code: 'ro', de: 'Rumänisch', en: 'Romanian' },
  { code: 'bg', de: 'Bulgarisch', en: 'Bulgarian' },
  { code: 'el', de: 'Griechisch', en: 'Greek' },
  { code: 'tr', de: 'Türkisch', en: 'Turkish' },
  { code: 'sv', de: 'Schwedisch', en: 'Swedish' },
  { code: 'no', de: 'Norwegisch', en: 'Norwegian' },
  { code: 'da', de: 'Dänisch', en: 'Danish' },
  { code: 'fi', de: 'Finnisch', en: 'Finnish' },
  { code: 'ar', de: 'Arabisch', en: 'Arabic' },
  { code: 'he', de: 'Hebräisch', en: 'Hebrew' },
  { code: 'fa', de: 'Persisch', en: 'Persian' },
  { code: 'hi', de: 'Hindi', en: 'Hindi' },
  { code: 'zh', de: 'Chinesisch', en: 'Chinese' },
  { code: 'ja', de: 'Japanisch', en: 'Japanese' },
  { code: 'ko', de: 'Koreanisch', en: 'Korean' },
  { code: 'th', de: 'Thailändisch', en: 'Thai' },
  { code: 'vi', de: 'Vietnamesisch', en: 'Vietnamese' },
];

const BY_CODE = new Map(LANGUAGES.map((l) => [l.code, l]));

export function languageName(code: string, locale: 'de' | 'en'): string {
  return BY_CODE.get(code)?.[locale] ?? code;
}

/**
 * MultiSelect options: priority languages first (declared order), then the
 * rest alphabetically by active locale name. `value` is the ISO-639-1 code.
 */
export function languageOptions(locale: 'de' | 'en'): ChoiceOption[] {
  const priority = PRIORITY_LANGUAGE_CODES.map((code) => BY_CODE.get(code)).filter(
    (l): l is Language => Boolean(l),
  );
  const prioritySet = new Set<string>(PRIORITY_LANGUAGE_CODES);
  const rest = LANGUAGES.filter((l) => !prioritySet.has(l.code)).sort((a, b) =>
    a[locale].localeCompare(b[locale], locale),
  );
  return [...priority, ...rest].map((l) => ({
    value: l.code,
    label: l[locale],
    keywords: `${l.code} ${l.de} ${l.en}`,
  }));
}
