import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ tournaments: 0, matches: 0, players: 0 });
  const [tournaments, setTournaments] = useState([]);

  useEffect(() => {
    Promise.all([api.get('/tournaments'), api.get('/users')]).then(([t, u]) => {
      setTournaments(t.data);
      const totalMatches = t.data.reduce((s, x) => s + (x.matchCount || 0), 0);
      setStats({ tournaments: t.data.length, matches: totalMatches, players: u.data.length });
    });
  }, []);

  const StatCard = ({ icon, label, value, color }) => (
    <div className="card" style={{ textAlign: 'center', borderTop: `4px solid ${color}` }}>
      <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>{icon}</div>
      <div style={{ fontSize: '2rem', fontWeight: 800, color }}>{value}</div>
      <div style={{ color: 'var(--text-muted)', fontWeight: 500 }}>{label}</div>
    </div>
  );

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '2rem 1.25rem' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">Manage Super Strikers Cricket Club</p>
        </div>
      </div>

      <div className="grid-3" style={{ marginBottom: '2.5rem' }}>
        <StatCard icon="🏆" label="Tournaments" value={stats.tournaments} color="var(--primary)" />
        <StatCard icon="📅" label="Total Matches" value={stats.matches} color="var(--accent)" />
        <StatCard icon="👥" label="Players" value={stats.players} color="#8b5cf6" />
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: '1.25rem', color: 'var(--primary-dark)' }}>Quick Actions</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <Link to="/admin/tournaments" className="btn btn-primary">🏆 Manage Tournaments</Link>
            <Link to="/admin/players" className="btn btn-outline">👥 Manage Players</Link>
          </div>
        </div>

        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: '1.25rem', color: 'var(--primary-dark)' }}>Tournaments</h3>
          {tournaments.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No tournaments yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {tournaments.slice(0, 5).map(t => (
                <Link key={t.id} to={`/admin/tournaments/${t.id}/matches`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem 0.8rem', background: 'var(--bg)', borderRadius: 8, textDecoration: 'none', color: 'inherit' }}>
                  <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{t.name}</span>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{t.matchCount} matches</span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 600 }}>Manage →</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
