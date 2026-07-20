import { motion } from 'framer-motion';
import { Card, CardContent } from '../../../shared/components/ui/Card.jsx';

// Tailwind's JIT compiler only picks up classes that appear as complete,
// literal strings in source — `bg-${accent}/10` would silently produce no
// CSS. This lookup map keeps every class string static and scannable.
const ACCENT_STYLES = {
  primary: { icon: 'text-primary', bg: 'bg-primary/10' },
  success: { icon: 'text-success', bg: 'bg-success/10' },
  warning: { icon: 'text-warning', bg: 'bg-warning/10' },
  destructive: { icon: 'text-destructive', bg: 'bg-destructive/10' },
};

const StatCard = ({ icon: Icon, label, value, sublabel, delay = 0, accent = 'primary' }) => {
  const styles = ACCENT_STYLES[accent] || ACCENT_STYLES.primary;
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
    >
      <Card className="hover:shadow-soft-lg transition-shadow">
        <CardContent className="p-5 flex items-start justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="text-2xl font-semibold mt-1 text-foreground">{value}</p>
            {sublabel && <p className="text-xs text-muted-foreground mt-1">{sublabel}</p>}
          </div>
          {Icon && (
            <div className={`h-10 w-10 rounded-lg ${styles.bg} flex items-center justify-center shrink-0`}>
              <Icon className={`h-5 w-5 ${styles.icon}`} />
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default StatCard;
