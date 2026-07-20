import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios.js';

const CATEGORIES = [
  'Prescription', 'Blood Report', 'X-Ray', 'Discharge Summary',
  'Vaccination Certificate', 'Insurance Document', 'Other',
];

const UploadPage = () => {
  const [form, setForm] = useState({
    title: '', category: 'Prescription', disease: '', doctorName: '',
    doctorContact: '', hospital: '', documentDate: '', notes: '', familyMember: '',
  });
  const [file, setFile] = useState(null);
  const [familyMembers, setFamilyMembers] = useState([]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/family').then((res) => setFamilyMembers(res.data));
  }, []);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!file) return setError('Please attach a file');
    setError('');
    setSubmitting(true);

    const data = new FormData();
    Object.entries(form).forEach(([k, v]) => data.append(k, v));
    data.append('file', file);

    try {
      const res = await api.post('/documents', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      navigate(`/documents/${res.data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page">
      <h1>Upload a document</h1>
      <form onSubmit={submit} className="card form-grid">
        {error && <p className="error">{error}</p>}

        <label>Title</label>
        <input value={form.title} onChange={update('title')} placeholder="e.g. CBC Test Report" required />

        <label>Category</label>
        <select value={form.category} onChange={update('category')}>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>

        <label>For</label>
        <select value={form.familyMember} onChange={update('familyMember')}>
          <option value="">Myself</option>
          {familyMembers.map((m) => (
            <option key={m._id} value={m._id}>{m.name} ({m.relation})</option>
          ))}
        </select>

        <label>Disease / Condition tag</label>
        <input value={form.disease} onChange={update('disease')} placeholder="e.g. Diabetes" />

        <label>Doctor Name</label>
        <input value={form.doctorName} onChange={update('doctorName')} />

        <label>Doctor Contact</label>
        <input value={form.doctorContact} onChange={update('doctorContact')} />

        <label>Hospital / Clinic</label>
        <input value={form.hospital} onChange={update('hospital')} />

        <label>Document Date</label>
        <input type="date" value={form.documentDate} onChange={update('documentDate')} required />

        <label>Notes</label>
        <textarea value={form.notes} onChange={update('notes')} rows={3} />

        <label>File (PDF, JPG, PNG — max 10MB)</label>
        <input type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" onChange={(e) => setFile(e.target.files[0])} required />

        <button type="submit" disabled={submitting}>{submitting ? 'Uploading…' : 'Upload Document'}</button>
      </form>
    </div>
  );
};

export default UploadPage;
