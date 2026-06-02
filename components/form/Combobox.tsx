'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useFieldControl } from './field-context';
import { filterOptions, nextEnabledIndex, type ChoiceOption } from './filter';
import { cx, optionBase, popoverBase, triggerBase } from './styles';

export interface ComboboxProps {
  id?: string;
  options: ChoiceOption[];
  value: string | null;
  onChange: (value: string | null) => void;
  placeholder?: string;
  /** Text shown for the search input when open. */
  searchPlaceholder?: string;
  emptyText?: string;
  disabled?: boolean;
  invalid?: boolean;
  required?: boolean;
  className?: string;
}

/**
 * Searchable single-select. value is the option's `value` (e.g. a country
 * code); the visible label is looked up from `options`. Full keyboard support:
 * arrows to move, Enter to select, Escape to close.
 */
export function Combobox({
  id,
  options,
  value,
  onChange,
  placeholder = '—',
  searchPlaceholder = 'Search…',
  emptyText = 'No matches',
  disabled,
  invalid,
  required,
  className,
}: ComboboxProps) {
  const field = useFieldControl({ id, invalid, required });
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = `${field.id}-listbox`;

  const filtered = useMemo(() => filterOptions(options, query), [options, query]);
  const selected = options.find((o) => o.value === value) ?? null;

  useEffect(() => {
    if (open) {
      setActive(filtered.findIndex((o) => o.value === value) >= 0
        ? filtered.findIndex((o) => o.value === value)
        : 0);
      inputRef.current?.focus();
    } else {
      setQuery('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  function commit(index: number) {
    const opt = filtered[index];
    if (!opt || opt.disabled) return;
    onChange(opt.value);
    setOpen(false);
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
      commit(active);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
    }
  }

  return (
    <div ref={rootRef} className={cx('relative', className)}>
      <button
        type="button"
        disabled={disabled}
        className={triggerBase}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => !disabled && setOpen((o) => !o)}
        onKeyDown={onKeyDown}
        {...field}
      >
        <span className={cx('flex-1 truncate', !selected && 'text-[var(--text-tertiary)]')}>
          {selected ? selected.label : placeholder}
        </span>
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
          <ul role="listbox" id={listId} aria-activedescendant={`${listId}-${active}`}>
            {filtered.length === 0 && (
              <li className="px-3 py-2 text-sm text-[var(--text-tertiary)]">{emptyText}</li>
            )}
            {filtered.map((opt, i) => (
              <li
                key={opt.value}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={opt.value === value}
                aria-disabled={opt.disabled || undefined}
                onMouseEnter={() => setActive(i)}
                onMouseDown={(e) => {
                  e.preventDefault();
                  commit(i);
                }}
                className={cx(optionBase, i === active && 'bg-[var(--bg-glass-hover)]')}
              >
                <span className="flex-1">{opt.label}</span>
                {opt.value === value && <span aria-hidden="true">✓</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
