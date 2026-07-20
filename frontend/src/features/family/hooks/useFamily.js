import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../../../api/axios.js';

export const useFamily = () =>
  useQuery({ queryKey: ['family'], queryFn: () => api.get('/family').then((res) => res.data) });

export const useAddFamilyMember = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => api.post('/family', payload).then((res) => res.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['family'] });
      toast.success('Family member added');
    },
    onError: () => toast.error('Could not add family member'),
  });
};

export const useUpdateFamilyMember = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...payload }) => api.put(`/family/${id}`, payload).then((res) => res.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['family'] });
      toast.success('Family member updated');
    },
    onError: () => toast.error('Could not update family member'),
  });
};

export const useDeleteFamilyMember = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => api.delete(`/family/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['family'] });
      toast.success('Family member removed');
    },
    onError: () => toast.error('Could not remove family member'),
  });
};
