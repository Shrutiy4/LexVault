import { motion } from 'framer-motion';
import { HeartPulse } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../shared/components/ui/Card.jsx';
import { Progress } from '../../../shared/components/ui/Progress.jsx';

const HealthScoreCard = ({ score }) => {
  const tone = score >= 80 ? 'text-success' : score >= 50 ? 'text-warning' : 'text-destructive';

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.15 }}>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-base">Health Record Completeness</CardTitle>
          <HeartPulse className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline gap-2">
            <span className={`text-3xl font-semibold ${tone}`}>{score}</span>
            <span className="text-sm text-muted-foreground">/ 100</span>
          </div>
          <Progress value={score} className="mt-3" />
          <p className="text-xs text-muted-foreground mt-2">
            Based on core document categories covered and family profiles added.
          </p>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default HealthScoreCard;
