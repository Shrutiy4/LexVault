import { motion } from 'framer-motion';
import { Shield, ShieldCheck, PhoneCall, Trash2, Droplet } from 'lucide-react';
import { Card, CardContent } from '../../../shared/components/ui/Card.jsx';
import { Badge } from '../../../shared/components/ui/Badge.jsx';
import { Avatar, AvatarFallback } from '../../../shared/components/ui/Avatar.jsx';

const initials = (name = '') => name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();

const FamilyMemberCard = ({ member, onToggleEmergencyContact, onDelete, delay = 0 }) => (
  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, delay }}>
    <Card className="hover:shadow-soft-lg transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarFallback className="bg-primary/10 text-primary">{initials(member.name)}</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-semibold text-foreground">{member.name}</p>
              <p className="text-xs text-muted-foreground">{member.relation}</p>
            </div>
          </div>
          <button onClick={() => onDelete(member._id)} className="text-muted-foreground hover:text-destructive">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-1.5 mt-3 flex-wrap">
          {member.bloodGroup && (
            <Badge variant="outline"><Droplet className="h-3 w-3 mr-1" />{member.bloodGroup}</Badge>
          )}
          <Badge variant={member.permissions === 'caregiverAccess' ? 'success' : 'secondary'}>
            {member.permissions === 'caregiverAccess'
              ? <ShieldCheck className="h-3 w-3 mr-1" />
              : <Shield className="h-3 w-3 mr-1" />}
            {member.permissions === 'caregiverAccess' ? 'Caregiver Access' : 'View Only'}
          </Badge>
        </div>

        <button
          onClick={() => onToggleEmergencyContact(member)}
          className={`flex items-center gap-1.5 mt-3 text-xs font-medium ${
            member.isEmergencyContact ? 'text-success' : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          <PhoneCall className="h-3.5 w-3.5" />
          {member.isEmergencyContact ? 'Marked as emergency contact' : 'Mark as emergency contact'}
        </button>
      </CardContent>
    </Card>
  </motion.div>
);

export default FamilyMemberCard;
