import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios.js';
import { useAuth } from '../context/AuthContext.jsx';
import Loader from '../components/Loader.jsx';

const CATEGORY_ICONS = {
  Prescription: '💊',
  'Blood Report': '🩸',
  'X-Ray': '🩻',
  'Discharge Summary': '📋',
  'Vaccination Certificate': '💉',
  'Insurance Document': '📄',
  Other: '📁',
};

const DashboardPage = () => {
  const { user } = useAuth();
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/documents').then((res) => setDocs(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  const counts = docs.reduce((acc, d) => {
    acc[d.category] = (acc[d.category] || 0) + 1;
    return acc;
  }, {});

  const recent = docs.slice(0, 5);

  return (
    <div className="page">
      <h1>Welcome back, {user?.name?.split(' ')[0]}</h1>
      <p className="muted">You have {docs.length} document{docs.length !== 1 ? 's' : ''} stored.</p>

      <div className="stat-grid">
        {Object.entries(CATEGORY_ICONS).map(([cat, icon]) => (
          <div key={cat} className="stat-card">
            <span className="stat-icon">{icon}</span>
            <span className="stat-count">{counts[cat] || 0}</span>
            <span className="stat-label">{cat}</span>
          </div>
        ))}
      </div>

      <div className="section-header">
        <h2>Recent documents</h2>
        <Link to="/documents">View all →</Link>
      </div>

      {recent.length === 0 ? (
        <p className="muted">No documents yet. <Link to="/upload">Upload your first one</Link>.</p>
      ) : (
        <table className="table">
          <thead>
            <tr><th>Title</th><th>Category</th><th>Doctor</th><th>Date</th></tr>
          </thead>
          <tbody>
            {recent.map((d) => (
              <tr key={d._id}>
                <td><Link to={`/documents/${d._id}`}>{d.title}</Link></td>
                <td>{d.category}</td>
                <td>{d.doctorName || '—'}</td>
                <td>{new Date(d.documentDate).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default DashboardPage;
