import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Pill, CalendarClock, FileWarning, ShieldAlert, Users, ChevronRight, CheckCircle2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../shared/components/ui/Card.jsx';
import { Skeleton } from '../../../shared/components/ui/Skeleton.jsx';

const TYPE_ICON = {
  medicine: Pill,
  appointment: CalendarClock,
  document: FileWarning,
  emergency: ShieldAlert,
  family: Users,
};

const TYPE_COLOR = {
  medicine: 'text-warning bg-warning/10',
  appointment: 'text-primary bg-primary/10',
  document: 'text-muted-foreground bg-secondary',
  emergency: 'text-destructive bg-destructive/10',
  family: 'text-primary bg-primary/10',
};

// The dashboard's central "what do I need to do" panel — every line is
// derived from real data (see useDashboardData.js's attentionItems), never
// an invented or AI-generated suggestion. Labeled plainly as "Needs
// Attention," not "AI Suggestions," because it isn't AI — it's rules anyone
// could read in one sentence.
const NeedsAttentionCard = ({ items, isLoading }) => (
  <Card>
    <CardHeader className="pb-3">
      <CardTitle className="text-base">Needs attention</CardTitle>
    </CardHeader>
    <CardContent className="space-y-1">
      {isLoading && (
        <>
          <Skeleton className="h-12 w-full mb-2" />
          <Skeleton className="h-12 w-full mb-2" />
        </>
      )}

      {!isLoading && items.length === 0 && (
        <div className="flex items-center gap-3 py-4">
          <div className="h-9 w-9 rounded-full bg-success/10 flex items-center justify-center shrink-0">
            <CheckCircle2 className="h-4.5 w-4.5 text-success" />
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">You're all caught up</p>
            <p className="text-xs text-muted-foreground">Nothing needs your attention right now.</p>
          </div>
        </div>
      )}

      {!isLoading && items.map((item, i) => {
        const Icon = TYPE_ICON[item.type];
        return (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.25, delay: i * 0.04 }}
          >
            <Link
              to={item.to}
              className="flex items-center gap-3 rounded-md px-2 py-2.5 -mx-2 hover:bg-accent transition-colors group"
            >
              <div className={`h-9 w-9 rounded-full flex items-center justify-center shrink-0 ${TYPE_COLOR[item.type]}`}>
                <Icon className="h-4 w-4" />
              </div>
              <p className="text-sm text-foreground flex-1">{item.text}</p>
              <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-0.5 transition-transform shrink-0" />
            </Link>
          </motion.div>
        );
      })}
    </CardContent>
  </Card>
);

export default NeedsAttentionCard;
