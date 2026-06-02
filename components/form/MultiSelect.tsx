'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useFieldControl } from './field-context';
import { filterOptions, nextEnabledIndex, type ChoiceOption } from './filter';
import { cx, optionBase, popoverBase, triggerBase } from './styles';

export interface MultiSelectProps {
  id?: string;
  options: ChoiceOption[];
  /** Selected values (e.g. an array of language codes). */
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  disabled?: boolean;
  invalid?: boolean;
  required?: boolean;
  className?: string;
}

/** Searchable multi-select rendering selected items as removable chips. */
export function MultiSelect({
  id,
  options,
  value,
  onChange,
  placeholder = 'Select…',
  searchPlaceholder = 'Search…',
  emptyText = 'No matches',
  disabled,
  invalid,
  required,
  className,
}: MultiSelectProps) {
  const field = useFieldControl({ id, invalid, required });
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = `${field.id}-listbox`;

  const filtered = useMemo(() => filterOptions(options, query), [options, query]);
  const selectedSet = useMemo(() => new Set(value), [value]);
  const selectedOptions = options.filter((o) => selectedSet.has(o.value));

  function close() {
    setOpen(false);
    setQuery('');
  }

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) close();
    }
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  function toggle(val: string) {
    if (selectedSet.has(val)) onChange(value.filter((v) => v !== val));
    else onChange([...value, val]);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (!open && (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      setOpen(true);
      return;
    }
    if (!open) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => nextEnabledIndex(filtered, i, 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => nextEnabledIndex(filtered, i, -1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const opt = filtered[active];
      if (opt && !opt.disabled) toggle(opt.value);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      close();
    }
  }

  return (
    <div ref={rootRef} className={cx('relative', className)}>
      <button
        type="button"
        disabled={disabled}
        className={cx(triggerBase, 'flex-wrap')}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => {
          if (disabled) return;
          if (open) close();
          else setOpen(true);
        }}
        onKeyDown={onKeyDown}
        {...field}
      >
        {selectedOptions.length === 0 ? (
          <span className="flex-1 text-[var(--text-tertiary)]">{placeholder}</span>
        ) : (
          <span className="flex flex-1 flex-wrap gap-1">
            {selectedOptions.map((opt) => (
              <span
                key={opt.value}
                className="inline-flex items-center gap-1 rounded-md bg-[var(--bg-glass-hover)] px-2 py-0.5 text-xs"
              >
                {opt.label}
                <span
                  role="button"
                  tabIndex={-1}
                  aria-label={`Remove ${opt.label}`}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    toggle(opt.value);
                  }}
                  className="cursor-pointer text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
                >
                  ✕
                </span>
              </span>
            ))}
          </span>
        )}
        <span aria-hidden="true" className="text-[var(--text-tertiary)]">
          ▾
        </span>
      </button>

      {open && (
        <div className={popoverBase}>
          <div className="px-2 pb-1">
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
              }}
              onKeyDown={onKeyDown}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="input-glass min-h-[40px]"
            />
          </div>
          <ul role="listbox" aria-multiselectable="true" id={listId}>
            {filtered.length === 0 && (
              <li className="px-3 py-2 text-sm text-[var(--text-tertiary)]">{emptyText}</li>
            )}
            {filtered.map((opt, i) => {
              const checked = selectedSet.has(opt.value);
              return (
                <li
                  key={opt.value}
                  role="option"
                  aria-selected={checked}
                  aria-disabled={opt.disabled || undefined}
                  onMouseEnter={() => setActive(i)}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    if (!opt.disabled) toggle(opt.value);
                  }}
                  className={cx(optionBase, i === active && 'bg-[var(--bg-glass-hover)]')}
                >
                  <span aria-hidden="true" className="w-4">
                    {checked ? '✓' : ''}
                  </span>
                  <span className="flex-1">{opt.label}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
