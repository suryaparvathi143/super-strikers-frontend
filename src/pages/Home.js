import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import './Home.css';

const statusBadge = s => {
  const map = { UPCOMING: 'badge-blue', ONGOING: 'badge-green', COMPLETED: 'badge-gray', CANCELLED: 'badge-red' };
  return map[s] || 'badge-gray';
};

export default function Home() {
  const { user } = useAuth();
  const [tournaments, setTournaments] = useState([]);
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.allSettled([
      api.get('/tournaments'),
      api.get('/users'),
    ]).then(([t, p]) => {
      if (t.status === 'fulfilled') setTournaments(t.value.data.slice(0, 3));
      if (p.status === 'fulfilled') setPlayers(p.value.data.slice(0, 6));
    }).finally(() => setLoading(false));
  }, []);

  return (
    <div className="home">
      {/* Hero */}
      <section className="hero">
        <div className="hero-content">
          <div className="hero-badge">🏏 Columbus Cricket Club</div>
          <h1 className="hero-title">Super Strikers</h1>
          <p className="hero-subtitle">Where passion meets cricket. Join Columbus's premier cricket club and be part of every match.</p>
          <div className="hero-actions">
            {!user && <Link to="/register" className="btn btn-accent">Join the Club</Link>}
            <Link to="/tournaments" className="btn btn-outline-white">View Tournaments</Link>
          </div>
          <div className="hero-stats">
            <div className="hero-stat"><span>{players.length}+</span>Players</div>
            <div className="hero-stat"><span>{tournaments.length}</span>Tournaments</div>
            <div className="hero-stat"><span>🏆</span>Champions</div>
          </div>
        </div>
        <div className="hero-graphic">
          <div className="cricket-ball">🏏</div>
        </div>
      </section>

      <div className="home-content">
        {/* Upcoming Tournaments */}
        <section>
          <div className="page-header">
            <div>
              <h2 className="section-title">Tournaments</h2>
              <p className="page-subtitle">Active and upcoming cricket tournaments</p>
            </div>
            <Link to="/tournaments" className="btn btn-outline btn-sm">View All →</Link>
          </div>
          {loading ? (
            <div className="loading-center"><div className="spinner" /></div>
          ) : tournaments.length === 0 ? (
            <div className="empty-state"><p>No tournaments yet.</p></div>
          ) : (
            <div className="grid-3">
              {tournaments.map(t => (
                <Link key={t.id} to={`/tournaments/${t.id}`} className="tournament-card">
                  <div className="tc-header">
                    <span className={`badge ${statusBadge(t.status)}`}>{t.status}</span>
                    <span className="tc-matches">{t.matchCount} matches</span>
                  </div>
                  <h3 className="tc-name">{t.name}</h3>
                  <p className="tc-location">📍 {t.location || 'Columbus, OH'}</p>
                  {t.startDate && <p className="tc-date">📅 {new Date(t.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>}
                  {t.description && <p className="tc-desc">{t.description}</p>}
                  <span className="tc-link">View Schedule →</span>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Featured Players */}
        <section style={{ marginTop: '2.5rem' }}>
          <div className="page-header">
            <div>
              <h2 className="section-title">Our Players</h2>
              <p className="page-subtitle">Meet the Super Strikers squad</p>
            </div>
            <Link to="/players" className="btn btn-outline btn-sm">All Players →</Link>
          </div>
          <div className="grid-3">
            {players.map(p => (
              <div key={p.id} className="player-card">
                <div className="pc-avatar">
                  {p.photoPath
                    ? <img src={`/photos/${p.photoPath}`} alt={p.name} />
                    : <span>{p.name?.charAt(0)}</span>}
                  {p.jerseyNumber && <span className="pc-jersey">#{p.jerseyNumber}</span>}
                </div>
                <div className="pc-info">
                  <h4>{p.name}</h4>
                  {p.cricketRole && <span className={`badge badge-green`}>{p.cricketRole.replace('_', ' ')}</span>}
                  {p.role === 'ADMIN' && <span className="badge badge-yellow" style={{ marginLeft: 4 }}>Captain</span>}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
