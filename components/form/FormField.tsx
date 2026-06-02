'use client';

import { FieldProvider, useFieldIds } from './field-context';

export interface FormFieldProps {
  label: React.ReactNode;
  /** Help text rendered below the control, wired via aria-describedby. */
  helper?: React.ReactNode;
  /** Inline error message. When set, the field is marked invalid. */
  error?: React.ReactNode;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}

/**
 * Shared field wrapper: label-above, optional helper slot, inline-error slot,
 * required marker. Provides id/aria wiring to the control via context so any
 * primitive placed inside is automatically described by its label/helper/error.
 */
export function FormField({
  label,
  helper,
  error,
  required = false,
  className,
  children,
}: FormFieldProps) {
  const ids = useFieldIds();
  const invalid = Boolean(error);

  return (
    <FieldProvider value={{ ...ids, required, invalid }}>
      <div className={['flex flex-col gap-1.5', className].filter(Boolean).join(' ')}>
        <label
          htmlFor={ids.controlId}
          className="text-sm font-medium text-[var(--text-secondary)]"
        >
          {label}
          {required && (
            <span aria-hidden="true" className="ml-1 text-[var(--accent-rose)]">
              *
            </span>
          )}
        </label>

        {children}

        {helper && !invalid && (
          <p id={ids.helperId} className="text-xs text-[var(--text-tertiary)]">
            {helper}
          </p>
        )}

        {invalid && (
          <p id={ids.errorId} role="alert" className="text-xs text-[var(--accent-rose)]">
            {error}
          </p>
        )}
      </div>
    </FieldProvider>
  );
}
