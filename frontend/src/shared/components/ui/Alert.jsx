import { forwardRef } from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { cn } from '../../lib/utils.js';

// Calm-by-design: even the "error" variant uses a soft, muted background
// rather than a harsh saturated red — matches the "reduce stress, not
// increase it" brief. Reserve the destructive variant for genuine failures.
const VARIANTS = {
  default: { wrap: 'bg-secondary/60 text-foreground border-transparent', icon: Info },
  destructive: { wrap: 'bg-destructive/8 text-destructive border-destructive/15', icon: AlertCircle },
  success: { wrap: 'bg-success/8 text-success border-success/15', icon: CheckCircle2 },
};

const Alert = forwardRef(({ className, variant = 'default', children, ...props }, ref) => {
  const { wrap, icon: Icon } = VARIANTS[variant] || VARIANTS.default;
  return (
    <div
      ref={ref}
      role="alert"
      className={cn('flex items-start gap-2.5 rounded-lg border px-4 py-3 text-sm', wrap, className)}
      {...props}
    >
      <Icon className="h-4 w-4 mt-0.5 shrink-0" />
      <div>{children}</div>
    </div>
  );
});
Alert.displayName = 'Alert';

export { Alert };
