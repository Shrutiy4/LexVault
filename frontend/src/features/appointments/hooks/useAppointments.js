import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../../../api/axios.js';

export const useAppointments = () =>
  useQuery({ queryKey: ['appointments'], queryFn: () => api.get('/appointments').then((res) => res.data) });

export const useAddAppointment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => api.post('/appointments', payload).then((res) => res.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['appointments'] });
      toast.success('Appointment scheduled');
    },
    onError: () => toast.error('Could not schedule appointment'),
  });
};

export const useUpdateAppointment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...payload }) => api.put(`/appointments/${id}`, payload).then((res) => res.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['appointments'] }),
    onError: () => toast.error('Could not update appointment'),
  });
};

export const useDeleteAppointment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => api.delete(`/appointments/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['appointments'] });
      toast.success('Appointment removed');
    },
    onError: () => toast.error('Could not remove appointment'),
  });
};
