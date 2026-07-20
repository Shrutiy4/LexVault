import { motion } from 'framer-motion';
import { Stethoscope, MapPin, Trash2 } from 'lucide-react';
import { Badge } from '../../../shared/components/ui/Badge.jsx';

const STATUS_VARIANT = { Scheduled: 'default', Completed: 'success', Cancelled: 'destructive' };

const AppointmentRow = ({ appt, onStatusChange, onDelete }) => (
  <motion.div
    initial={{ opacity: 0, x: -8 }}
    animate={{ opacity: 1, x: 0 }}
    className="flex items-center justify-between rounded-md border border-border px-4 py-3 hover:bg-accent/50 transition-colors"
  >
    <div className="flex items-center gap-3 min-w-0">
      <div className="h-9 w-9 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
        <Stethoscope className="h-4 w-4 text-primary" />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-medium text-foreground truncate">Dr. {appt.doctorName}</p>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>{new Date(appt.date).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
          {appt.hospital && <span className="flex items-center gap-0.5"><MapPin className="h-3 w-3" />{appt.hospital}</span>}
        </div>
      </div>
    </div>
    <div className="flex items-center gap-2 shrink-0">
      <Badge variant="secondary">{appt.type}</Badge>
      <select
        className="text-xs rounded-md border border-input bg-background px-2 py-1"
        value={appt.status}
        onChange={(e) => onStatusChange(appt._id, e.target.value)}
      >
        {['Scheduled', 'Completed', 'Cancelled'].map((s) => <option key={s} value={s}>{s}</option>)}
      </select>
      <button onClick={() => onDelete(appt._id)} className="text-muted-foreground hover:text-destructive">
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  </motion.div>
);

export default AppointmentRow;
