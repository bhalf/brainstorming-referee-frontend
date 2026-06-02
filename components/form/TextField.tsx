'use client';

import { forwardRef } from 'react';
import { useFieldControl } from './field-context';
import { controlBase, cx } from './styles';

export interface TextFieldProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'id'> {
  id?: string;
  invalid?: boolean;
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  ({ className, id, invalid, required, ...props }, ref) => {
    const field = useFieldControl({ id, invalid, required: required ?? undefined });
    return (
      <input ref={ref} type="text" className={cx(controlBase, className)} {...field} {...props} />
    );
  },
);
TextField.displayName = 'TextField';
