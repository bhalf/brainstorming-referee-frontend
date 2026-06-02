'use client';

import { useEffect, useRef, useState } from 'react';
import { useFieldControl } from './field-context';
import {
  addDays,
  addMonths,
  formatDisplay,
  isSameDay,
  monthGrid,
  parseISODate,
  toISODate,
} from './date';
import { cx, popoverBase, triggerBase } from './styles';

export interface DatePickerProps {
  id?: string;
  /** ISO date string `YYYY-MM-DD` or null. */
  value: string | null;
  onChange: (value: string | null) => void;
  locale?: 'de' | 'en';
  placeholder?: string;
  disabled?: boolean;
  invalid?: boolean;
  required?: boolean;
  className?: string;
}

const WEEKDAYS: Record<'de' | 'en', string[]> = {
  de: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'],
  en: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
};

/** Accessible popover calendar that replaces native `type="date"`. */
export function DatePicker({
  id,
  value,
  onChange,
  locale = 'en',
  placeholder = 'Select a date',
  disabled,
  invalid,
  required,
  className,
}: DatePickerProps) {
  const field = useFieldControl({ id, invalid, required });
  const [open, setOpen] = useState(false);
  const selected = parseISODate(value);
  const [focusDay, setFocusDay] = useState<Date>(selected ?? new Date());
  const [viewMonth, setViewMonth] = useState<Date>(selected ?? new Date());
  const rootRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  useEffect(() => {
    if (open) {
      const base = selected ?? new Date();
      setFocusDay(base);
      setViewMonth(base);
      requestAnimationFrame(() => gridRef.current?.focus());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function pick(d: Date) {
    onChange(toISODate(d));
    setOpen(false);
  }

  function onGridKeyDown(e: React.KeyboardEvent) {
    let next: Date | null = null;
    if (e.key === 'ArrowRight') next = addDays(focusDay, 1);
    else if (e.key === 'ArrowLeft') next = addDays(focusDay, -1);
    else if (e.key === 'ArrowDown') next = addDays(focusDay, 7);
    else if (e.key === 'ArrowUp') next = addDays(focusDay, -7);
    else if (e.key === 'PageDown') next = addMonths(focusDay, 1);
    else if (e.key === 'PageUp') next = addMonths(focusDay, -1);
    else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      pick(focusDay);
      return;
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      return;
    }
    if (next) {
      e.preventDefault();
      setFocusDay(next);
      setViewMonth(new Date(next.getFullYear(), next.getMonth(), 1));
    }
  }

  const grid = monthGrid(viewMonth);
  const monthLabel = viewMonth.toLocaleDateString(locale === 'de' ? 'de-CH' : 'en-GB', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div ref={rootRef} className={cx('relative', className)}>
      <button
        type="button"
        disabled={disabled}
        className={triggerBase}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => !disabled && setOpen((o) => !o)}
        {...field}
      >
        <span className={cx('flex-1', !selected && 'text-[var(--text-tertiary)]')}>
          {selected ? formatDisplay(selected, locale) : placeholder}
        </span>
        <span aria-hidden="true" className="text-[var(--text-tertiary)]">
          📅
        </span>
      </button>

      {open && (
        <div className={cx(popoverBase, 'p-3 w-72')} role="dialog" aria-label={monthLabel}>
          <div className="mb-2 flex items-center justify-between">
            <button
              type="button"
              aria-label="Previous month"
              className="btn-glass px-2 py-1"
              onClick={() => setViewMonth((m) => addMonths(m, -1))}
            >
              ‹
            </button>
            <span className="text-sm font-medium">{monthLabel}</span>
            <button
              type="button"
              aria-label="Next month"
              className="btn-glass px-2 py-1"
              onClick={() => setViewMonth((m) => addMonths(m, 1))}
            >
              ›
            </button>
          </div>

          <div className="grid grid-cols-7 gap-0.5 text-center text-xs text-[var(--text-tertiary)]">
            {WEEKDAYS[locale].map((w) => (
              <div key={w} className="py-1">
                {w}
              </div>
            ))}
          </div>

          <div
            ref={gridRef}
            role="grid"
            tabIndex={0}
            aria-label={monthLabel}
            onKeyDown={onGridKeyDown}
            className="grid grid-cols-7 gap-0.5 outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-blue)] rounded"
          >
            {grid.map((d) => {
              const inMonth = d.getMonth() === viewMonth.getMonth();
              const isSelected = selected ? isSameDay(d, selected) : false;
              const isFocus = isSameDay(d, focusDay);
              return (
                <button
                  key={toISODate(d)}
                  type="button"
                  role="gridcell"
                  tabIndex={-1}
                  aria-selected={isSelected}
                  onClick={() => pick(d)}
                  className={cx(
                    'h-9 rounded text-sm',
                    !inMonth && 'text-[var(--text-tertiary)]',
                    isFocus && 'ring-1 ring-[var(--accent-blue-light)]',
                    isSelected
                      ? 'bg-[var(--accent-blue)] text-white'
                      : 'hover:bg-[var(--bg-glass-hover)]',
                  )}
                >
                  {d.getDate()}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
