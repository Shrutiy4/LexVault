import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../../../api/axios.js';

export const useDocuments = (filters) => {
  return useQuery({
    queryKey: ['documents', filters],
    queryFn: () => api.get('/documents', { params: filters }).then((res) => res.data),
  });
};

export const useFolders = () => {
  return useQuery({
    queryKey: ['folders'],
    queryFn: () => api.get('/documents/folders').then((res) => res.data),
  });
};

export const useToggleFavorite = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => api.patch(`/documents/${id}/favorite`).then((res) => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
    },
    onError: () => toast.error('Could not update favorite'),
  });
};

export const useToggleArchive = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => api.patch(`/documents/${id}/archive`).then((res) => res.data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      toast.success(data.archived ? 'Moved to archive' : 'Restored from archive');
    },
    onError: () => toast.error('Could not update archive status'),
  });
};

export const useDeleteDocument = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => api.delete(`/documents/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      toast.success('Document deleted');
    },
    onError: () => toast.error('Could not delete document'),
  });
};
