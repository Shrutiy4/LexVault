import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ShieldCheck, Lock, Download, Stethoscope, Building2, CalendarDays } from 'lucide-react';import api from '../api/axios.js';
import { Card, CardContent } from '../shared/components/ui/Card.jsx';
import { Badge } from '../shared/components/ui/Badge.jsx';
import { Button } from '../shared/components/ui/Button.jsx';
import { Alert } from '../shared/components/ui/Alert.jsx';
import { Skeleton } from '../shared/components/ui/Skeleton.jsx';
import FormField from '../shared/components/ui/FormField.jsx';

// Public page — no auth required. What a doctor/hospital sees when they scan
// the QR code or open a share link. Handles the password-protected flow the
// backend has supported since Phase 3 (401 { requiresPassword: true }).
const SharedDocumentPage = () => {
  const { token } = useParams();
  const [doc, setDoc] = useState(null);
  const [error, setError] = useState('');
  const [needsPassword, setNeedsPassword] = useState(false);
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchDoc = (pwd) => {
    setError('');
    return api
      .get(`/documents/shared/${token}`, pwd ? { params: { password: pwd } } : undefined)
      .then((res) => {
        setDoc(res.data);
        setNeedsPassword(false);
      })
      .catch((err) => {
        if (err.response?.status === 401 && err.response?.data?.requiresPassword) {
          setNeedsPassword(true);
          if (pwd) setError('Incorrect password');
        } else {
          setError(err.response?.data?.message || 'This link is invalid or has expired');
        }
      });
  };

  useEffect(() => { fetchDoc().finally(() => setLoading(false)); }, [token]); // eslint-disable-line

  const submitPassword = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    await fetchDoc(password);
    setSubmitting(false);
  };

  if (loading) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary/30 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center gap-1.5 text-sm font-semibold text-foreground mb-1">
          <ShieldCheck className="h-4 w-4 text-primary" /> LexVault
        </div>
        <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground mb-4">
          Shared read-only medical record
        </div>

        {error && !needsPassword && <Alert variant="destructive">{error}</Alert>}

        {needsPassword && (
          <Card>
            <CardContent className="p-6">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center mb-3">
                <Lock className="h-4.5 w-4.5 text-primary" />
              </div>
              <h1 className="text-lg font-semibold text-foreground mb-1">Password required</h1>
              <p className="text-sm text-muted-foreground mb-4">This link is protected. Enter the password to view it.</p>
              {error && <Alert variant="destructive" className="mb-4">{error}</Alert>}
              <form onSubmit={submitPassword} className="space-y-3">
                <FormField
                  type="password"
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoFocus
                  required
                />
                <Button type="submit" className="w-full" disabled={submitting}>
                  {submitting ? 'Checking…' : 'View Document'}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {doc && !needsPassword && (
          <Card>
            <CardContent className="p-6">
              <Badge variant="secondary">{doc.category}</Badge>
              <h1 className="text-xl font-semibold text-foreground mt-2 mb-4">{doc.title}</h1>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="flex items-start gap-2">
                  <CalendarDays className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">Date</p>
                    <p className="text-sm font-medium text-foreground">{new Date(doc.documentDate).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Stethoscope className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">Doctor</p>
                    <p className="text-sm font-medium text-foreground">{doc.doctorName || '—'}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Building2 className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">Hospital</p>
                    <p className="text-sm font-medium text-foreground">{doc.hospital || '—'}</p>
                  </div>
                </div>
              </div>

              {doc.aiSummary && (
                <div className="rounded-lg bg-accent px-4 py-3 mb-4">
                  <p className="text-xs font-medium text-accent-foreground mb-1">Summary</p>
                  <p className="text-sm text-accent-foreground/90 leading-relaxed">{doc.aiSummary}</p>
                </div>
              )}

              <a
                href={doc.fileUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 text-sm font-medium text-primary-foreground bg-primary hover:bg-primary/90 rounded-md py-2.5 transition-colors"
              >
                <Download className="h-4 w-4" /> View {doc.fileName}
              </a>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default SharedDocumentPage;
