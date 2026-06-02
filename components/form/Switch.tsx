'use client';

import { useFieldControl } from './field-context';
import { cx } from './styles';

export interface SwitchProps {
  id?: string;
  /** Outcome-phrased label, e.g. "Account is active". */
  label: React.ReactNode;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
}

export function Switch({
  id,
  label,
  checked,
  onCheckedChange,
  disabled,
  className,
}: SwitchProps) {
  const field = useFieldControl({ id });
  return (
    <div className={cx('flex items-center gap-3 min-h-[48px] md:min-h-[44px]', className)}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${field.id}-label`}
        disabled={disabled}
        onClick={() => onCheckedChange(!checked)}
        className={cx(
          'relative h-6 w-11 shrink-0 rounded-full transition-colors outline-none',
          'focus-visible:ring-2 focus-visible:ring-[var(--accent-blue)]',
          checked ? 'bg-[var(--accent-blue)]' : 'bg-[var(--bg-glass-hover)]',
          disabled && 'opacity-50 cursor-not-allowed',
        )}
        {...field}
      >
        <span
          aria-hidden="true"
          className={cx(
            'absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform',
            checked && 'translate-x-5',
          )}
        />
      </button>
      <span id={`${field.id}-label`} className="text-sm text-[var(--text-primary)]">
        {label}
      </span>
    </div>
  );
}
