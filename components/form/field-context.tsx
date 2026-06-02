'use client';

import { createContext, useContext, useId } from 'react';

export interface FieldContextValue {
  controlId: string;
  helperId: string;
  errorId: string;
  required: boolean;
  invalid: boolean;
}

const FieldContext = createContext<FieldContextValue | null>(null);

export function FieldProvider({
  value,
  children,
}: {
  value: FieldContextValue;
  children: React.ReactNode;
}) {
  return <FieldContext.Provider value={value}>{children}</FieldContext.Provider>;
}

/**
 * Returns aria props a control should spread so it is wired to its FormField's
 * label, helper and inline error. Safe to call outside a FormField (returns a
 * standalone id and no aria-describedby), so every primitive also works alone.
 */
export function useFieldControl(props: {
  id?: string;
  describedBy?: string;
  invalid?: boolean;
  required?: boolean;
}) {
  const ctx = useContext(FieldContext);
  const fallbackId = useId();

  const controlId = props.id ?? ctx?.controlId ?? fallbackId;
  const required = props.required ?? ctx?.required ?? false;
  const invalid = props.invalid ?? ctx?.invalid ?? false;

  const describedBy = [props.describedBy, ctx?.helperId, ctx?.invalid ? ctx?.errorId : undefined]
    .filter(Boolean)
    .join(' ')
    .trim();

  return {
    id: controlId,
    'aria-describedby': describedBy || undefined,
    'aria-invalid': invalid || undefined,
    'aria-required': required || undefined,
  } as const;
}

export function useFieldIds() {
  const base = useId();
  return {
    controlId: `${base}-control`,
    helperId: `${base}-helper`,
    errorId: `${base}-error`,
  };
}
