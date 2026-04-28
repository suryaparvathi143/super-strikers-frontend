import React, { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const CRICKET_ROLES = ['BATSMAN', 'BOWLER', 'ALL_ROUNDER', 'WICKET_KEEPER'];

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '', phone: user?.phone || '',
    bio: user?.bio || '', jerseyNumber: user?.jerseyNumber || '',
    cricketRole: user?.cricketRole || '',
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef();

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true); setMsg('');
    try {
      await api.put('/profile', { ...form, jerseyNumber: form.jerseyNumber ? parseInt(form.jerseyNumber) : null });
      await refreshUser();
      setMsg('Profile updated successfully!');
    } catch { setMsg('Failed to save. Try again.'); }
    finally { setSaving(false); }
  };

  const handlePhoto = async (e) => {
    const file = e.target.files[0]; if (!file) return;
    setUploading(true);
    const fd = new FormData(); fd.append('file', file);
    try {
      await api.post('/profile/photo', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      await refreshUser();
      setMsg('Photo updated!');
    } catch { setMsg('Photo upload failed.'); }
    finally { setUploading(false); }
  };

  return (
    <div style={{ maxWidth: 700, margin: '0 auto', padding: '2rem 1.25rem' }}>
      <h1 className="page-title" style={{ marginBottom: '0.25rem' }}>My Profile</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Manage your Super Strikers account</p>

      {/* Avatar */}
      <div className="card" style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
        <div style={{ width: 90, height: 90, borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0, border: '3px solid var(--border)' }}>
          {user?.photoPath
            ? <img src={`/photos/${user.photoPath}`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            : <span style={{ color: '#fff', fontWeight: 800, fontSize: '2rem' }}>{user?.name?.charAt(0)}</span>}
        </div>
        <div>
          <h3 style={{ fontWeight: 700, fontSize: '1.15rem' }}>{user?.name}</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.87rem', marginBottom: '0.75rem' }}>{user?.email}</p>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {user?.cricketRole && <span className="badge badge-green">{user.cricketRole.replace('_', ' ')}</span>}
            {user?.role === 'ADMIN' && <span className="badge badge-yellow">Captain / Admin</span>}
          </div>
        </div>
        <div style={{ marginLeft: 'auto' }}>
          <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePhoto} />
          <button className="btn btn-outline btn-sm" onClick={() => fileRef.current.click()} disabled={uploading}>
            {uploading ? 'Uploading...' : '📷 Change Photo'}
          </button>
        </div>
      </div>

      {msg && <div className={`alert ${msg.includes('Failed') ? 'alert-error' : 'alert-success'}`}>{msg}</div>}

      <div className="card">
        <h3 style={{ fontWeight: 700, marginBottom: '1.5rem', color: 'var(--primary-dark)' }}>Edit Information</h3>
        <form onSubmit={handleSave}>
          <div className="form-group">
            <label>Full Name</label>
            <input className="form-control" value={form.name} onChange={e => set('name', e.target.value)} />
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
              <input className="form-control" type="number" min={1} max={99} value={form.jerseyNumber} onChange={e => set('jerseyNumber', e.target.value)} />
            </div>
          </div>
          <div className="form-group">
            <label>Phone</label>
            <input className="form-control" type="tel" placeholder="(614) 555-0100" value={form.phone} onChange={e => set('phone', e.target.value)} />
          </div>
          <div className="form-group">
            <label>Bio</label>
            <textarea className="form-control" rows={3} placeholder="Tell your teammates about yourself..." value={form.bio} onChange={e => set('bio', e.target.value)} style={{ resize: 'vertical' }} />
          </div>
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
        </form>
      </div>
    </div>
  );
}
