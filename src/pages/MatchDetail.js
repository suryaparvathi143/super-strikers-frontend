import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const roleColor = r => ({ BATSMAN: 'badge-blue', BOWLER: 'badge-red', ALL_ROUNDER: 'badge-green', WICKET_KEEPER: 'badge-yellow' }[r] || 'badge-gray');

export default function MatchDetail() {
  const { id } = useParams();
  const { user, requireLogin } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(false);
  const [msg, setMsg] = useState('');

  const load = useCallback(() => {
    api.get(`/matches/${id}`).then(r => setData(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const doVote = async (available) => {
    setVoting(true);
    try {
      await api.post(`/matches/${id}/vote`, { available });
      setMsg(available ? '✅ You voted as available!' : 'You marked yourself as unavailable.');
      load();
    } catch { setMsg('Failed to submit vote.'); }
    finally { setVoting(false); }
  };

  const handleVote = (available) => requireLogin(() => doVote(available))();

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;
  if (!data) return <div className="empty-state"><p>Match not found.</p></div>;

  const { match, selectedPlayers } = data;

  const PlayerCard = ({ p }) => (
    <div style={{ background: '#fff', border: '1.5px solid var(--border)', borderRadius: 10, padding: '1rem', display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
      <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
        {p.photoPath ? <img src={`/photos/${p.photoPath}`} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          : <span style={{ color: '#fff', fontWeight: 700, fontSize: '1.1rem' }}>{p.name?.charAt(0)}</span>}
      </div>
      <div>
        <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{p.name}</div>
        {p.cricketRole && <span className={`badge ${roleColor(p.cricketRole)}`} style={{ fontSize: '0.72rem', marginTop: '0.2rem' }}>{p.cricketRole.replace('_', ' ')}</span>}
        {p.jerseyNumber && <span style={{ marginLeft: 4, fontSize: '0.75rem', color: 'var(--text-muted)' }}>#{p.jerseyNumber}</span>}
      </div>
    </div>
  );

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '2rem 1.25rem' }}>
      {/* Match Header */}
      <div className="card" style={{ background: 'linear-gradient(135deg, var(--primary-dark), var(--primary))', color: '#fff', marginBottom: '1.5rem' }}>
        <Link to={`/tournaments/${match.tournamentId}`} style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.85rem', display: 'block', marginBottom: '0.75rem' }}>← {match.tournamentName}</Link>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', alignItems: 'flex-start' }}>
          <div>
            {match.matchNumber && <div style={{ opacity: 0.75, fontSize: '0.85rem', marginBottom: '0.3rem' }}>Match #{match.matchNumber}</div>}
            <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Super Strikers</h1>
            <div style={{ fontSize: '1.1rem', opacity: 0.85, margin: '0.25rem 0' }}>vs</div>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 700 }}>{match.opponentTeam}</h2>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span className={`badge ${match.status === 'UPCOMING' ? 'badge-blue' : match.status === 'COMPLETED' ? 'badge-gray' : 'badge-green'}`}>{match.status.replace('_', ' ')}</span>
            <div style={{ marginTop: '0.75rem', fontSize: '0.9rem', opacity: 0.85 }}>
              <div>📅 {new Date(match.matchDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</div>
              {match.matchTime && <div>🕐 {match.matchTime.substring(0, 5)}</div>}
              <div>📍 {match.venue}</div>
              {match.matchType && <div>🏏 {match.matchType}</div>}
            </div>
          </div>
        </div>
        {match.result && <div style={{ marginTop: '1rem', background: 'rgba(255,255,255,0.15)', borderRadius: 8, padding: '0.6rem 1rem', fontWeight: 600 }}>Result: {match.result}</div>}
      </div>

      {/* Voting — shown to everyone, login modal triggers if not signed in */}
      {match.status === 'UPCOMING' && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ fontWeight: 700, marginBottom: '0.5rem', color: 'var(--primary-dark)' }}>Your Availability</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>
            {user
              ? match.votingDeadline
                ? `Vote deadline: ${new Date(match.votingDeadline).toLocaleString()}`
                : 'Let the captain know if you can play.'
              : 'Sign in to vote your availability for this match.'}
          </p>
          {msg && <div className="alert alert-success" style={{ marginBottom: '0.75rem' }}>{msg}</div>}
          {user && match.userVoted && <div className="alert alert-info" style={{ marginBottom: '0.75rem' }}>You've already voted for this match. You can update it below.</div>}
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={() => handleVote(true)} disabled={voting}>✅ I'm Available</button>
            <button className="btn btn-danger" onClick={() => handleVote(false)} disabled={voting}>❌ Unavailable</button>
          </div>
        </div>
      )}

      {/* Notes */}
      {match.notes && (
        <div className="card" style={{ marginBottom: '1.5rem', background: '#fffbeb', borderLeft: '4px solid var(--accent)' }}>
          <h4 style={{ fontWeight: 600, marginBottom: '0.4rem' }}>📝 Match Notes</h4>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{match.notes}</p>
        </div>
      )}

      {/* Selected Players */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <div>
            <h3 style={{ fontWeight: 700, color: 'var(--primary-dark)', fontSize: '1.15rem' }}>Selected Squad</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.87rem' }}>{selectedPlayers.length} player{selectedPlayers.length !== 1 ? 's' : ''} selected by captain</p>
          </div>
          {user && match.userSelected && <span className="badge badge-green" style={{ fontSize: '0.82rem' }}>🎉 You're in the squad!</span>}
        </div>
        {selectedPlayers.length === 0 ? (
          <div className="empty-state" style={{ padding: '2rem' }}>
            <p style={{ fontSize: '0.95rem' }}>Squad not announced yet.</p>
          </div>
        ) : (
          <div className="grid-3">
            {selectedPlayers.map(p => <PlayerCard key={p.id} p={p} />)}
          </div>
        )}
      </div>
    </div>
  );
}
