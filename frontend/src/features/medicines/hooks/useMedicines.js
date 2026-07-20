import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../../../api/axios.js';

export const useMedicines = () =>
  useQuery({ queryKey: ['medicines'], queryFn: () => api.get('/medicines').then((res) => res.data) });

export const useMedicineStats = () =>
  useQuery({ queryKey: ['medicines', 'stats'], queryFn: () => api.get('/medicines/stats').then((res) => res.data) });

export const useAddMedicine = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => api.post('/medicines', payload).then((res) => res.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['medicines'] });
      toast.success('Medicine added');
    },
    onError: () => toast.error('Could not add medicine'),
  });
};

export const useLogDose = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }) => api.post(`/medicines/${id}/log`, { status }).then((res) => res.data),
    onSuccess: (_, variables) => {
      qc.invalidateQueries({ queryKey: ['medicines'] });
      toast.success(variables.status === 'taken' ? 'Marked as taken' : 'Marked as missed');
    },
    onError: () => toast.error('Could not log dose'),
  });
};

export const useDeleteMedicine = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => api.delete(`/medicines/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['medicines'] });
      toast.success('Medicine removed');
    },
    onError: () => toast.error('Could not remove medicine'),
  });
};
