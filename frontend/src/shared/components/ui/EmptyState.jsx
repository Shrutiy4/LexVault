import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Button } from './Button.jsx';

// Reusable across every module — an empty state's job is to educate, not
// just report absence of data. Pass a short `explainer` sentence and one
// clear `action` so the user always knows what to do next.
const EmptyState = ({ icon: Icon, title, explainer, actionLabel, onAction, actionTo, children }) => (
  <motion.div
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3 }}
    className="flex flex-col items-center justify-center text-center py-16 px-6"
  >
    {Icon && (
      <div className="h-14 w-14 rounded-2xl bg-accent flex items-center justify-center mb-4">
        <Icon className="h-6 w-6 text-primary" strokeWidth={1.75} />
      </div>
    )}
    <h3 className="text-base font-semibold text-foreground mb-1.5">{title}</h3>
    {explainer && <p className="text-sm text-muted-foreground max-w-sm mb-5 leading-relaxed">{explainer}</p>}
    {children}
    {actionLabel && actionTo && (
      <Button asChild>
        <Link to={actionTo}>{actionLabel}</Link>
      </Button>
    )}
    {actionLabel && !actionTo && <Button onClick={onAction}>{actionLabel}</Button>}
  </motion.div>
);

export default EmptyState;
