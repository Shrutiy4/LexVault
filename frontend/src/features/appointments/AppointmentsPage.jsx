import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, CalendarClock } from 'lucide-react';
import { useAppointments, useAddAppointment, useUpdateAppointment, useDeleteAppointment } from './hooks/useAppointments.js';
import AppointmentRow from './components/AppointmentRow.jsx';
import { Card, CardContent } from '../../shared/components/ui/Card.jsx';
import { Button } from '../../shared/components/ui/Button.jsx';
import { Skeleton } from '../../shared/components/ui/Skeleton.jsx';
import SectionHeader from '../../shared/components/ui/SectionHeader.jsx';
import EmptyState from '../../shared/components/ui/EmptyState.jsx';

const inputClass =
  'w-full rounded-md border border-input bg-background px-3 py-2 text-sm ' +
  'focus:outline-none focus:ring-2 focus:ring-ring transition-colors';

const TYPES = ['Consultation', 'Follow-up', 'Surgery', 'Vaccination', 'Lab Test', 'Other'];

const AppointmentsPage = () => {
  const { data: appointments = [], isLoading } = useAppointments();
  const addAppointment = useAddAppointment();
  const updateAppointment = useUpdateAppointment();
  const deleteAppointment = useDeleteAppointment();

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ doctorName: '', hospital: '', type: 'Consultation', date: '', notes: '' });

  const submit = (e) => {
    e.preventDefault();
    addAppointment.mutate(form, {
      onSuccess: () => {
        setForm({ doctorName: '', hospital: '', type: 'Consultation', date: '', notes: '' });
        setShowForm(false);
      },
    });
  };

  const grouped = appointments.reduce((acc, a) => {
    const key = new Date(a.date).toLocaleString('default', { month: 'long', year: 'numeric' });
    (acc[key] = acc[key] || []).push(a);
    return acc;
  }, {});

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <SectionHeader
        title="Appointments"
        description="Doctor and hospital visits, with follow-ups tracked automatically."
        action={
          <Button onClick={() => setShowForm((v) => !v)}>
            <Plus className="h-4 w-4" /> {showForm ? 'Cancel' : 'Schedule Appointment'}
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
                  <input className={inputClass} placeholder="Doctor name" value={form.doctorName} onChange={(e) => setForm({ ...form, doctorName: e.target.value })} required />
                  <input className={inputClass} placeholder="Hospital / Clinic" value={form.hospital} onChange={(e) => setForm({ ...form, hospital: e.target.value })} />
                  <select className={inputClass} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                    {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                  <input type="datetime-local" className={inputClass} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
                  <textarea className={inputClass + ' sm:col-span-2'} rows={2} placeholder="Notes (optional)" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
                  <Button type="submit" className="sm:col-span-2">Schedule</Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {isLoading && <Skeleton className="h-40 w-full" />}

      {!isLoading && appointments.length === 0 && (
        <EmptyState
          icon={CalendarClock}
          title="No appointments scheduled yet"
          explainer="Add an upcoming visit to keep doctor and hospital details, notes, and follow-ups all in one searchable timeline instead of scattered across texts and sticky notes."
          actionLabel="Schedule your first appointment"
          onAction={() => setShowForm(true)}
        />
      )}

      {!isLoading && Object.entries(grouped).map(([month, appts]) => (
        <div key={month} className="mb-6">
          <h3 className="text-sm font-semibold text-muted-foreground mb-2">{month}</h3>
          <div className="space-y-2">
            {appts.map((a) => (
              <AppointmentRow
                key={a._id}
                appt={a}
                onStatusChange={(id, status) => updateAppointment.mutate({ id, status })}
                onDelete={(id) => confirm('Delete this appointment?') && deleteAppointment.mutate(id)}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default AppointmentsPage;
