import { scorePassword, strengthLabel } from '../../../shared/utils/passwordStrength.js';
import { Check, X } from 'lucide-react';

const BAR_COLOR = { success: 'bg-success', warning: 'bg-warning', destructive: 'bg-destructive' };
const TEXT_COLOR = { success: 'text-success', warning: 'text-warning', destructive: 'text-destructive' };

const PasswordStrengthMeter = ({ password }) => {
  if (!password) return null;
  const { score, max, results } = scorePassword(password);
  const { label, color } = strengthLabel(score, max);

  return (
    <div className="mt-2">
      <div className="flex gap-1 mb-1.5">
        {Array.from({ length: max }).map((_, i) => (
          <div key={i} className={`h-1 flex-1 rounded-full ${i < score ? BAR_COLOR[color] : 'bg-secondary'}`} />
        ))}
      </div>
      <p className={`text-xs font-medium ${TEXT_COLOR[color]}`}>{label}</p>
      <ul className="mt-1.5 space-y-0.5">
        {results.map((r) => (
          <li key={r.label} className="flex items-center gap-1.5 text-xs text-muted-foreground">
            {r.passed ? <Check className="h-3 w-3 text-success" /> : <X className="h-3 w-3 text-muted-foreground" />}
            {r.label}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default PasswordStrengthMeter;
