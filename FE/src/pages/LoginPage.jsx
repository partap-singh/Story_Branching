import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { user, login, quickLogin } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      navigate(user.role === 'Admin' ? '/admin' : '/stories', { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await login(email.trim(), password);
      if (!res.success) {
        alert(res.message || 'Account not found or password incorrect. Please check credentials or register.');
        return;
      }
      navigate(res.user.role === 'Admin' ? '/admin' : '/stories', { replace: true });
    } catch (err) {
      alert(`Authentication error: ${err.message || 'Please check backend connection.'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleQuick = async (preset) => {
    setLoading(true);
    try {
      const res = await quickLogin(preset);
      if (res && res.user) {
        navigate(res.user.role === 'Admin' ? '/admin' : '/stories', { replace: true });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page-body">
      <div className="login-wrapper">
        <form onSubmit={handleSubmit} className="auth-form auth-form-login">
          <div style={{ textAlign: 'center', marginBottom: 20 }}>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, textTransform: 'uppercase', marginBottom: 4 }}>
              Story Engine
            </h1>
            <p style={{ fontWeight: 700, fontSize: 13, color: '#444' }}>
              Sign in to traverse branching narrative universes
            </p>
          </div>

          <label htmlFor="email">EMAIL ADDRESS</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="e.g. admin@gmail.com"
            required
            autoComplete="email"
          />

          <label htmlFor="password">PASSWORD</label>
          <div className="password-container">
            <input
              type={showPassword ? 'text' : 'password'}
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              autoComplete="current-password"
            />
            <button
              type="button"
              className="eye-toggle"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label="Toggle password visibility"
            >
              <span>{showPassword ? '🙈' : '👁️'}</span>
            </button>
          </div>

          <input type="submit" value={loading ? 'Authenticating...' : 'SIGN IN →'} disabled={loading} />

          <Link to="/signup" className="register-redirect-btn">
            ✨ New Explorer? Create Account
          </Link>

          <Link to="/" className="register-redirect-btn" style={{ marginTop: 0 }}>
            ← Back to Home
          </Link>

          <div className="quick-demo-section">
            <div className="quick-demo-title">⚡ 1-Click Presentation Demo Login</div>
            <div className="quick-demo-btn-group">
              <button
                type="button"
                className="demo-btn admin-preset"
                disabled={loading}
                onClick={() => handleQuick('admin')}
              >
                👑 Quick Demo as Admin (Full Access)
              </button>
              <button
                type="button"
                className="demo-btn reader-preset"
                disabled={loading}
                onClick={() => handleQuick('reader')}
              >
                🚀 Quick Demo as Story Explorer (Reader)
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
