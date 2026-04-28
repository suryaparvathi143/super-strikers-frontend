import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

const CRICKET_ROLES = ['BATSMAN', 'BOWLER', 'ALL_ROUNDER', 'WICKET_KEEPER'];
const roleLabel = r => r.replace('_', ' ');

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', cricketRole: '', phone: '', jerseyNumber: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await register({
        ...form,
        jerseyNumber: form.jerseyNumber ? parseInt(form.jerseyNumber) : null,
        cricketRole: form.cricketRole || null,
      });
      navigate('/login', { state: { registered: true } });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-hero">
          <div className="auth-logo">🏏</div>
          <h1>Join the Club</h1>
          <p>Super Strikers Cricket Club</p>
          <div className="auth-features">
            <div className="auth-feature"><span>🏟️</span> Columbus, Ohio</div>
            <div className="auth-feature"><span>🤝</span> Be part of the team</div>
            <div className="auth-feature"><span>📊</span> Track your stats</div>
          </div>
        </div>
      </div>
      <div className="auth-right">
        <div className="auth-card">
          <h2 className="auth-title">Create Account</h2>
          <p className="auth-subtitle">Register to join Super Strikers</p>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Full Name *</label>
              <input className="form-control" placeholder="Virat Kumar"
                value={form.name} onChange={e => set('name', e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Email Address *</label>
              <input className="form-control" type="email" placeholder="you@example.com"
                value={form.email} onChange={e => set('email', e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Password *</label>
              <input className="form-control" type="password" placeholder="Min 6 characters"
                value={form.password} onChange={e => set('password', e.target.value)} required minLength={6} />
            </div>
            <div className="auth-grid">
              <div className="form-group">
                <label>Cricket Role</label>
                <select className="form-control" value={form.cricketRole} onChange={e => set('cricketRole', e.target.value)}>
                  <option value="">Select role</option>
                  {CRICKET_ROLES.map(r => <option key={r} value={r}>{roleLabel(r)}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Jersey Number</label>
                <input className="form-control" type="number" placeholder="e.g. 18"
                  value={form.jerseyNumber} onChange={e => set('jerseyNumber', e.target.value)} min={1} max={99} />
              </div>
            </div>
            <div className="form-group">
              <label>Phone Number</label>
              <input className="form-control" type="tel" placeholder="(614) 555-0100"
                value={form.phone} onChange={e => set('phone', e.target.value)} />
            </div>
            <button type="submit" className="btn btn-primary w-full" disabled={loading}>
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
          <p className="auth-switch">
            Already a member? <Link to="/login">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
