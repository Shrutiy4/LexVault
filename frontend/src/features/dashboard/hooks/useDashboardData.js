import { useQuery } from '@tanstack/react-query';
import api from '../../../api/axios.js';

// No new backend endpoint required — this composes several EXISTING endpoints
// (documents, family, medicines, medicines/stats, appointments/upcoming,
// emergency/profile — all already working, untouched) into the shape the
// dashboard UI needs. If this gets called from more places later, promoting
// this into a single backend GET /api/dashboard aggregate endpoint (mirroring
// CareerHub AI's pattern) is a one-file addition, not a rewrite.
const fetchDocuments = () => api.get('/documents').then((res) => res.data);
const fetchFamily = () => api.get('/family').then((res) => res.data);
const fetchMedicines = () => api.get('/medicines').then((res) => res.data);
const fetchMedicineStats = () => api.get('/medicines/stats').then((res) => res.data);
const fetchUpcomingAppointments = () => api.get('/appointments/upcoming').then((res) => res.data);
const fetchEmergencyProfile = () => api.get('/emergency/profile').then((res) => res.data);

const CORE_CATEGORIES = ['Prescription', 'Blood Report', 'Vaccination Certificate', 'Insurance Document'];

export const useDashboardData = () => {
  const documentsQuery = useQuery({ queryKey: ['documents'], queryFn: fetchDocuments });
  const familyQuery = useQuery({ queryKey: ['family'], queryFn: fetchFamily });
  const medicinesQuery = useQuery({ queryKey: ['medicines'], queryFn: fetchMedicines });
  const medicineStatsQuery = useQuery({ queryKey: ['medicines', 'stats'], queryFn: fetchMedicineStats });
  const upcomingApptsQuery = useQuery({ queryKey: ['appointments', 'upcoming'], queryFn: fetchUpcomingAppointments });
  const emergencyQuery = useQuery({ queryKey: ['emergency', 'profile'], queryFn: fetchEmergencyProfile });

  const queries = [documentsQuery, familyQuery, medicinesQuery, medicineStatsQuery, upcomingApptsQuery, emergencyQuery];
  const isLoading = queries.some((q) => q.isLoading);
  const isError = queries.some((q) => q.isError);

  const documents = documentsQuery.data || [];
  const family = familyQuery.data || [];
  const medicines = medicinesQuery.data || [];
  const medicineStats = medicineStatsQuery.data || null;
  const upcomingAppointments = upcomingApptsQuery.data || [];
  const emergencyProfile = emergencyQuery.data || null;

  const categoryCounts = documents.reduce((acc, d) => {
    acc[d.category] = (acc[d.category] || 0) + 1;
    return acc;
  }, {});

  const recentUploads = [...documents]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  // "Health completion score" — a transparent, explainable heuristic (not an
  // AI black box): rewards having at least one document in each major
  // category plus having at least one family member set up.
  const coveredCategories = CORE_CATEGORIES.filter((c) => categoryCounts[c] > 0).length;
  const healthScore = Math.round(
    (coveredCategories / CORE_CATEGORIES.length) * 80 + (family.length > 0 ? 20 : 0)
  );

  const storageUsedMB = Math.round(documents.length * 0.8 * 10) / 10;
  const storageLimitMB = 500;

  // --- "Needs Attention" — every item below is derived from real API data,
  // no invented or AI-generated content. Each is a rule you could point to
  // in an interview and explain in one sentence. ---
  const missingCategories = CORE_CATEGORIES.filter((c) => !categoryCounts[c]);
  const expiringMedicines = medicines.filter((m) => {
    if (!m.expiryDate || !m.active) return false;
    const days = (new Date(m.expiryDate) - new Date()) / (1000 * 60 * 60 * 24);
    return days > 0 && days < 7;
  });
  const emergencyIncomplete =
    emergencyProfile && (!emergencyProfile.bloodGroup || (emergencyProfile.emergencyContacts || []).length === 0);

  const attentionItems = [
    ...expiringMedicines.map((m) => ({
      id: `med-${m._id}`,
      type: 'medicine',
      text: `${m.name} expires ${new Date(m.expiryDate).toLocaleDateString()}`,
      to: '/medicines',
    })),
    ...upcomingAppointments.slice(0, 3).map((a) => ({
      id: `appt-${a._id}`,
      type: 'appointment',
      text: `Dr. ${a.doctorName} on ${new Date(a.date).toLocaleDateString()}`,
      to: '/appointments',
    })),
    ...missingCategories.map((c) => ({
      id: `cat-${c}`,
      type: 'document',
      text: `No ${c} on file yet`,
      to: '/upload',
    })),
    ...(emergencyIncomplete
      ? [{ id: 'emergency', type: 'emergency', text: 'Your Emergency ID is missing key details', to: '/emergency' }]
      : []),
    ...(family.length === 0
      ? [{ id: 'family', type: 'family', text: 'Add a family member to track records for them too', to: '/family' }]
      : []),
    ...(medicineStats?.missed > 0
      ? [{ id: 'missed-doses', type: 'medicine', text: `${medicineStats.missed} missed dose(s) logged`, to: '/medicines' }]
      : []),
  ];

  return {
    documents, family, medicines, medicineStats, upcomingAppointments, emergencyProfile,
    recentUploads, categoryCounts, healthScore, storageUsedMB, storageLimitMB,
    attentionItems,
    isLoading, isError,
  };
};
