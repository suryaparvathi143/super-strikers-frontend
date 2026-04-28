import React, { useEffect, useState } from 'react';
import api from '../../api/axios';

const roleColor = r => ({ BATSMAN: 'badge-blue', BOWLER: 'badge-red', ALL_ROUNDER: 'badge-green', WICKET_KEEPER: 'badge-yellow' }[r] || 'badge-gray');

export default function AdminPlayers() {
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const load = () => api.get('/users').then(r => setPlayers(r.data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const handleDeactivate = async (id, name) => {
    if (!window.confirm(`Deactivate ${name}? They will lose access.`)) return;
    try { await api.delete(`/users/${id}`); setMsg(`${name} deactivated.`); load(); }
    catch { setMsg('Failed to deactivate.'); }
  };

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '2rem 1.25rem' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Players</h1>
          <p className="page-subtitle">{players.length} registered members</p>
        </div>
      </div>
      {msg && <div className="alert alert-info">{msg}</div>}
      {loading ? (
        <div className="loading-center"><div className="spinner" /></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {players.map(p => (
            <div key={p.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
                {p.photoPath ? <img src={`/photos/${p.photoPath}`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : <span style={{ color: '#fff', fontWeight: 700, fontSize: '1.2rem' }}>{p.name?.charAt(0)}</span>}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {p.name}
                  {p.jerseyNumber && <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>#{p.jerseyNumber}</span>}
                  {p.role === 'ADMIN' && <span className="badge badge-yellow">Captain</span>}
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{p.email}</div>
                <div style={{ marginTop: '0.3rem', display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
                  {p.cricketRole && <span className={`badge ${roleColor(p.cricketRole)}`}>{p.cricketRole.replace('_', ' ')}</span>}
                  {p.phone && <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>📞 {p.phone}</span>}
                </div>
              </div>
              {p.role !== 'ADMIN' && (
                <button className="btn btn-danger btn-sm" onClick={() => handleDeactivate(p.id, p.name)}>Deactivate</button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
