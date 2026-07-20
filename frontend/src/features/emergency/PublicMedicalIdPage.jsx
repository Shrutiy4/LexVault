import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import api from '../../api/axios.js';
import MedicalIdCard from './components/MedicalIdCard.jsx';
import { Skeleton } from '../../shared/components/ui/Skeleton.jsx';
import { Alert } from '../../shared/components/ui/Alert.jsx';

const PublicMedicalIdPage = () => {
  const { token } = useParams();
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/emergency/shared/${token}`)
      .then((res) => setProfile(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Link invalid or expired'))
      .finally(() => setLoading(false));
  }, [token]);

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="flex items-center justify-center gap-1.5 text-sm font-semibold text-foreground mb-1">
        <ShieldCheck className="h-4 w-4 text-primary" /> LexVault
      </div>
      <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground mb-4">
        Emergency Medical ID — read only
      </div>
      {loading && <Skeleton className="h-64 w-full" />}
      {error && <Alert variant="destructive">{error}</Alert>}
      {profile && <MedicalIdCard profile={profile} />}
    </div>
  );
};

export default PublicMedicalIdPage;
