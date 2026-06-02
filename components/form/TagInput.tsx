'use client';

import { useRef, useState } from 'react';
import { useFieldControl } from './field-context';
import { cx } from './styles';

export interface TagInputProps {
  id?: string;
  /** Free-text tags. Generalizes the old TaxonomyMultiselect. */
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  /** Optional suggestions surfaced as a datalist. */
  suggestions?: string[];
  disabled?: boolean;
  invalid?: boolean;
  required?: boolean;
  className?: string;
}

/** Free-text tag entry: type a value, press Enter or comma to add; Backspace
 * on an empty field removes the last tag. */
export function TagInput({
  id,
  value,
  onChange,
  placeholder = 'Add and press Enter…',
  suggestions,
  disabled,
  invalid,
  required,
  className,
}: TagInputProps) {
  const field = useFieldControl({ id, invalid, required });
  const [draft, setDraft] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = suggestions?.length ? `${field.id}-suggestions` : undefined;

  function addTag(raw: string) {
    const tag = raw.trim();
    if (!tag || value.includes(tag)) return;
    onChange([...value, tag]);
    setDraft('');
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(draft);
    } else if (e.key === 'Backspace' && draft === '' && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  }

  return (
    <div
      className={cx(
        'input-glass min-h-[48px] md:min-h-[44px] flex flex-wrap items-center gap-1.5',
        disabled && 'opacity-50',
        className,
      )}
      onClick={() => inputRef.current?.focus()}
    >
      {value.map((tag) => (
        <span
          key={tag}
          className="inline-flex items-center gap-1 rounded-md bg-[var(--bg-glass-hover)] px-2 py-0.5 text-xs"
        >
          {tag}
          <button
            type="button"
            aria-label={`Remove ${tag}`}
            disabled={disabled}
            onClick={() => onChange(value.filter((t) => t !== tag))}
            className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
          >
            ✕
          </button>
        </span>
      ))}
      <input
        ref={inputRef}
        type="text"
        value={draft}
        disabled={disabled}
        list={listId}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKeyDown}
        onBlur={() => addTag(draft)}
        placeholder={value.length === 0 ? placeholder : ''}
        className="flex-1 min-w-[8ch] bg-transparent outline-none text-sm placeholder:text-[var(--text-tertiary)]"
        {...field}
      />
      {listId && (
        <datalist id={listId}>
          {suggestions?.map((s) => <option key={s} value={s} />)}
        </datalist>
      )}
    </div>
  );
}
