import { useEffect, useState } from 'react';
import api from '../api/axios.js';
import Loader from '../components/Loader.jsx';

const FamilyPage = () => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', relation: '', dob: '', bloodGroup: '' });

  const load = async () => {
    setLoading(true);
    const res = await api.get('/family');
    setMembers(res.data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    await api.post('/family', form);
    setForm({ name: '', relation: '', dob: '', bloodGroup: '' });
    load();
  };

  const remove = async (id) => {
    if (!confirm('Remove this family member? Their documents will remain but lose the association.')) return;
    await api.delete(`/family/${id}`);
    load();
  };

  return (
    <div className="page">
      <h1>Family members</h1>
      <p className="muted">Add dependents to organize documents for your whole family under one login.</p>

      <form onSubmit={submit} className="card form-inline">
        <input placeholder="Name" value={form.name} onChange={update('name')} required />
        <input placeholder="Relation (e.g. Son, Mother)" value={form.relation} onChange={update('relation')} required />
        <input type="date" value={form.dob} onChange={update('dob')} />
        <input placeholder="Blood Group" value={form.bloodGroup} onChange={update('bloodGroup')} />
        <button type="submit">Add</button>
      </form>

      {loading ? <Loader /> : (
        <div className="member-grid">
          {members.map((m) => (
            <div key={m._id} className="card member-card">
              <h3>{m.name}</h3>
              <p>{m.relation}</p>
              {m.bloodGroup && <span className="tag">{m.bloodGroup}</span>}
              <button onClick={() => remove(m._id)} className="btn-link">Remove</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FamilyPage;
