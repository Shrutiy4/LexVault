import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Upload, Search, Users, Download } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../shared/components/ui/Card.jsx';

const ACTIONS = [
  { to: '/upload', icon: Upload, label: 'Upload Document' },
  { to: '/documents', icon: Search, label: 'Search Records' },
  { to: '/family', icon: Users, label: 'Add Family Member' },
];

const QuickActions = () => (
  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.1 }}>
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Quick Actions</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-3 gap-2">
        {ACTIONS.map(({ to, icon: Icon, label }) => (
          <Link
            key={to}
            to={to}
            className="flex flex-col items-center justify-center gap-2 rounded-lg border border-border p-4 text-center hover:border-primary hover:bg-accent transition-colors"
          >
            <Icon className="h-5 w-5 text-primary" />
            <span className="text-xs font-medium text-foreground leading-tight">{label}</span>
          </Link>
        ))}
      </CardContent>
    </Card>
  </motion.div>
);

export default QuickActions;
