import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Users } from 'lucide-react';
import { useFamily, useAddFamilyMember, useUpdateFamilyMember, useDeleteFamilyMember } from './hooks/useFamily.js';
import FamilyMemberCard from './components/FamilyMemberCard.jsx';
import { Card, CardContent } from '../../shared/components/ui/Card.jsx';
import { Button } from '../../shared/components/ui/Button.jsx';
import { Skeleton } from '../../shared/components/ui/Skeleton.jsx';
import SectionHeader from '../../shared/components/ui/SectionHeader.jsx';
import EmptyState from '../../shared/components/ui/EmptyState.jsx';

const inputClass =
  'w-full rounded-md border border-input bg-background px-3 py-2 text-sm ' +
  'focus:outline-none focus:ring-2 focus:ring-ring transition-colors';

const FamilyPage = () => {
  const { data: members = [], isLoading } = useFamily();
  const addMember = useAddFamilyMember();
  const updateMember = useUpdateFamilyMember();
  const deleteMember = useDeleteFamilyMember();

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', relation: '', dob: '', bloodGroup: '', permissions: 'viewOnly' });

  const submit = (e) => {
    e.preventDefault();
    addMember.mutate(form, {
      onSuccess: () => {
        setForm({ name: '', relation: '', dob: '', bloodGroup: '', permissions: 'viewOnly' });
        setShowForm(false);
      },
    });
  };

  const toggleEmergencyContact = (member) => {
    updateMember.mutate({ id: member._id, isEmergencyContact: !member.isEmergencyContact });
  };

  const remove = (id) => {
    if (confirm('Remove this family member? Their documents will remain but lose the association.')) {
      deleteMember.mutate(id);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <SectionHeader
        title="Family"
        description="Manage dependents and who has access to shared records."
        action={
          <Button onClick={() => setShowForm((v) => !v)}>
            <Plus className="h-4 w-4" /> {showForm ? 'Cancel' : 'Add Family Member'}
          </Button>
        }
        className="mb-6"
      />

      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
            <Card className="mb-6">
              <CardContent className="p-5">
                <form onSubmit={submit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input className={inputClass} placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                  <input className={inputClass} placeholder="Relation (e.g. Son, Mother)" value={form.relation} onChange={(e) => setForm({ ...form, relation: e.target.value })} required />
                  <input type="date" className={inputClass} value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} />
                  <select className={inputClass} value={form.bloodGroup} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}>
                    <option value="">Blood group (optional)</option>
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((b) => <option key={b} value={b}>{b}</option>)}
                  </select>
                  <select className={inputClass} value={form.permissions} onChange={(e) => setForm({ ...form, permissions: e.target.value })}>
                    <option value="viewOnly">View Only (default)</option>
                    <option value="caregiverAccess">Caregiver Access</option>
                  </select>
                  <Button type="submit" className="sm:col-span-2">Add Family Member</Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-36 w-full" />)}
        </div>
      )}

      {!isLoading && members.length === 0 && (
        <EmptyState
          icon={Users}
          title="No family members added yet"
          explainer="Add a spouse, parent, or child to track their documents and medicines under your login too — one account for the whole family, with permissions you control."
          actionLabel="Add your first family member"
          onAction={() => setShowForm(true)}
        />
      )}

      {!isLoading && members.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {members.map((m, i) => (
            <FamilyMemberCard key={m._id} member={m} onToggleEmergencyContact={toggleEmergencyContact} onDelete={remove} delay={i * 0.05} />
          ))}
        </div>
      )}
    </div>
  );
};

export default FamilyPage;
