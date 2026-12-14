import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function MarqueeStrip({ text }) {
  return (
    <div className="marquee-strip">
      <div className="marquee-content">
        {text}&nbsp;&nbsp;{text}&nbsp;&nbsp;
      </div>
    </div>
  );
}

export function BrandLogo({ label = 'STORY ENGINE', to = '/' }) {
  return (
    <Link to={to} className="logo">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="4" cy="12" r="3" fill="currentColor" />
        <path d="M7 12H13" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M7 12C10 12 11 5 14 5H17" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M7 12C10 12 11 19 14 19H17" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="18" cy="5" r="2.5" fill="currentColor" />
        <circle cx="15" cy="12" r="2.5" fill="currentColor" />
        <circle cx="18" cy="19" r="2.5" fill="currentColor" />
      </svg>
      <span>{label}</span>
    </Link>
  );
}

export function ProfileMenu({ redirectOnLogout = '/login' }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('click', handleOutside);
    return () => document.removeEventListener('click', handleOutside);
  }, []);

  if (!user) {
    return (
      <Link to="/login" className="nav-pill" style={{ background: 'var(--color-sunburst)' }}>
        🔑 Sign In
      </Link>
    );
  }

  const initial = user.name ? user.name.charAt(0).toUpperCase() : 'U';
  const activeXp = user.xp !== undefined ? user.xp : 100;
  const isAdmin = user.role === 'Admin';

  const handleSignOut = () => {
    logout();
    setOpen(false);
    navigate(redirectOnLogout);
  };

  return (
    <div className="user-profile-menu-container" ref={containerRef}>
      <button
        type="button"
        className="profile-menu-btn"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
      >
        <span className="user-avatar">{initial}</span>
        <span className="user-name-label">{user.name || 'User'}</span>
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          style={{ marginLeft: 2 }}
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div className="profile-dropdown-menu" onClick={(e) => e.stopPropagation()}>
          <div className="profile-dropdown-header">
            <strong>{user.name || 'User'}</strong>
            <div style={{ display: 'flex', gap: 6, marginTop: 4, alignItems: 'center', flexWrap: 'wrap' }}>
              <span
                className="user-role-badge"
                style={isAdmin ? { background: 'var(--color-sunburst)' } : undefined}
              >
                {isAdmin ? 'ADMINISTRATOR' : 'STORY EXPLORER'}
              </span>
              {!isAdmin && <span className="user-xp-badge">⭐ {activeXp} XP</span>}
            </div>
          </div>

          <div className="profile-dropdown-links">
            {isAdmin && (
              <Link to="/admin" className="dropdown-item" onClick={() => setOpen(false)}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <rect x="3" y="3" width="7" height="7" />
                  <rect x="14" y="3" width="7" height="7" />
                  <rect x="14" y="14" width="7" height="7" />
                  <rect x="3" y="14" width="7" height="7" />
                </svg>
                Admin Dashboard
              </Link>
            )}
            <Link to="/studio" className="dropdown-item" onClick={() => setOpen(false)}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              + Create Story Studio
            </Link>
            <Link to="/stories" className="dropdown-item" onClick={() => setOpen(false)}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              </svg>
              Story Library
            </Link>
            <hr style={{ border: 0, borderTop: '2px solid #000', margin: '6px 0' }} />
            <button type="button" className="dropdown-item logout-item" onClick={handleSignOut}>
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
