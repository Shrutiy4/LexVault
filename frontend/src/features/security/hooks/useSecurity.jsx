import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../../../api/axios.js';

export const useSessions = () =>
  useQuery({ queryKey: ['security', 'sessions'], queryFn: () => api.get('/security/sessions').then((res) => res.data) });

export const useAuditLog = () =>
  useQuery({ queryKey: ['security', 'audit-log'], queryFn: () => api.get('/security/audit-log').then((res) => res.data) });

export const useRevokeSession = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => api.delete(`/security/sessions/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['security', 'sessions'] });
      toast.success('Session marked as revoked');
    },
    onError: () => toast.error('Could not revoke session'),
  });
};

export const useRequestEmailVerification = () =>
  useMutation({
    mutationFn: () => api.post('/security/verify-email/request').then((res) => res.data),
    onSuccess: (data) => {
      if (data.devVerifyUrl) {
        // Development mode only (no real email provider configured — see
        // docs/PHASE9_SECURITY_NOTES.md) — surface the link in the toast UI
        // itself rather than console, so it's visible without devtools open.
        toast.success(
          (t) => (
            <span>
              {data.message}.{' '}
              <a href={data.devVerifyUrl} className="underline font-medium" onClick={() => toast.dismiss(t.id)}>
                Open dev link
              </a>
            </span>
          ),
          { duration: 10000 }
        );
      } else {
        toast.success(data.message);
      }
    },
    onError: () => toast.error('Could not send verification email'),
  });

export const useChangePassword = () =>
  useMutation({
    mutationFn: (password) => api.put('/auth/profile', { password }).then((res) => res.data),
    onSuccess: () => toast.success('Password updated'),
    onError: (err) => toast.error(err.response?.data?.message || 'Could not update password'),
  });
