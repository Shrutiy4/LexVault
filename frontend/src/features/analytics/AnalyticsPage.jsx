import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus } from 'lucide-react';
import { useVitalTrends, useAddVital } from './hooks/useVitals.js';
import VitalChart from './components/VitalChart.jsx';
import { Card, CardContent } from '../../shared/components/ui/Card.jsx';
import { Button } from '../../shared/components/ui/Button.jsx';
import { Skeleton } from '../../shared/components/ui/Skeleton.jsx';
import SectionHeader from '../../shared/components/ui/SectionHeader.jsx';

const inputClass =
  'w-full rounded-md border border-input bg-background px-3 py-2 text-sm ' +
  'focus:outline-none focus:ring-2 focus:ring-ring transition-colors';

const VITAL_TYPES = [
  { key: 'Weight', label: 'Weight', unit: 'kg' },
  { key: 'BloodPressure', label: 'Blood Pressure', unit: 'mmHg' },
  { key: 'Sugar', label: 'Blood Sugar', unit: 'mg/dL' },
  { key: 'Cholesterol', label: 'Cholesterol', unit: 'mg/dL' },
  { key: 'BMI', label: 'BMI', unit: '' },
];

const AnalyticsPage = () => {
  const { data: trends, isLoading } = useVitalTrends();
  const addVital = useAddVital();

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ type: 'Weight', value: '', systolic: '', diastolic: '', recordedAt: '' });

  const submit = (e) => {
    e.preventDefault();
    const payload = {
      type: form.type,
      recordedAt: form.recordedAt || new Date().toISOString(),
      unit: VITAL_TYPES.find((v) => v.key === form.type)?.unit,
    };
    if (form.type === 'BloodPressure') {
      payload.systolic = Number(form.systolic);
      payload.diastolic = Number(form.diastolic);
    } else {
      payload.value = Number(form.value);
    }
    addVital.mutate(payload, {
      onSuccess: () => {
        setForm({ type: 'Weight', value: '', systolic: '', diastolic: '', recordedAt: '' });
        setShowForm(false);
      },
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <SectionHeader
        title="Health Analytics"
        description="Track weight, blood pressure, sugar, cholesterol, and BMI over time."
        action={
          <Button onClick={() => setShowForm((v) => !v)}>
            <Plus className="h-4 w-4" /> {showForm ? 'Cancel' : 'Log a Reading'}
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
                  <select className={inputClass} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                    {VITAL_TYPES.map((v) => <option key={v.key} value={v.key}>{v.label}</option>)}
                  </select>
                  <input type="datetime-local" className={inputClass} value={form.recordedAt} onChange={(e) => setForm({ ...form, recordedAt: e.target.value })} />

                  {form.type === 'BloodPressure' ? (
                    <>
                      <input type="number" className={inputClass} placeholder="Systolic" value={form.systolic} onChange={(e) => setForm({ ...form, systolic: e.target.value })} required />
                      <input type="number" className={inputClass} placeholder="Diastolic" value={form.diastolic} onChange={(e) => setForm({ ...form, diastolic: e.target.value })} required />
                    </>
                  ) : (
                    <input type="number" step="0.1" className={inputClass} placeholder={`Value (${VITAL_TYPES.find((v) => v.key === form.type)?.unit})`} value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} required />
                  )}

                  <Button type="submit" className="sm:col-span-2">Log Reading</Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-56 w-full" />)}
        </div>
      )}

      {!isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {VITAL_TYPES.map((v) => (
            <VitalChart
              key={v.key}
              title={v.label}
              unit={v.unit}
              isBloodPressure={v.key === 'BloodPressure'}
              data={trends?.[v.key] || []}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default AnalyticsPage;
