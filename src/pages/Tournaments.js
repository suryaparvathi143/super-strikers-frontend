import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const statusBadge = s => ({ UPCOMING: 'badge-blue', ONGOING: 'badge-green', COMPLETED: 'badge-gray', CANCELLED: 'badge-red' }[s] || 'badge-gray');
const STATUSES = ['UPCOMING', 'ONGOING', 'COMPLETED', 'CANCELLED'];
const empty = { name: '', location: 'Columbus, OH', description: '', startDate: '', endDate: '', status: 'UPCOMING', organizer: '' };

export default function Tournaments() {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = () => api.get('/tournaments').then(r => setTournaments(r.data)).catch(() => {}).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleCreate = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      const res = await api.post('/tournaments', { ...form, startDate: form.startDate || null, endDate: form.endDate || null });
      setShowModal(false);
      setForm(empty);
      load();
      navigate(`/tournaments/${res.data.id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create tournament.');
    } finally { setSaving(false); }
  };

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '2rem 1.25rem' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Tournaments</h1>
          <p className="page-subtitle">All Super Strikers cricket tournaments</p>
        </div>
        {isAdmin && (
          <button className="btn btn-primary" onClick={() => { setForm(empty); setError(''); setShowModal(true); }}>
            + New Tournament
          </button>
        )}
      </div>

      {loading ? (
        <div className="loading-center"><div className="spinner" /></div>
      ) : tournaments.length === 0 ? (
        <div className="empty-state">
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🏆</div>
          <p>No tournaments scheduled yet.{isAdmin && ' Click "+ New Tournament" to create one.'}</p>
        </div>
      ) : (
        <div className="grid-3">
          {tournaments.map(t => (
            <Link key={t.id} to={`/tournaments/${t.id}`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
              <div className="card" style={{ height: '100%', transition: 'all 0.2s', cursor: 'pointer', border: '1.5px solid transparent' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'transparent'; e.currentTarget.style.transform = ''; }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <span className={`badge ${statusBadge(t.status)}`}>{t.status}</span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{t.matchCount} match{t.matchCount !== 1 ? 'es' : ''}</span>
                </div>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--primary-dark)', marginBottom: '0.5rem' }}>{t.name}</h3>
                {t.location && <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>📍 {t.location}</p>}
                {t.organizer && <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>🏢 {t.organizer}</p>}
                {t.startDate && (
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                    📅 {new Date(t.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    {t.endDate && ` – ${new Date(t.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`}
                  </p>
                )}
                {t.description && <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.75rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{t.description}</p>}
                <div style={{ marginTop: '1.25rem', fontWeight: 600, fontSize: '0.87rem', color: 'var(--primary)' }}>
                  View Schedule →
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Create Tournament Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">🏆 New Tournament</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleCreate}>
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
                <textarea className="form-control" rows={3} value={form.description} onChange={e => set('description', e.target.value)} style={{ resize: 'vertical' }} placeholder="Brief description of the tournament..." />
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Creating...' : 'Create Tournament'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
