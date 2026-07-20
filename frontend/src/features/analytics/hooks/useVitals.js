import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../../../api/axios.js';

export const useVitalTrends = () =>
  useQuery({ queryKey: ['vitals', 'trends'], queryFn: () => api.get('/vitals/trends').then((res) => res.data) });

export const useAddVital = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => api.post('/vitals', payload).then((res) => res.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['vitals'] });
      toast.success('Reading logged');
    },
    onError: () => toast.error('Could not log reading'),
  });
};
