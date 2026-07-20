import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../shared/components/ui/Card.jsx';
import { Skeleton } from '../../../shared/components/ui/Skeleton.jsx';

// Built from real document createdAt timestamps — no mocked activity feed.
const ActivityTimeline = ({ documents, isLoading }) => {
  const events = [...documents]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 6)
    .map((d) => ({
      id: d._id,
      text: `Uploaded "${d.title}"`,
      category: d.category,
      date: d.createdAt,
    }));

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.35 }}>
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Activity Timeline</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading && <Skeleton className="h-24 w-full" />}

          {!isLoading && events.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-6">No activity yet.</p>
          )}

          {!isLoading && events.length > 0 && (
            <ol className="relative border-l border-border ml-2 space-y-5">
              {events.map((e) => (
                <li key={e.id} className="ml-4">
                  <span className="absolute -left-[5px] mt-1.5 h-2.5 w-2.5 rounded-full bg-primary" />
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {new Date(e.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                  </div>
                  <p className="text-sm text-foreground mt-0.5">{e.text}</p>
                </li>
              ))}
            </ol>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default ActivityTimeline;
