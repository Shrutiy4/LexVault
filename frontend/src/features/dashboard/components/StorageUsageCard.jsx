import { motion } from 'framer-motion';
import { HardDrive } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../shared/components/ui/Card.jsx';
import { Progress } from '../../../shared/components/ui/Progress.jsx';

const StorageUsageCard = ({ usedMB, limitMB }) => {
  const pct = Math.min(100, Math.round((usedMB / limitMB) * 100));

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.2 }}>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-base">Storage Usage</CardTitle>
          <HardDrive className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-semibold text-foreground">{usedMB}</span>
            <span className="text-sm text-muted-foreground">MB of {limitMB} MB</span>
          </div>
          <Progress value={pct} className="mt-3" />
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default StorageUsageCard;
