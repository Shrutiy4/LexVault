import { motion } from 'framer-motion';
import { Pill, Check, X, Clock, AlertTriangle } from 'lucide-react';
import { Card, CardContent } from '../../../shared/components/ui/Card.jsx';
import { Badge } from '../../../shared/components/ui/Badge.jsx';
import { Button } from '../../../shared/components/ui/Button.jsx';

const isExpiringSoon = (expiryDate) => {
  if (!expiryDate) return false;
  const days = (new Date(expiryDate) - new Date()) / (1000 * 60 * 60 * 24);
  return days > 0 && days < 7;
};

const MedicineCard = ({ medicine, onLogDose, delay = 0 }) => {
  const expiring = isExpiringSoon(medicine.expiryDate);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, delay }}>
      <Card className={expiring ? 'border-warning/40' : ''}>
        <CardContent className="p-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                <Pill className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">{medicine.name}</p>
                <p className="text-xs text-muted-foreground">{medicine.dosage} — {medicine.frequency}</p>
              </div>
            </div>
            {!medicine.active && <Badge variant="secondary">Inactive</Badge>}
          </div>

          {medicine.scheduleTimes?.length > 0 && (
            <div className="flex items-center gap-1.5 mt-3 text-xs text-muted-foreground">
              <Clock className="h-3.5 w-3.5" /> {medicine.scheduleTimes.join(', ')}
            </div>
          )}

          {expiring && (
            <div className="flex items-center gap-1.5 mt-2 text-xs text-warning">
              <AlertTriangle className="h-3.5 w-3.5" /> Expires {new Date(medicine.expiryDate).toLocaleDateString()}
            </div>
          )}

          <div className="flex gap-2 mt-4">
            <Button size="sm" variant="outline" className="flex-1" onClick={() => onLogDose(medicine._id, 'taken')}>
              <Check className="h-3.5 w-3.5" /> Taken
            </Button>
            <Button size="sm" variant="ghost" className="flex-1 text-destructive hover:text-destructive" onClick={() => onLogDose(medicine._id, 'missed')}>
              <X className="h-3.5 w-3.5" /> Missed
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default MedicineCard;
