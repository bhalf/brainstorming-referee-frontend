export type Locale = 'de' | 'en';

export interface FormCopy {
  required: string;
  optional: string;
  search: string;
  noMatches: string;
  selectPlaceholder: string;
  none: string;
  addTag: string;
  remove: string;
  selectDate: string;
  // Common field labels reused across forms.
  country: string;
  languages: string;
  email: string;
  save: string;
  cancel: string;
}

const COPY: Record<Locale, FormCopy> = {
  de: {
    required: 'Pflichtfeld',
    optional: 'Optional',
    search: 'Suchen…',
    noMatches: 'Keine Treffer',
    selectPlaceholder: 'Auswählen…',
    none: '—',
    addTag: 'Hinzufügen und Enter drücken…',
    remove: 'Entfernen',
    selectDate: 'Datum auswählen',
    country: 'Land',
    languages: 'Sprachen',
    email: 'E-Mail',
    save: 'Speichern',
    cancel: 'Abbrechen',
  },
  en: {
    required: 'Required',
    optional: 'Optional',
    search: 'Search…',
    noMatches: 'No matches',
    selectPlaceholder: 'Select…',
    none: '—',
    addTag: 'Add and press Enter…',
    remove: 'Remove',
    selectDate: 'Select a date',
    country: 'Country',
    languages: 'Languages',
    email: 'Email',
    save: 'Save',
    cancel: 'Cancel',
  },
};

export function formCopy(locale: Locale): FormCopy {
  return COPY[locale];
}
