import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Users, Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../shared/components/ui/Card.jsx';
import { Avatar, AvatarFallback } from '../../../shared/components/ui/Avatar.jsx';
import { Skeleton } from '../../../shared/components/ui/Skeleton.jsx';

const initials = (name = '') => name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();

const FamilyOverview = ({ members, isLoading }) => (
  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.3 }}>
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Family</CardTitle>
        <Link to="/family" className="text-xs text-primary font-medium hover:underline">Manage</Link>
      </CardHeader>
      <CardContent>
        {isLoading && <Skeleton className="h-10 w-full" />}

        {!isLoading && members.length === 0 && (
          <Link
            to="/family"
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
          >
            <Plus className="h-4 w-4" /> Add a family member
          </Link>
        )}

        {!isLoading && members.length > 0 && (
          <div className="flex items-center -space-x-2">
            {members.slice(0, 6).map((m) => (
              <Avatar key={m._id} className="border-2 border-card">
                <AvatarFallback className="text-xs bg-primary/10 text-primary">{initials(m.name)}</AvatarFallback>
              </Avatar>
            ))}
            {members.length > 6 && (
              <div className="h-10 w-10 rounded-full border-2 border-card bg-muted flex items-center justify-center text-xs font-medium text-muted-foreground">
                +{members.length - 6}
              </div>
            )}
            <Link
              to="/family"
              className="h-10 w-10 rounded-full border-2 border-dashed border-border flex items-center justify-center ml-3 hover:border-primary hover:text-primary text-muted-foreground transition-colors"
            >
              <Plus className="h-4 w-4" />
            </Link>
          </div>
        )}
      </CardContent>
    </Card>
  </motion.div>
);

export default FamilyOverview;
