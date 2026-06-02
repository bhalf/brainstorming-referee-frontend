'use client';

import { forwardRef } from 'react';
import { useFieldControl } from './field-context';
import { cx } from './styles';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps
  extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'id' | 'children'> {
  id?: string;
  invalid?: boolean;
  options: SelectOption[];
  /** Optional empty/placeholder row rendered first with an empty value. */
  placeholder?: string;
}

/**
 * Styled native select for a short, fixed set of options. Replaces raw
 * `<select>` usage; for searchable or large lists use Combobox instead.
 */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, id, invalid, required, options, placeholder, ...props }, ref) => {
    const field = useFieldControl({ id, invalid, required: required ?? undefined });
    return (
      <select
        ref={ref}
        className={cx('select-glass min-h-[48px] md:min-h-[44px]', className)}
        {...field}
        {...props}
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} disabled={opt.disabled}>
            {opt.label}
          </option>
        ))}
      </select>
    );
  },
);
Select.displayName = 'Select';
