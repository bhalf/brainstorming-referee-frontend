'use client';

import { useState } from 'react';
import {
  Checkbox,
  Combobox,
  DatePicker,
  FormField,
  MultiSelect,
  Select,
  Switch,
  TagInput,
  TextField,
  Textarea,
} from '@/components/form';
import { countryOptions } from '@/lib/i18n/countries';
import { languageOptions } from '@/lib/i18n/languages';
import { formCopy, type Locale } from '@/lib/i18n/form-copy';

export default function UiPrimitivesPage() {
  const [locale, setLocale] = useState<Locale>('en');
  const t = formCopy(locale);

  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [tier, setTier] = useState('');
  const [country, setCountry] = useState<string | null>('CH');
  const [languages, setLanguages] = useState<string[]>(['de', 'en']);
  const [tags, setTags] = useState<string[]>(['enterprise']);
  const [date, setDate] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);
  const [active, setActive] = useState(true);

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-semibold">Form primitives</h1>
        <Switch
          label={locale === 'de' ? 'Deutsch' : 'English'}
          checked={locale === 'de'}
          onCheckedChange={(c) => setLocale(c ? 'de' : 'en')}
        />
      </div>

      <div className="flex flex-col gap-5">
        <FormField label="Name" required helper="Promoted partner-wizard TextField.">
          <TextField value={name} onChange={(e) => setName(e.target.value)} />
        </FormField>

        <FormField label="Bio" helper="Shared Textarea.">
          <Textarea value={bio} onChange={(e) => setBio(e.target.value)} />
        </FormField>

        <FormField label="Tier" error={!tier ? 'Please choose a tier.' : undefined}>
          <Select
            value={tier}
            onChange={(e) => setTier(e.target.value)}
            placeholder={t.selectPlaceholder}
            options={[
              { value: 'sme', label: 'SME' },
              { value: 'enterprise', label: 'Enterprise' },
            ]}
          />
        </FormField>

        <FormField label={t.country} required>
          <Combobox
            options={countryOptions(locale)}
            value={country}
            onChange={setCountry}
            searchPlaceholder={t.search}
            emptyText={t.noMatches}
          />
        </FormField>

        <FormField label={t.languages}>
          <MultiSelect
            options={languageOptions(locale)}
            value={languages}
            onChange={setLanguages}
            placeholder={t.selectPlaceholder}
            searchPlaceholder={t.search}
            emptyText={t.noMatches}
          />
        </FormField>

        <FormField label="Tags">
          <TagInput value={tags} onChange={setTags} placeholder={t.addTag} />
        </FormField>

        <FormField label={t.selectDate}>
          <DatePicker value={date} onChange={setDate} locale={locale} placeholder={t.selectDate} />
        </FormField>

        <FormField label="Consent">
          <Checkbox
            label="Send the welcome email on activation"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
          />
        </FormField>

        <FormField label="Status">
          <Switch label="Account is active" checked={active} onCheckedChange={setActive} />
        </FormField>

        <pre className="mt-4 overflow-auto rounded-lg bg-[var(--bg-glass)] p-3 text-xs text-[var(--text-secondary)]">
          {JSON.stringify(
            { name, bio, tier, country, languages, tags, date, consent, active },
            null,
            2,
          )}
        </pre>
      </div>
    </div>
  );
}
