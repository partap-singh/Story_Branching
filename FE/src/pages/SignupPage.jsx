import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function SignupPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [cpassword, setCpassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showCPass, setShowCPass] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      navigate(user.role === 'Admin' ? '/admin' : '/stories', { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== cpassword) {
      alert('Passwords do not match. Please re-enter.');
      return;
    }

    setLoading(true);
    try {
      const res = await register(name.trim(), email.trim(), password);
      if (!res.success) {
        alert(res.message || 'Registration failed. Please try a different email.');
        return;
      }
      alert(`Welcome, ${name.trim()}! Your account was created with +100 starting XP.`);
      navigate('/stories', { replace: true });
    } catch (err) {
      alert(`Error during registration: ${err.message || 'Please try again.'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page-body">
      <div className="signup-wrapper">
        <form onSubmit={handleSubmit} className="auth-form auth-form-register">
          <div style={{ textAlign: 'center', marginBottom: 20 }}>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, textTransform: 'uppercase', marginBottom: 4 }}>
              Join the Universe
            </h1>
            <p style={{ fontWeight: 700, fontSize: 13, color: '#444' }}>
              Create an explorer account and start with +100 XP
            </p>
          </div>

          <label htmlFor="name">EXPLORER NAME</label>
          <input
            type="text"
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Captain Nova"
            required
            autoComplete="name"
          />

          <label htmlFor="email">EMAIL ADDRESS</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="e.g. nova@space.org"
            required
            autoComplete="email"
          />

          <label htmlFor="password">CREATE PASSWORD</label>
          <div className="password-container">
            <input
              type={showPass ? 'text' : 'password'}
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create Password"
              required
              autoComplete="new-password"
            />
            <button
              type="button"
              className="eye-toggle"
              onClick={() => setShowPass((p) => !p)}
              aria-label="Toggle password visibility"
            >
              <span>{showPass ? '🙈' : '👁️'}</span>
            </button>
          </div>

          <label htmlFor="cpassword">CONFIRM PASSWORD</label>
          <div className="password-container">
            <input
              type={showCPass ? 'text' : 'password'}
              id="cpassword"
              value={cpassword}
              onChange={(e) => setCpassword(e.target.value)}
              placeholder="Confirm Password"
              required
              autoComplete="new-password"
            />
            <button
              type="button"
              className="eye-toggle"
              onClick={() => setShowCPass((p) => !p)}
              aria-label="Toggle confirm password visibility"
            >
              <span>{showCPass ? '🙈' : '👁️'}</span>
            </button>
          </div>

          <input type="submit" value={loading ? 'Registering...' : 'CREATE ACCOUNT →'} disabled={loading} />

          <Link to="/login" className="login-redirect-btn">
            Already registered? Sign In here
          </Link>
        </form>
      </div>
    </div>
  );
}
