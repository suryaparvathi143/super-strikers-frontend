import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

export default function Navbar() {
  const { user, isAdmin, logout, openLoginModal } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setOpen(false);
  };

  const close = () => setOpen(false);

  const Avatar = ({ size = 32 }) => (
    user?.photoPath
      ? <img src={`/photos/${user.photoPath}`} alt="" style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover' }} />
      : <span className="nav-avatar-text" style={{ width: size, height: size, fontSize: size * 0.42 }}>
          {user?.name?.charAt(0).toUpperCase()}
        </span>
  );

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand" onClick={close}>
          <span className="brand-icon">🏏</span>
          <span>
            <span className="brand-name">Super Strikers</span>
            <span className="brand-sub">Columbus Cricket Club</span>
          </span>
        </Link>

        <button className="hamburger" onClick={() => setOpen(!open)} aria-label="Menu">
          <span /><span /><span />
        </button>

        <div className={`nav-links ${open ? 'open' : ''}`}>
          <NavLink to="/tournaments" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} onClick={close}>Tournaments</NavLink>
          <NavLink to="/players" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} onClick={close}>Players</NavLink>
          {isAdmin && (
            <NavLink to="/admin" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} onClick={close}>Admin</NavLink>
          )}

          {user ? (
            <div className="nav-user">
              <NavLink to="/profile" className="nav-profile-btn" onClick={close}>
                <Avatar />
                <span className="nav-username">{user.name?.split(' ')[0]}</span>
              </NavLink>
              <button className="btn btn-outline btn-sm" onClick={handleLogout}>Logout</button>
            </div>
          ) : (
            <div className="nav-auth">
              <button className="btn btn-outline btn-sm" onClick={() => { openLoginModal(); close(); }}>Login</button>
              <NavLink to="/register" className="btn btn-primary btn-sm" onClick={close}>Join</NavLink>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
