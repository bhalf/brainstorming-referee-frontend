'use client';

import { forwardRef } from 'react';
import { useFieldControl } from './field-context';
import { cx } from './styles';

export interface TextareaProps
  extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'> {
  id?: string;
  invalid?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, id, invalid, required, rows = 4, ...props }, ref) => {
    const field = useFieldControl({ id, invalid, required: required ?? undefined });
    return (
      <textarea
        ref={ref}
        rows={rows}
        className={cx('input-glass min-h-[88px] resize-y', 'disabled:opacity-50', className)}
        {...field}
        {...props}
      />
    );
  },
);
Textarea.displayName = 'Textarea';
