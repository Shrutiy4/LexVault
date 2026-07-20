import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';
import api from '../../api/axios.js';
import DropZone from './components/DropZone.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../../shared/components/ui/Card.jsx';
import { Button } from '../../shared/components/ui/Button.jsx';
import { Progress } from '../../shared/components/ui/Progress.jsx';

const CATEGORIES = [
  'Prescription', 'Blood Report', 'X-Ray', 'Discharge Summary',
  'Vaccination Certificate', 'Insurance Document', 'Other',
];

const inputClass =
  'w-full rounded-md border border-input bg-background px-3 py-2 text-sm ' +
  'focus:outline-none focus:ring-2 focus:ring-ring transition-colors';

const UploadDocumentPage = () => {
  const [form, setForm] = useState({
    title: '', category: 'Prescription', disease: '', doctorName: '',
    doctorContact: '', hospital: '', documentDate: '', notes: '', familyMember: '', folder: '',
  });
  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState(null);
  const [familyMembers, setFamilyMembers] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [progress, setProgress] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/family').then((res) => setFamilyMembers(res.data)).catch(() => {});
  }, []);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleFileSelect = (selected, error) => {
    setFile(selected);
    setFileError(error);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!file) return setFileError('Please attach a file');
    setSubmitting(true);
    setProgress(0);

    const data = new FormData();
    Object.entries(form).forEach(([k, v]) => data.append(k, v));
    data.append('file', file);

    try {
      const res = await api.post('/documents', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          setProgress(Math.round((evt.loaded / evt.total) * 100));
        },
      });

      if (res.data.isDuplicate) {
        toast('This looks like a duplicate of a document you already have.', {
          icon: <AlertTriangle className="h-4 w-4 text-warning" />,
        });
      } else {
        toast.success('Document uploaded');
      }
      navigate(`/documents/${res.data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <motion.h1
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-2xl font-semibold text-foreground mb-6"
      >
        Upload a document
      </motion.h1>

      <form onSubmit={submit} className="space-y-6">
        <DropZone file={file} onFileSelect={handleFileSelect} error={fileError} />

        {submitting && (
          <div>
            <Progress value={progress} />
            <p className="text-xs text-muted-foreground mt-1">{progress}% uploaded</p>
          </div>
        )}

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Details</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="text-xs font-medium text-muted-foreground">Title</label>
              <input className={inputClass} value={form.title} onChange={update('title')} placeholder="e.g. CBC Test Report" required />
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground">Category</label>
              <select className={inputClass} value={form.category} onChange={update('category')}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground">For</label>
              <select className={inputClass} value={form.familyMember} onChange={update('familyMember')}>
                <option value="">Myself</option>
                {familyMembers.map((m) => <option key={m._id} value={m._id}>{m.name} ({m.relation})</option>)}
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground">Folder (optional)</label>
              <input className={inputClass} value={form.folder} onChange={update('folder')} placeholder="e.g. 2026/Cardiology" />
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground">Document Date</label>
              <input type="date" className={inputClass} value={form.documentDate} onChange={update('documentDate')} required />
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground">Disease / Condition tag</label>
              <input className={inputClass} value={form.disease} onChange={update('disease')} placeholder="e.g. Diabetes" />
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground">Doctor Name</label>
              <input className={inputClass} value={form.doctorName} onChange={update('doctorName')} />
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground">Doctor Contact</label>
              <input className={inputClass} value={form.doctorContact} onChange={update('doctorContact')} />
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground">Hospital / Clinic</label>
              <input className={inputClass} value={form.hospital} onChange={update('hospital')} />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-medium text-muted-foreground">Notes</label>
              <textarea className={inputClass} rows={3} value={form.notes} onChange={update('notes')} />
            </div>
          </CardContent>
        </Card>

        <Button type="submit" disabled={submitting} className="w-full">
          {submitting ? `Uploading… ${progress}%` : 'Upload Document'}
        </Button>
      </form>
    </div>
  );
};

export default UploadDocumentPage;
