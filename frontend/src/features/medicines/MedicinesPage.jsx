import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Pill, TrendingUp } from 'lucide-react';
import { useMedicines, useMedicineStats, useAddMedicine, useLogDose } from './hooks/useMedicines.js';
import MedicineCard from './components/MedicineCard.jsx';
import { Card, CardContent } from '../../shared/components/ui/Card.jsx';
import { Button } from '../../shared/components/ui/Button.jsx';
import { Skeleton } from '../../shared/components/ui/Skeleton.jsx';
import SectionHeader from '../../shared/components/ui/SectionHeader.jsx';
import EmptyState from '../../shared/components/ui/EmptyState.jsx';

const inputClass =
  'w-full rounded-md border border-input bg-background px-3 py-2 text-sm ' +
  'focus:outline-none focus:ring-2 focus:ring-ring transition-colors';

const FREQUENCIES = ['Once daily', 'Twice daily', 'Three times daily', 'As needed', 'Weekly'];

const MedicinesPage = () => {
  const { data: medicines = [], isLoading } = useMedicines();
  const { data: stats } = useMedicineStats();
  const addMedicine = useAddMedicine();
  const logDose = useLogDose();

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: '', dosage: '', frequency: 'Once daily', startDate: '', expiryDate: '', scheduleTimes: '',
  });

  const submit = (e) => {
    e.preventDefault();
    addMedicine.mutate(
      { ...form, scheduleTimes: form.scheduleTimes.split(',').map((t) => t.trim()).filter(Boolean) },
      {
        onSuccess: () => {
          setForm({ name: '', dosage: '', frequency: 'Once daily', startDate: '', expiryDate: '', scheduleTimes: '' });
          setShowForm(false);
        },
      }
    );
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <SectionHeader
        title="Medicines"
        description="Dosage schedules, refill reminders, and adherence tracking in one place."
        action={
          <Button onClick={() => setShowForm((v) => !v)}>
            <Plus className="h-4 w-4" /> {showForm ? 'Cancel' : 'Add Medicine'}
          </Button>
        }
        className="mb-6"
      />

      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Active</p><p className="text-xl font-semibold">{stats.activeCount}</p></CardContent></Card>
          <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Expiring Soon</p><p className="text-xl font-semibold text-warning">{stats.expiringSoon}</p></CardContent></Card>
          <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Doses Logged</p><p className="text-xl font-semibold">{stats.totalDosesLogged}</p></CardContent></Card>
          <Card><CardContent className="p-4 flex items-center justify-between"><div><p className="text-xs text-muted-foreground">Adherence</p><p className="text-xl font-semibold">{stats.adherenceRate ?? '—'}{stats.adherenceRate != null && '%'}</p></div><TrendingUp className="h-4 w-4 text-success" /></CardContent></Card>
        </div>
      )}

      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
            <Card className="mb-6">
              <CardContent className="p-5">
                <form onSubmit={submit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input className={inputClass} placeholder="Medicine name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                  <input className={inputClass} placeholder="Dosage (e.g. 500mg)" value={form.dosage} onChange={(e) => setForm({ ...form, dosage: e.target.value })} required />
                  <select className={inputClass} value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })}>
                    {FREQUENCIES.map((f) => <option key={f} value={f}>{f}</option>)}
                  </select>
                  <input className={inputClass} placeholder="Schedule times, e.g. 08:00, 20:00" value={form.scheduleTimes} onChange={(e) => setForm({ ...form, scheduleTimes: e.target.value })} />
                  <div>
                    <label className="text-xs text-muted-foreground">Start Date</label>
                    <input type="date" className={inputClass} value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} required />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground">Expiry Date (optional)</label>
                    <input type="date" className={inputClass} value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} />
                  </div>
                  <Button type="submit" className="sm:col-span-2">Add Medicine</Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-40 w-full" />)}
        </div>
      )}

      {!isLoading && medicines.length === 0 && (
        <EmptyState
          icon={Pill}
          title="No medicines tracked yet"
          explainer="Log a medicine to get dose reminders, catch refills before you run out, and see your adherence over time — especially useful for anything taken daily or long-term."
          actionLabel="Add your first medicine"
          onAction={() => setShowForm(true)}
        />
      )}

      {!isLoading && medicines.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {medicines.map((m, i) => (
            <MedicineCard key={m._id} medicine={m} delay={i * 0.05} onLogDose={(id, status) => logDose.mutate({ id, status })} />
          ))}
        </div>
      )}
    </div>
  );
};

export default MedicinesPage;
