import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { QRCodeSVG } from 'qrcode.react';
import { Plus, X, QrCode } from 'lucide-react';
import api from '../../api/axios.js';
import MedicalIdCard from './components/MedicalIdCard.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../../shared/components/ui/Card.jsx';
import { Button } from '../../shared/components/ui/Button.jsx';
import { Skeleton } from '../../shared/components/ui/Skeleton.jsx';
import SectionHeader from '../../shared/components/ui/SectionHeader.jsx';

const inputClass =
  'w-full rounded-md border border-input bg-background px-3 py-2 text-sm ' +
  'focus:outline-none focus:ring-2 focus:ring-ring transition-colors';

const EmergencyProfilePage = () => {
  const [profile, setProfile] = useState(null);
  const [allergyInput, setAllergyInput] = useState('');
  const [contactForm, setContactForm] = useState({ name: '', relation: '', phone: '' });
  const [shareUrl, setShareUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = () => api.get('/emergency/profile').then((res) => setProfile(res.data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const save = async (updates) => {
    setSaving(true);
    try {
      const res = await api.put('/emergency/profile', updates);
      setProfile((p) => ({ ...p, ...res.data }));
      toast.success('Emergency profile updated');
    } catch {
      toast.error('Could not save changes');
    } finally {
      setSaving(false);
    }
  };

  const addAllergy = () => {
    if (!allergyInput.trim()) return;
    const updated = [...(profile.allergies || []), allergyInput.trim()];
    setAllergyInput('');
    save({ allergies: updated });
  };

  const removeAllergy = (i) => {
    const updated = profile.allergies.filter((_, idx) => idx !== i);
    save({ allergies: updated });
  };

  const addContact = () => {
    if (!contactForm.name || !contactForm.phone) return toast.error('Name and phone are required');
    const updated = [...(profile.emergencyContacts || []), contactForm];
    setContactForm({ name: '', relation: '', phone: '' });
    save({ emergencyContacts: updated });
  };

  const removeContact = (i) => {
    const updated = profile.emergencyContacts.filter((_, idx) => idx !== i);
    save({ emergencyContacts: updated });
  };

  const generateQr = async () => {
    const res = await api.post('/emergency/share', { hours: 24 * 365 });
    setShareUrl(res.data.shareUrl);
  };

  if (loading) return <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8"><Skeleton className="h-64 w-full" /></div>;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <SectionHeader
        title="Emergency & Medical ID"
        description="Blood group, allergies, and emergency contacts — shareable by QR code without a login."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-base">Blood Group & Organ Donor</CardTitle></CardHeader>
            <CardContent className="flex items-center gap-4">
              <div className="flex-1">
                <label className="text-xs text-muted-foreground">Blood Group</label>
                <select
                  className={inputClass}
                  value={profile.bloodGroup || ''}
                  onChange={(e) => save({ bloodGroup: e.target.value })}
                >
                  <option value="">Not set</option>
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
              <label className="flex items-center gap-2 text-sm mt-4">
                <input type="checkbox" checked={!!profile.organDonor} onChange={(e) => save({ organDonor: e.target.checked })} />
                Organ Donor
              </label>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-base">Allergies</CardTitle></CardHeader>
            <CardContent>
              <div className="flex gap-2 mb-3">
                <input
                  className={inputClass}
                  placeholder="e.g. Penicillin"
                  value={allergyInput}
                  onChange={(e) => setAllergyInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addAllergy())}
                />
                <Button type="button" size="icon" onClick={addAllergy}><Plus className="h-4 w-4" /></Button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(profile.allergies || []).map((a, i) => (
                  <span key={i} className="flex items-center gap-1 text-xs font-medium bg-destructive/10 text-destructive rounded-full pl-2.5 pr-1 py-0.5">
                    {a}
                    <button onClick={() => removeAllergy(i)}><X className="h-3 w-3" /></button>
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-base">Emergency Contacts</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-2 mb-3">
                <input className={inputClass} placeholder="Name" value={contactForm.name} onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })} />
                <input className={inputClass} placeholder="Relation" value={contactForm.relation} onChange={(e) => setContactForm({ ...contactForm, relation: e.target.value })} />
                <input className={inputClass} placeholder="Phone" value={contactForm.phone} onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })} />
              </div>
              <Button type="button" variant="outline" size="sm" onClick={addContact}><Plus className="h-3.5 w-3.5" /> Add Contact</Button>

              <ul className="mt-3 space-y-1.5">
                {(profile.emergencyContacts || []).map((c, i) => (
                  <li key={i} className="flex items-center justify-between text-sm bg-secondary/50 rounded-md px-3 py-2">
                    <span>{c.name} {c.relation && `(${c.relation})`} — {c.phone}</span>
                    <button onClick={() => removeContact(i)} className="text-muted-foreground hover:text-destructive"><X className="h-3.5 w-3.5" /></button>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <MedicalIdCard profile={profile} />
          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><QrCode className="h-4 w-4" /> Share Medical ID</CardTitle></CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-3">
                Generate a QR code that lets a doctor or first responder view this card without logging in.
              </p>
              <Button type="button" variant="outline" onClick={generateQr}>Generate QR Code</Button>
              {shareUrl && (
                <div className="mt-4 flex flex-col items-center gap-2 p-4 bg-secondary/40 rounded-lg">
                  <QRCodeSVG value={shareUrl} size={140} />
                  <input readOnly value={shareUrl} onClick={(e) => e.target.select()} className={inputClass + ' text-center'} />
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default EmergencyProfilePage;
