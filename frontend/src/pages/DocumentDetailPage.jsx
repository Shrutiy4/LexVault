import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowLeft, Star, Archive, ArchiveRestore, Trash2, Share2,
  FileText, Download, Stethoscope, Building2, CalendarDays, Folder,
} from 'lucide-react';
import api from '../api/axios.js';
import { useToggleFavorite, useToggleArchive, useDeleteDocument } from '../features/documents/hooks/useDocuments.js';
import { Card, CardContent } from '../shared/components/ui/Card.jsx';
import { Button } from '../shared/components/ui/Button.jsx';
import { Badge } from '../shared/components/ui/Badge.jsx';
import { Skeleton } from '../shared/components/ui/Skeleton.jsx';
import { Alert } from '../shared/components/ui/Alert.jsx';
import { Dialog, DialogContent } from '../shared/components/ui/Dialog.jsx';
import FormField from '../shared/components/ui/FormField.jsx';

const MetaItem = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-2.5">
    <Icon className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm font-medium text-foreground">{value || '—'}</p>
    </div>
  </div>
);

const DocumentDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [doc, setDoc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [shareOpen, setShareOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState('');
  const [shareForm, setShareForm] = useState({ hours: 48, password: '', downloadLimit: '' });
  const [generatingLink, setGeneratingLink] = useState(false);

  const toggleFavorite = useToggleFavorite();
  const toggleArchive = useToggleArchive();
  const deleteDocument = useDeleteDocument();

  const load = () => api.get(`/documents/${id}`).then((res) => setDoc(res.data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, [id]); // eslint-disable-line

  const handleDelete = () => {
    if (!confirm('Delete this document permanently? This cannot be undone.')) return;
    deleteDocument.mutate(id, { onSuccess: () => navigate('/documents') });
  };

  const handleGenerateShareLink = async () => {
    setGeneratingLink(true);
    try {
      const res = await api.post(`/documents/${id}/share`, {
        hours: Number(shareForm.hours) || 48,
        password: shareForm.password || undefined,
        downloadLimit: shareForm.downloadLimit || undefined,
      });
      setShareUrl(res.data.shareUrl);
    } catch {
      toast.error('Could not generate share link');
    } finally {
      setGeneratingLink(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-4">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!doc) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
        <Alert variant="destructive">This document couldn't be found. It may have been deleted.</Alert>
        <Link to="/documents" className="text-sm text-primary font-medium hover:underline mt-4 inline-block">← Back to documents</Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-5">
      <Link to="/documents" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to documents
      </Link>

      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        <Card>
          <CardContent className="p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="secondary">{doc.category}</Badge>
                  {doc.folder && <Badge variant="outline"><Folder className="h-3 w-3 mr-1" />{doc.folder}</Badge>}
                </div>
                <h1 className="text-2xl font-semibold text-foreground">{doc.title}</h1>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => toggleFavorite.mutate(id, { onSuccess: () => setDoc((d) => ({ ...d, favorited: !d.favorited })) })}
                  aria-label={doc.favorited ? 'Remove from favorites' : 'Add to favorites'}
                >
                  <Star className={doc.favorited ? 'h-4 w-4 fill-warning text-warning' : 'h-4 w-4 text-muted-foreground'} />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => toggleArchive.mutate(id, { onSuccess: () => setDoc((d) => ({ ...d, archived: !d.archived })) })}
                  aria-label={doc.archived ? 'Restore from archive' : 'Archive'}
                >
                  {doc.archived ? <ArchiveRestore className="h-4 w-4" /> : <Archive className="h-4 w-4" />}
                </Button>
                <Button size="sm" variant="outline" onClick={() => setShareOpen(true)}>
                  <Share2 className="h-3.5 w-3.5" /> Share
                </Button>
                <Button size="icon" variant="ghost" className="text-destructive hover:text-destructive" onClick={handleDelete} aria-label="Delete document">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-5 mt-6 pt-6 border-t border-border/60">
              <MetaItem icon={CalendarDays} label="Date on report" value={new Date(doc.documentDate).toLocaleDateString()} />
              <MetaItem icon={Stethoscope} label="Doctor" value={doc.doctorName} />
              <MetaItem icon={Building2} label="Hospital" value={doc.hospital} />
              <MetaItem icon={FileText} label="Condition" value={doc.disease} />
            </div>

            {doc.notes && (
              <div className="mt-6 pt-6 border-t border-border/60">
                <p className="text-xs font-medium text-muted-foreground mb-1.5">Notes</p>
                <p className="text-sm text-foreground leading-relaxed">{doc.notes}</p>
              </div>
            )}

            {doc.aiSummary && (
              <div className="mt-6 rounded-lg bg-accent px-4 py-3">
                <p className="text-xs font-medium text-accent-foreground mb-1">AI Summary</p>
                <p className="text-sm text-accent-foreground/90 leading-relaxed">{doc.aiSummary}</p>
              </div>
            )}

            <div className="mt-6 pt-6 border-t border-border/60">
              {doc.fileType?.startsWith('image') ? (
                <img src={doc.fileUrl} alt={doc.title} className="rounded-lg max-h-[480px] w-auto mx-auto" />
              ) : (
                <a
                  href={doc.fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 text-sm font-medium text-primary hover:underline"
                >
                  <Download className="h-4 w-4" /> Open {doc.fileName}
                </a>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <Dialog open={shareOpen} onOpenChange={(open) => { setShareOpen(open); if (!open) setShareUrl(''); }}>
        <DialogContent title="Share this document" description="Anyone with the link can view it read-only, without logging in.">
          {!shareUrl ? (
            <div className="space-y-4 mt-2">
              <FormField
                label="Link expires in (hours)"
                type="number"
                min={1}
                value={shareForm.hours}
                onChange={(e) => setShareForm({ ...shareForm, hours: e.target.value })}
              />
              <FormField
                label="Password (optional)"
                type="password"
                helperText="Leave blank for no password"
                value={shareForm.password}
                onChange={(e) => setShareForm({ ...shareForm, password: e.target.value })}
              />
              <FormField
                label="Download limit (optional)"
                type="number"
                min={1}
                helperText="Leave blank for unlimited"
                value={shareForm.downloadLimit}
                onChange={(e) => setShareForm({ ...shareForm, downloadLimit: e.target.value })}
              />
              <Button className="w-full" onClick={handleGenerateShareLink} disabled={generatingLink}>
                {generatingLink ? 'Generating…' : 'Generate Link'}
              </Button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 mt-2">
              <QRCodeSVG value={shareUrl} size={160} />
              <FormField value={shareUrl} readOnly onClick={(e) => e.target.select()} containerClassName="w-full" />
              {shareForm.password && (
                <p className="text-xs text-muted-foreground text-center">
                  Whoever opens this link will be asked for the password you set.
                </p>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DocumentDetailPage;
