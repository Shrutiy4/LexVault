import { forwardRef, useId } from 'react';
import { cn } from '../../lib/utils.js';

// One consistent, accessible input pattern for every form in the app —
// proper label/id association, helper text, and error state, instead of
// hand-rolled `<label>` + `<input className="...">` pairs scattered per page.
const FormField = forwardRef(
  ({ label, helperText, error, type = 'text', className, containerClassName, icon: Icon, as: Component = 'input', ...props }, ref) => {
    const generatedId = useId();
    const id = props.id || generatedId;

    return (
      <div className={cn('flex flex-col gap-1.5', containerClassName)}>
        {label && (
          <label htmlFor={id} className="text-sm font-medium text-foreground">
            {label}
          </label>
        )}
        <div className="relative">
          {Icon && <Icon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />}
          <Component
            ref={ref}
            id={id}
            type={Component === 'input' ? type : undefined}
            aria-invalid={!!error}
            aria-describedby={error ? `${id}-error` : helperText ? `${id}-helper` : undefined}
            className={cn(
              'w-full rounded-md border bg-background px-3 py-2.5 text-sm text-foreground transition-colors',
              'placeholder:text-muted-foreground',
              'focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent',
              Icon && 'pl-9',
              error ? 'border-destructive' : 'border-input',
              className
            )}
            {...props}
          />
        </div>
        {error && (
          <p id={`${id}-error`} className="text-xs text-destructive">{error}</p>
        )}
        {!error && helperText && (
          <p id={`${id}-helper`} className="text-xs text-muted-foreground">{helperText}</p>
        )}
      </div>
    );
  }
);
FormField.displayName = 'FormField';

export default FormField;
