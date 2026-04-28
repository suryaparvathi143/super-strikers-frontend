import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axios';

const STATUSES = ['UPCOMING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'POSTPONED'];
const TYPES = ['T20', 'ODI', 'Test', 'T10', 'Friendly'];
const empty = { matchNumber: '', opponentTeam: '', venue: 'Columbus Cricket Ground', matchDate: '', matchTime: '', status: 'UPCOMING', matchType: 'T20', votingDeadline: '', notes: '', result: '' };

export default function ManageMatches() {
  const { tournamentId } = useParams();
  const [tournament, setTournament] = useState(null);
  const [matches, setMatches] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = () => Promise.all([
    api.get(`/tournaments/${tournamentId}`),
    api.get(`/tournaments/${tournamentId}/matches`),
  ]).then(([t, m]) => { setTournament(t.data); setMatches(m.data); });

  useEffect(() => { load(); }, [tournamentId]);

  const openCreate = () => { setForm(empty); setEditing(null); setError(''); setShowModal(true); };
  const openEdit = (m) => {
    setForm({ matchNumber: m.matchNumber || '', opponentTeam: m.opponentTeam, venue: m.venue, matchDate: m.matchDate, matchTime: m.matchTime || '', status: m.status, matchType: m.matchType || 'T20', votingDeadline: m.votingDeadline ? m.votingDeadline.substring(0, 16) : '', notes: m.notes || '', result: m.result || '' });
    setEditing(m); setError(''); setShowModal(true);
  };
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      const payload = { ...form, matchNumber: form.matchNumber ? parseInt(form.matchNumber) : null, matchTime: form.matchTime || null, votingDeadline: form.votingDeadline || null };
      if (editing) await api.put(`/matches/${editing.id}`, payload);
      else await api.post(`/tournaments/${tournamentId}/matches`, payload);
      setShowModal(false); load();
    } catch (err) { setError(err.response?.data?.message || 'Save failed.'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this match?')) return;
    await api.delete(`/matches/${id}`); load();
  };

  const statusBadge = s => ({ UPCOMING: 'badge-blue', IN_PROGRESS: 'badge-green', COMPLETED: 'badge-gray', CANCELLED: 'badge-red', POSTPONED: 'badge-yellow' }[s] || 'badge-gray');

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '2rem 1.25rem' }}>
      <div className="page-header">
        <div>
          <Link to="/admin/tournaments" style={{ color: 'var(--primary)', fontSize: '0.87rem', display: 'block', marginBottom: '0.4rem' }}>← Tournaments</Link>
          <h1 className="page-title">{tournament?.name}</h1>
          <p className="page-subtitle">Manage match schedule — {matches.length} matches</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ Add Match</button>
      </div>

      {matches.length === 0 ? (
        <div className="empty-state"><div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>📅</div><p>No matches yet. Add your first match!</p></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          {matches.map(m => (
            <div key={m.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem' }}>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                  {m.matchNumber && <div style={{ background: 'var(--primary)', color: '#fff', borderRadius: '50%', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.85rem', flexShrink: 0 }}>#{m.matchNumber}</div>}
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>vs {m.opponentTeam}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                      📅 {new Date(m.matchDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                      {m.matchTime && ` 🕐 ${m.matchTime.substring(0, 5)}`}
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>📍 {m.venue} {m.matchType && `• ${m.matchType}`}</div>
                    <div style={{ marginTop: '0.4rem', display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                      <span className={`badge ${statusBadge(m.status)}`}>{m.status.replace('_', ' ')}</span>
                      <span className="badge badge-blue">👍 {m.voteCount} votes</span>
                      <span className="badge badge-green">✅ {m.selectedCount} selected</span>
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <Link to={`/admin/matches/${m.id}/select`} className="btn btn-accent btn-sm">Select Squad</Link>
                  <button className="btn btn-outline btn-sm" onClick={() => openEdit(m)}>Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(m.id)}>Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{editing ? 'Edit Match' : 'New Match'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleSave}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
                <div className="form-group">
                  <label>Match # (optional)</label>
                  <input className="form-control" type="number" value={form.matchNumber} onChange={e => set('matchNumber', e.target.value)} placeholder="1" />
                </div>
                <div className="form-group">
                  <label>Match Type</label>
                  <select className="form-control" value={form.matchType} onChange={e => set('matchType', e.target.value)}>
                    {TYPES.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Opponent Team *</label>
                <input className="form-control" value={form.opponentTeam} onChange={e => set('opponentTeam', e.target.value)} required placeholder="e.g. Dayton Dragons" />
              </div>
              <div className="form-group">
                <label>Venue *</label>
                <input className="form-control" value={form.venue} onChange={e => set('venue', e.target.value)} required />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
                <div className="form-group">
                  <label>Match Date *</label>
                  <input className="form-control" type="date" value={form.matchDate} onChange={e => set('matchDate', e.target.value)} required />
                </div>
                <div className="form-group">
                  <label>Time</label>
                  <input className="form-control" type="time" value={form.matchTime} onChange={e => set('matchTime', e.target.value)} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
                <div className="form-group">
                  <label>Status</label>
                  <select className="form-control" value={form.status} onChange={e => set('status', e.target.value)}>
                    {STATUSES.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Voting Deadline</label>
                  <input className="form-control" type="datetime-local" value={form.votingDeadline} onChange={e => set('votingDeadline', e.target.value)} />
                </div>
              </div>
              {editing && <div className="form-group">
                <label>Result</label>
                <input className="form-control" value={form.result} onChange={e => set('result', e.target.value)} placeholder="e.g. Won by 5 wickets" />
              </div>}
              <div className="form-group">
                <label>Notes</label>
                <textarea className="form-control" rows={2} value={form.notes} onChange={e => set('notes', e.target.value)} style={{ resize: 'vertical' }} />
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Match'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
