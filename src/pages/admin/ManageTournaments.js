import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';

const STATUSES = ['UPCOMING', 'ONGOING', 'COMPLETED', 'CANCELLED'];
const empty = { name: '', location: '', description: '', startDate: '', endDate: '', status: 'UPCOMING', organizer: '' };

export default function ManageTournaments() {
  const [tournaments, setTournaments] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = () => api.get('/tournaments').then(r => setTournaments(r.data));
  useEffect(() => { load(); }, []);

  const openCreate = () => { setForm(empty); setEditing(null); setError(''); setShowModal(true); };
  const openEdit = (t) => {
    setForm({ name: t.name, location: t.location || '', description: t.description || '', startDate: t.startDate || '', endDate: t.endDate || '', status: t.status, organizer: t.organizer || '' });
    setEditing(t); setError(''); setShowModal(true);
  };
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      const payload = { ...form, startDate: form.startDate || null, endDate: form.endDate || null };
      if (editing) await api.put(`/tournaments/${editing.id}`, payload);
      else await api.post('/tournaments', payload);
      setShowModal(false); load();
    } catch (err) { setError(err.response?.data?.message || 'Save failed.'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this tournament? This also deletes all its matches.')) return;
    await api.delete(`/tournaments/${id}`); load();
  };

  const statusBadge = s => ({ UPCOMING: 'badge-blue', ONGOING: 'badge-green', COMPLETED: 'badge-gray', CANCELLED: 'badge-red' }[s] || 'badge-gray');

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '2rem 1.25rem' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Tournaments</h1>
          <p className="page-subtitle">{tournaments.length} tournaments total</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ New Tournament</button>
      </div>

      {tournaments.length === 0 ? (
        <div className="empty-state"><div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>🏆</div><p>No tournaments yet. Create one!</p></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          {tournaments.map(t => (
            <div key={t.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.3rem' }}>
                  <h3 style={{ fontWeight: 700, fontSize: '1.05rem' }}>{t.name}</h3>
                  <span className={`badge ${statusBadge(t.status)}`}>{t.status}</span>
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                  {t.location && <span>📍 {t.location}</span>}
                  {t.startDate && <span>📅 {new Date(t.startDate).toLocaleDateString()}</span>}
                  <span>📋 {t.matchCount} matches</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <Link to={`/admin/tournaments/${t.id}/matches`} className="btn btn-primary btn-sm">Manage Matches</Link>
                <button className="btn btn-outline btn-sm" onClick={() => openEdit(t)}>Edit</button>
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(t.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{editing ? 'Edit Tournament' : 'New Tournament'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label>Tournament Name *</label>
                <input className="form-control" value={form.name} onChange={e => set('name', e.target.value)} required placeholder="e.g. Columbus T20 Cup 2024" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
                <div className="form-group">
                  <label>Location</label>
                  <input className="form-control" value={form.location} onChange={e => set('location', e.target.value)} placeholder="Columbus, OH" />
                </div>
                <div className="form-group">
                  <label>Organizer</label>
                  <input className="form-control" value={form.organizer} onChange={e => set('organizer', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Start Date</label>
                  <input className="form-control" type="date" value={form.startDate} onChange={e => set('startDate', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>End Date</label>
                  <input className="form-control" type="date" value={form.endDate} onChange={e => set('endDate', e.target.value)} />
                </div>
              </div>
              <div className="form-group">
                <label>Status</label>
                <select className="form-control" value={form.status} onChange={e => set('status', e.target.value)}>
                  {STATUSES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea className="form-control" rows={3} value={form.description} onChange={e => set('description', e.target.value)} style={{ resize: 'vertical' }} />
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : editing ? 'Save Changes' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
