import { forwardRef } from 'react';

interface FormFieldProps {
  label: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function FormField({ label, children, className }: FormFieldProps) {
  return (
    <div className={['flex flex-col gap-1.5', className].filter(Boolean).join(' ')}>
      <label className="text-sm font-medium text-[var(--text-secondary)]">{label}</label>
      {children}
    </div>
  );
}

export const FormInput = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={['input-glass', className].filter(Boolean).join(' ')}
      {...props}
    />
  ),
);
FormInput.displayName = 'FormInput';

export const FormSelect = forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, children, ...props }, ref) => (
    <select
      ref={ref}
      className={['select-glass', className].filter(Boolean).join(' ')}
      {...props}
    >
      {children}
    </select>
  ),
);
FormSelect.displayName = 'FormSelect';
