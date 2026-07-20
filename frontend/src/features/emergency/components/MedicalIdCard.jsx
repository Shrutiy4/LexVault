import { Droplet, AlertTriangle, Heart, Phone } from 'lucide-react';
import { Card, CardContent } from '../../../shared/components/ui/Card.jsx';

// Shared visual — used both on the user's private Emergency page and on the
// public /emergency/:token page a paramedic sees after scanning the QR.
const MedicalIdCard = ({ profile }) => (
  <Card className="border-destructive/30 bg-destructive/5">
    <CardContent className="p-6">
      <div className="flex items-center gap-2 mb-4">
        <AlertTriangle className="h-5 w-5 text-destructive" />
        <h2 className="text-lg font-semibold text-foreground">Medical ID — {profile.name}</h2>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="flex items-center gap-2">
          <Droplet className="h-4 w-4 text-destructive shrink-0" />
          <div>
            <p className="text-xs text-muted-foreground">Blood Group</p>
            <p className="text-sm font-medium text-foreground">{profile.bloodGroup || 'Not set'}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Heart className="h-4 w-4 text-destructive shrink-0" />
          <div>
            <p className="text-xs text-muted-foreground">Organ Donor</p>
            <p className="text-sm font-medium text-foreground">{profile.organDonor ? 'Yes' : 'No'}</p>
          </div>
        </div>
      </div>

      <div className="mb-4">
        <p className="text-xs text-muted-foreground mb-1">Allergies</p>
        {profile.allergies?.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {profile.allergies.map((a, i) => (
              <span key={i} className="text-xs font-medium bg-destructive/10 text-destructive rounded-full px-2.5 py-0.5">
                {a}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">None recorded</p>
        )}
      </div>

      <div>
        <p className="text-xs text-muted-foreground mb-1.5">Emergency Contacts</p>
        {profile.emergencyContacts?.length > 0 ? (
          <ul className="space-y-1.5">
            {profile.emergencyContacts.map((c, i) => (
              <li key={i} className="flex items-center gap-2 text-sm">
                <Phone className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                <span className="font-medium text-foreground">{c.name}</span>
                {c.relation && <span className="text-muted-foreground">({c.relation})</span>}
                <a href={`tel:${c.phone}`} className="text-primary hover:underline ml-auto">{c.phone}</a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">None recorded</p>
        )}
      </div>
    </CardContent>
  </Card>
);

export default MedicalIdCard;
