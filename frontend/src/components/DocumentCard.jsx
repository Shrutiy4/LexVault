import { Link } from 'react-router-dom';

const DocumentCard = ({ doc }) => (
  <Link to={`/documents/${doc._id}`} className="doc-card">
    <div className="doc-card-category">{doc.category}</div>
    <h3>{doc.title}</h3>
    <p>{doc.doctorName ? `Dr. ${doc.doctorName}` : 'No doctor listed'}</p>
    <p className="doc-card-date">{new Date(doc.documentDate).toLocaleDateString()}</p>
    {doc.disease && <span className="tag">{doc.disease}</span>}
  </Link>
);

export default DocumentCard;
