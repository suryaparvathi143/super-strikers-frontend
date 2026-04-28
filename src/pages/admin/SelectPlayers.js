import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../../api/axios';

const roleColor = r => ({ BATSMAN: 'badge-blue', BOWLER: 'badge-red', ALL_ROUNDER: 'badge-green', WICKET_KEEPER: 'badge-yellow' }[r] || 'badge-gray');

export default function SelectPlayers() {
  const { matchId } = useParams();
  const navigate = useNavigate();
  const [match, setMatch] = useState(null);
  const [voters, setVoters] = useState([]);
  const [allPlayers, setAllPlayers] = useState([]);
  const [selected, setSelected] = useState(new Set());
  const [tab, setTab] = useState('available');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get(`/matches/${matchId}`),
      api.get(`/matches/${matchId}/votes`),
      api.get(`/matches/${matchId}/selections`),
      api.get('/users'),
    ]).then(([m, v, s, u]) => {
      setMatch(m.data.match);
      setVoters(v.data);
      setAllPlayers(u.data);
      setSelected(new Set(s.data.map(p => p.id)));
    }).catch(err => {
      setError(err.response?.data?.message || 'Failed to load match data.');
    });
  }, [matchId]);

  const toggle = (id) => {
    setSelected(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleSave = async () => {
    setSaving(true); setError('');
    try {
      await api.post(`/matches/${matchId}/selections`, { playerIds: Array.from(selected) });
      setConfirmed(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save. Make sure you are logged in as captain.');
    } finally { setSaving(false); }
  };

  const displayPlayers = tab === 'available' ? voters : allPlayers;

  const PlayerRow = ({ p }) => {
    const isSelected = selected.has(p.id);
    const hasVoted = voters.some(v => v.id === p.id);
    return (
      <div onClick={() => toggle(p.id)} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.9rem 1rem', background: isSelected ? '#d4f5df' : '#fff', border: `2px solid ${isSelected ? 'var(--primary)' : 'var(--border)'}`, borderRadius: 10, cursor: 'pointer', transition: 'all 0.15s', userSelect: 'none' }}>
        <div style={{ width: 40, height: 40, borderRadius: '50%', background: isSelected ? 'var(--primary)' : '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, overflow: 'hidden', transition: 'background 0.15s' }}>
          {p.photoPath
            ? <img src={`/photos/${p.photoPath}`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            : <span style={{ color: isSelected ? '#fff' : '#888', fontWeight: 700, fontSize: '0.95rem' }}>{p.name?.charAt(0)}</span>}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            {p.name}
            {p.jerseyNumber && <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>#{p.jerseyNumber}</span>}
          </div>
          <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap', marginTop: '0.2rem' }}>
            {p.cricketRole && <span className={`badge ${roleColor(p.cricketRole)}`} style={{ fontSize: '0.7rem' }}>{p.cricketRole.replace('_', ' ')}</span>}
            {hasVoted && tab === 'all' && <span className="badge badge-green" style={{ fontSize: '0.7rem' }}>✅ Available</span>}
          </div>
        </div>
        <div style={{ fontSize: '1.4rem', color: isSelected ? 'var(--primary)' : '#ccc' }}>{isSelected ? '✅' : '○'}</div>
      </div>
    );
  };

  if (!match && !error) return <div className="loading-center"><div className="spinner" /></div>;

  // Success screen after confirming
  if (confirmed) {
    const selectedList = allPlayers.filter(p => selected.has(p.id));
    return (
      <div style={{ maxWidth: 700, margin: '0 auto', padding: '2rem 1.25rem' }}>
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
          <div style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>🎉</div>
          <h2 style={{ fontWeight: 800, color: 'var(--primary-dark)', marginBottom: '0.5rem' }}>Squad Confirmed!</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
            {selected.size} players selected for the match vs <strong>{match.opponentTeam}</strong>
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '2rem', textAlign: 'left' }}>
            {selectedList.map(p => (
              <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.6rem 0.8rem', background: 'var(--bg)', borderRadius: 8 }}>
                <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
                  {p.photoPath
                    ? <img src={`/photos/${p.photoPath}`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    : <span style={{ color: '#fff', fontWeight: 700 }}>{p.name?.charAt(0)}</span>}
                </div>
                <span style={{ fontWeight: 600 }}>{p.name}</span>
                {p.cricketRole && <span className={`badge ${roleColor(p.cricketRole)}`} style={{ fontSize: '0.7rem' }}>{p.cricketRole.replace('_', ' ')}</span>}
                {p.jerseyNumber && <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: 'auto' }}>#{p.jerseyNumber}</span>}
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn btn-outline" onClick={() => setConfirmed(false)}>← Edit Selection</button>
            <button className="btn btn-primary" onClick={() => navigate(`/matches/${matchId}`)}>View Match Page →</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '2rem 1.25rem' }}>
      {match && (
        <Link to={`/tournaments/${match.tournamentId}`} style={{ color: 'var(--primary)', fontSize: '0.87rem', display: 'block', marginBottom: '0.75rem' }}>
          ← {match.tournamentName}
        </Link>
      )}

      <div className="card" style={{ marginBottom: '1.5rem', background: 'linear-gradient(135deg, var(--primary-dark), var(--primary))', color: '#fff' }}>
        <h2 style={{ fontWeight: 800, fontSize: '1.4rem' }}>👥 Select Squad</h2>
        {match && <>
          <p style={{ opacity: 0.85, marginTop: '0.25rem' }}>vs {match.opponentTeam} • {match.venue}</p>
          <p style={{ opacity: 0.75, fontSize: '0.87rem', marginTop: '0.25rem' }}>
            📅 {new Date(match.matchDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            {match.matchTime && ` 🕐 ${match.matchTime.substring(0, 5)}`}
          </p>
        </>}
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: '1rem' }}>{error}</div>}

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <span style={{ fontWeight: 700, color: 'var(--primary-dark)', fontSize: '1.05rem' }}>{selected.size} players selected</span>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginLeft: '0.5rem' }}>({voters.length} voted available)</span>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button onClick={() => setTab('available')} className={`btn btn-sm ${tab === 'available' ? 'btn-primary' : 'btn-outline'}`}>
              ✅ Available ({voters.length})
            </button>
            <button onClick={() => setTab('all')} className={`btn btn-sm ${tab === 'all' ? 'btn-primary' : 'btn-outline'}`}>
              All ({allPlayers.length})
            </button>
          </div>
        </div>

        {displayPlayers.length === 0 ? (
          <div className="empty-state" style={{ padding: '2rem' }}>
            <p>No players {tab === 'available' ? 'voted available' : 'registered'} yet.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '55vh', overflowY: 'auto', paddingRight: '0.25rem' }}>
            {displayPlayers.map(p => <PlayerRow key={p.id} p={p} />)}
          </div>
        )}

        <div style={{ marginTop: '1.25rem', display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', borderTop: '1px solid var(--border)', paddingTop: '1.25rem', flexWrap: 'wrap' }}>
          <button className="btn btn-outline" onClick={() => setSelected(new Set())}>Clear All</button>
          <button className="btn btn-outline" onClick={() => setSelected(new Set(voters.map(v => v.id)))}>Select All Available</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving || selected.size === 0}>
            {saving ? 'Saving…' : `Confirm Squad (${selected.size})`}
          </button>
        </div>
      </div>
    </div>
  );
}
