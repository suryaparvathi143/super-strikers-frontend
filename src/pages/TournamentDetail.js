import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const statusBadge = s => ({ UPCOMING: 'badge-blue', IN_PROGRESS: 'badge-green', COMPLETED: 'badge-gray', CANCELLED: 'badge-red', POSTPONED: 'badge-yellow' }[s] || 'badge-gray');
const T_STATUSES = ['UPCOMING', 'ONGOING', 'COMPLETED', 'CANCELLED'];
const M_STATUSES = ['UPCOMING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'POSTPONED'];
const TYPES = ['T20', 'ODI', 'Test', 'T10', 'Friendly'];
const emptyMatch = { matchNumber: '', opponentTeam: '', venue: 'Columbus Cricket Ground', matchDate: '', matchTime: '', status: 'UPCOMING', matchType: 'T20', votingDeadline: '', notes: '', result: '' };

export default function TournamentDetail() {
  const { id } = useParams();
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [tournament, setTournament] = useState(null);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  // Tournament edit modal
  const [showTEdit, setShowTEdit] = useState(false);
  const [tForm, setTForm] = useState({});
  const [tSaving, setTSaving] = useState(false);
  const [tError, setTError] = useState('');

  // Match modal
  const [showMModal, setShowMModal] = useState(false);
  const [editingMatch, setEditingMatch] = useState(null);
  const [mForm, setMForm] = useState(emptyMatch);
  const [mSaving, setMSaving] = useState(false);
  const [mError, setMError] = useState('');

  const load = useCallback(() => {
    Promise.all([api.get(`/tournaments/${id}`), api.get(`/tournaments/${id}/matches`)])
      .then(([t, m]) => { setTournament(t.data); setMatches(m.data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => { load(); }, [load]);

  // Tournament edit
  const openTEdit = () => {
    setTForm({ name: tournament.name, location: tournament.location || '', description: tournament.description || '', startDate: tournament.startDate || '', endDate: tournament.endDate || '', status: tournament.status, organizer: tournament.organizer || '' });
    setTError(''); setShowTEdit(true);
  };
  const handleTSave = async (e) => {
    e.preventDefault(); setTSaving(true); setTError('');
    try {
      await api.put(`/tournaments/${id}`, { ...tForm, startDate: tForm.startDate || null, endDate: tForm.endDate || null });
      setShowTEdit(false); load();
    } catch (err) { setTError(err.response?.data?.message || 'Save failed.'); }
    finally { setTSaving(false); }
  };
  const handleTDelete = async () => {
    if (!window.confirm('Delete this tournament and all its matches?')) return;
    await api.delete(`/tournaments/${id}`);
    navigate('/tournaments');
  };

  // Match add/edit
  const openAddMatch = () => { setMForm(emptyMatch); setEditingMatch(null); setMError(''); setShowMModal(true); };
  const openEditMatch = (m) => {
    setMForm({ matchNumber: m.matchNumber || '', opponentTeam: m.opponentTeam, venue: m.venue, matchDate: m.matchDate, matchTime: m.matchTime || '', status: m.status, matchType: m.matchType || 'T20', votingDeadline: m.votingDeadline ? m.votingDeadline.substring(0, 16) : '', notes: m.notes || '', result: m.result || '' });
    setEditingMatch(m); setMError(''); setShowMModal(true);
  };
  const handleMSave = async (e) => {
    e.preventDefault(); setMSaving(true); setMError('');
    try {
      const payload = { ...mForm, matchNumber: mForm.matchNumber ? parseInt(mForm.matchNumber) : null, matchTime: mForm.matchTime || null, votingDeadline: mForm.votingDeadline || null };
      if (editingMatch) await api.put(`/matches/${editingMatch.id}`, payload);
      else await api.post(`/tournaments/${id}/matches`, payload);
      setShowMModal(false); load();
    } catch (err) { setMError(err.response?.data?.message || 'Save failed.'); }
    finally { setMSaving(false); }
  };
  const handleMDelete = async (matchId) => {
    if (!window.confirm('Delete this match?')) return;
    await api.delete(`/matches/${matchId}`); load();
  };

  const setM = (k, v) => setMForm(f => ({ ...f, [k]: v }));
  const setT = (k, v) => setTForm(f => ({ ...f, [k]: v }));

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;
  if (!tournament) return <div className="empty-state"><p>Tournament not found.</p></div>;

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '2rem 1.25rem' }}>
      {/* Tournament Header */}
      <div className="card" style={{ marginBottom: '2rem', background: 'linear-gradient(135deg, var(--primary-dark), var(--primary))', color: '#fff' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ flex: 1 }}>
            <Link to="/tournaments" style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.85rem', marginBottom: '0.75rem', display: 'block' }}>← Back to Tournaments</Link>
            <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.5rem' }}>{tournament.name}</h1>
            {tournament.location && <p style={{ opacity: 0.85 }}>📍 {tournament.location}</p>}
            {tournament.organizer && <p style={{ opacity: 0.75, fontSize: '0.9rem' }}>Organized by {tournament.organizer}</p>}
            {tournament.description && <p style={{ opacity: 0.8, marginTop: '0.5rem', fontSize: '0.95rem' }}>{tournament.description}</p>}
          </div>
          <div style={{ textAlign: 'right' }}>
            <span className={`badge ${statusBadge(tournament.status)}`} style={{ fontSize: '0.85rem' }}>{tournament.status}</span>
            {tournament.startDate && (
              <p style={{ marginTop: '0.5rem', opacity: 0.8, fontSize: '0.87rem' }}>
                {new Date(tournament.startDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                {tournament.endDate && <><br />to {new Date(tournament.endDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</>}
              </p>
            )}
            {/* Admin controls */}
            {isAdmin && (
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                <button className="btn btn-sm" style={{ background: 'rgba(255,255,255,0.2)', color: '#fff', border: '1px solid rgba(255,255,255,0.4)' }} onClick={openTEdit}>✏️ Edit</button>
                <button className="btn btn-sm" style={{ background: 'rgba(220,38,38,0.75)', color: '#fff' }} onClick={handleTDelete}>🗑 Delete</button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Match Schedule */}
      <div className="page-header">
        <div>
          <h2 className="page-title">Match Schedule</h2>
          <p className="page-subtitle">{matches.length} match{matches.length !== 1 ? 'es' : ''} scheduled</p>
        </div>
        {isAdmin && (
          <button className="btn btn-primary" onClick={openAddMatch}>+ Add Match</button>
        )}
      </div>

      {matches.length === 0 ? (
        <div className="empty-state">
          <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>📅</div>
          <p>No matches scheduled yet.{isAdmin && ' Click "+ Add Match" to schedule one.'}</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {matches.map(m => (
            <div key={m.id} className="card" style={{ border: '1.5px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                {/* Left: match info — clickable */}
                <Link to={`/matches/${m.id}`} style={{ textDecoration: 'none', color: 'inherit', display: 'flex', alignItems: 'center', gap: '1.25rem', flex: 1 }}>
                  {m.matchNumber && (
                    <div style={{ background: 'var(--primary)', color: '#fff', borderRadius: '50%', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.9rem', flexShrink: 0 }}>#{m.matchNumber}</div>
                  )}
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>vs {m.opponentTeam}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.2rem' }}>
                      📍 {m.venue}
                      {m.matchType && <span style={{ marginLeft: '0.75rem', background: 'var(--bg)', padding: '0.1rem 0.5rem', borderRadius: 4, fontSize: '0.78rem' }}>{m.matchType}</span>}
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                      📅 {new Date(m.matchDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                      {m.matchTime && <span style={{ marginLeft: '0.5rem' }}>🕐 {m.matchTime.substring(0, 5)}</span>}
                    </div>
                    <div style={{ marginTop: '0.4rem', display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                      <span className={`badge ${statusBadge(m.status)}`}>{m.status.replace('_', ' ')}</span>
                      {m.selectedCount > 0 && <span className="badge badge-green">✅ {m.selectedCount} selected</span>}
                      <span className="badge badge-blue">👍 {m.voteCount} available</span>
                    </div>
                    {m.result && <div style={{ marginTop: '0.3rem', fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 600 }}>Result: {m.result}</div>}
                  </div>
                </Link>

                {/* Right: admin actions */}
                {isAdmin && (
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', flexShrink: 0 }}>
                    <Link to={`/admin/matches/${m.id}/select`} className="btn btn-accent btn-sm">👥 Select Squad</Link>
                    <button className="btn btn-outline btn-sm" onClick={() => openEditMatch(m)}>✏️ Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleMDelete(m.id)}>🗑</button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Tournament Modal */}
      {showTEdit && (
        <div className="modal-overlay" onClick={() => setShowTEdit(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">✏️ Edit Tournament</h3>
              <button className="modal-close" onClick={() => setShowTEdit(false)}>×</button>
            </div>
            {tError && <div className="alert alert-error">{tError}</div>}
            <form onSubmit={handleTSave}>
              <div className="form-group">
                <label>Tournament Name *</label>
                <input className="form-control" value={tForm.name} onChange={e => setT('name', e.target.value)} required />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
                <div className="form-group">
                  <label>Location</label>
                  <input className="form-control" value={tForm.location} onChange={e => setT('location', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Organizer</label>
                  <input className="form-control" value={tForm.organizer} onChange={e => setT('organizer', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Start Date</label>
                  <input className="form-control" type="date" value={tForm.startDate} onChange={e => setT('startDate', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>End Date</label>
                  <input className="form-control" type="date" value={tForm.endDate} onChange={e => setT('endDate', e.target.value)} />
                </div>
              </div>
              <div className="form-group">
                <label>Status</label>
                <select className="form-control" value={tForm.status} onChange={e => setT('status', e.target.value)}>
                  {T_STATUSES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea className="form-control" rows={3} value={tForm.description} onChange={e => setT('description', e.target.value)} style={{ resize: 'vertical' }} />
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowTEdit(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={tSaving}>{tSaving ? 'Saving...' : 'Save Changes'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit Match Modal */}
      {showMModal && (
        <div className="modal-overlay" onClick={() => setShowMModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{editingMatch ? '✏️ Edit Match' : '📅 Add Match'}</h3>
              <button className="modal-close" onClick={() => setShowMModal(false)}>×</button>
            </div>
            {mError && <div className="alert alert-error">{mError}</div>}
            <form onSubmit={handleMSave}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
                <div className="form-group">
                  <label>Match #</label>
                  <input className="form-control" type="number" value={mForm.matchNumber} onChange={e => setM('matchNumber', e.target.value)} placeholder="1" />
                </div>
                <div className="form-group">
                  <label>Match Type</label>
                  <select className="form-control" value={mForm.matchType} onChange={e => setM('matchType', e.target.value)}>
                    {TYPES.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Opponent Team *</label>
                <input className="form-control" value={mForm.opponentTeam} onChange={e => setM('opponentTeam', e.target.value)} required placeholder="e.g. Dayton Dragons" />
              </div>
              <div className="form-group">
                <label>Venue *</label>
                <input className="form-control" value={mForm.venue} onChange={e => setM('venue', e.target.value)} required />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
                <div className="form-group">
                  <label>Match Date *</label>
                  <input className="form-control" type="date" value={mForm.matchDate} onChange={e => setM('matchDate', e.target.value)} required />
                </div>
                <div className="form-group">
                  <label>Time</label>
                  <input className="form-control" type="time" value={mForm.matchTime} onChange={e => setM('matchTime', e.target.value)} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
                <div className="form-group">
                  <label>Status</label>
                  <select className="form-control" value={mForm.status} onChange={e => setM('status', e.target.value)}>
                    {M_STATUSES.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Voting Deadline</label>
                  <input className="form-control" type="datetime-local" value={mForm.votingDeadline} onChange={e => setM('votingDeadline', e.target.value)} />
                </div>
              </div>
              {editingMatch && (
                <div className="form-group">
                  <label>Result</label>
                  <input className="form-control" value={mForm.result} onChange={e => setM('result', e.target.value)} placeholder="e.g. Won by 5 wickets" />
                </div>
              )}
              <div className="form-group">
                <label>Notes</label>
                <textarea className="form-control" rows={2} value={mForm.notes} onChange={e => setM('notes', e.target.value)} style={{ resize: 'vertical' }} />
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowMModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={mSaving}>{mSaving ? 'Saving...' : editingMatch ? 'Save Changes' : 'Add Match'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
