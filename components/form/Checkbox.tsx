'use client';

import { forwardRef } from 'react';
import { useFieldControl } from './field-context';
import { cx } from './styles';

export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'id' | 'type'> {
  id?: string;
  /** Outcome-phrased label, e.g. "Send the welcome email on activation". */
  label: React.ReactNode;
  invalid?: boolean;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, id, label, invalid, ...props }, ref) => {
    const field = useFieldControl({ id, invalid });
    return (
      <label
        htmlFor={field.id}
        className={cx(
          'flex items-center gap-3 min-h-[48px] md:min-h-[44px] cursor-pointer select-none',
          className,
        )}
      >
        <input
          ref={ref}
          type="checkbox"
          className="h-5 w-5 accent-[var(--accent-blue)] cursor-pointer"
          {...field}
          {...props}
        />
        <span className="text-sm text-[var(--text-primary)]">{label}</span>
      </label>
    );
  },
);
Checkbox.displayName = 'Checkbox';
