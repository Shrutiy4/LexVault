import { useEffect, useState } from 'react';
import api from '../api/axios.js';
import DocumentCard from '../components/DocumentCard.jsx';
import Loader from '../components/Loader.jsx';

const CATEGORIES = [
  'Prescription', 'Blood Report', 'X-Ray', 'Discharge Summary',
  'Vaccination Certificate', 'Insurance Document', 'Other',
];

const DocumentsPage = () => {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ keyword: '', category: '', from: '', to: '' });

  const fetchDocs = async (params = filters) => {
    setLoading(true);
    const query = Object.fromEntries(Object.entries(params).filter(([, v]) => v));
    const res = await api.get('/documents', { params: query });
    setDocs(res.data);
    setLoading(false);
  };

  useEffect(() => { fetchDocs(); }, []); // eslint-disable-line

  const update = (field) => (e) => setFilters({ ...filters, [field]: e.target.value });

  const applyFilters = (e) => {
    e.preventDefault();
    fetchDocs();
  };

  const exportZip = () => {
    window.open('/api/documents/export/zip', '_blank');
  };

  return (
    <div className="page">
      <div className="section-header">
        <h1>Your documents</h1>
        <button onClick={exportZip} className="btn-secondary">⬇ Download all as ZIP</button>
      </div>

      <form onSubmit={applyFilters} className="filter-bar">
        <input
          placeholder="Search by disease, doctor, title…"
          value={filters.keyword}
          onChange={update('keyword')}
        />
        <select value={filters.category} onChange={update('category')}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <input type="date" value={filters.from} onChange={update('from')} title="From date" />
        <input type="date" value={filters.to} onChange={update('to')} title="To date" />
        <button type="submit">Search</button>
      </form>

      {loading ? <Loader /> : docs.length === 0 ? (
        <p className="muted">No documents match your filters.</p>
      ) : (
        <div className="doc-grid">
          {docs.map((d) => <DocumentCard key={d._id} doc={d} />)}
        </div>
      )}
    </div>
  );
};

export default DocumentsPage;
