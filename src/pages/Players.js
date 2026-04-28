import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const roleColor = r => ({ BATSMAN: 'badge-blue', BOWLER: 'badge-red', ALL_ROUNDER: 'badge-green', WICKET_KEEPER: 'badge-yellow' }[r] || 'badge-gray');
const CRICKET_ROLES = ['BATSMAN', 'BOWLER', 'ALL_ROUNDER', 'WICKET_KEEPER'];
const emptyForm = { name: '', email: '', password: '', cricketRole: '', phone: '', jerseyNumber: '', bio: '' };

export default function Players() {
  const { isAdmin } = useAuth();
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const load = () => api.get('/users')
    .then(r => setPlayers(r.data))
    .catch(() => {})
    .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleAdd = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      await api.post('/users', {
        ...form,
        jerseyNumber: form.jerseyNumber ? parseInt(form.jerseyNumber) : null,
        cricketRole: form.cricketRole || null,
      });
      setShowModal(false);
      setForm(emptyForm);
      setMsg('Player added successfully!');
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add player.');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Remove ${name} from the squad? They will lose access.`)) return;
    try {
      await api.delete(`/users/${id}`);
      setMsg(`${name} has been removed.`);
      load();
    } catch { setMsg('Failed to remove player.'); }
  };

  const roles = ['ALL', ...CRICKET_ROLES];
  const filtered = filter === 'ALL' ? players : players.filter(p => p.cricketRole === filter);

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '2rem 1.25rem' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Players</h1>
          <p className="page-subtitle">{players.length} registered member{players.length !== 1 ? 's' : ''}</p>
        </div>
        {isAdmin && (
          <button className="btn btn-primary" onClick={() => { setForm(emptyForm); setError(''); setShowModal(true); }}>
            + Add Player
          </button>
        )}
      </div>

      {msg && (
        <div className="alert alert-success" style={{ marginBottom: '1rem' }}>
          {msg}
          <button onClick={() => setMsg('')} style={{ float: 'right', background: 'none', fontWeight: 700, cursor: 'pointer' }}>×</button>
        </div>
      )}

      {/* Role filter pills */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        {roles.map(r => (
          <button key={r} onClick={() => setFilter(r)}
            className={`btn btn-sm ${filter === r ? 'btn-primary' : 'btn-outline'}`}>
            {r.replace('_', ' ')}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loading-center"><div className="spinner" /></div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>👥</div>
          <p>No players found.{isAdmin && filter === 'ALL' && ' Click "+ Add Player" to register one.'}</p>
        </div>
      ) : (
        <div className="grid-4">
          {filtered.map(p => (
            <div key={p.id} className="card" style={{ textAlign: 'center', padding: '1.5rem 1rem', position: 'relative' }}>
              {/* Admin delete button */}
              {isAdmin && p.role !== 'ADMIN' && (
                <button
                  onClick={() => handleDelete(p.id, p.name)}
                  title="Remove player"
                  style={{ position: 'absolute', top: '0.6rem', right: '0.6rem', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem', color: 'var(--text-muted)', lineHeight: 1, padding: '0.25rem' }}
                  onMouseEnter={e => e.currentTarget.style.color = 'var(--danger)'}
                  onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
                >
                  🗑
                </button>
              )}

              {/* Avatar */}
              <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'var(--primary)', margin: '0 auto 1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'relative' }}>
                {p.photoPath
                  ? <img src={`/photos/${p.photoPath}`} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : <span style={{ color: '#fff', fontWeight: 800, fontSize: '2rem' }}>{p.name?.charAt(0)}</span>}
                {p.jerseyNumber && (
                  <span style={{ position: 'absolute', bottom: 0, right: 0, background: 'var(--accent)', color: '#fff', fontSize: '0.65rem', fontWeight: 700, borderRadius: 999, padding: '1px 5px', border: '2px solid #fff' }}>#{p.jerseyNumber}</span>
                )}
              </div>

              <h4 style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '0.4rem' }}>{p.name}</h4>
              {p.phone && <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.3rem' }}>📞 {p.phone}</p>}
              <div style={{ display: 'flex', gap: '0.3rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                {p.cricketRole && <span className={`badge ${roleColor(p.cricketRole)}`}>{p.cricketRole.replace('_', ' ')}</span>}
                {p.role === 'ADMIN' && <span className="badge badge-yellow">Captain</span>}
              </div>
              {p.bio && <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.6rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{p.bio}</p>}
            </div>
          ))}
        </div>
      )}

      {/* Add Player Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">👤 Add New Player</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleAdd}>
              <div className="form-group">
                <label>Full Name *</label>
                <input className="form-control" value={form.name} onChange={e => set('name', e.target.value)} required placeholder="e.g. Virat Kumar" />
              </div>
              <div className="form-group">
                <label>Email Address *</label>
                <input className="form-control" type="email" value={form.email} onChange={e => set('email', e.target.value)} required placeholder="player@example.com" />
              </div>
              <div className="form-group">
                <label>Password *</label>
                <input className="form-control" type="password" value={form.password} onChange={e => set('password', e.target.value)} required placeholder="Min 6 characters" minLength={6} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
                <div className="form-group">
                  <label>Cricket Role</label>
                  <select className="form-control" value={form.cricketRole} onChange={e => set('cricketRole', e.target.value)}>
                    <option value="">Select role</option>
                    {CRICKET_ROLES.map(r => <option key={r} value={r}>{r.replace('_', ' ')}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Jersey Number</label>
                  <input className="form-control" type="number" min={1} max={99} value={form.jerseyNumber} onChange={e => set('jerseyNumber', e.target.value)} placeholder="e.g. 18" />
                </div>
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input className="form-control" type="tel" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="(614) 555-0100" />
              </div>
              <div className="form-group">
                <label>Bio</label>
                <textarea className="form-control" rows={2} value={form.bio} onChange={e => set('bio', e.target.value)} style={{ resize: 'vertical' }} placeholder="Brief description..." />
              </div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                📧 The player can log in with their email and this password.
              </p>
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Adding...' : 'Add Player'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
