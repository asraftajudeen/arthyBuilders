import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { apiFetch } from '../api.js';
import './Admin.css';

export default function AdminLogin() {
  const [email,    setEmail]    = useState('admin@villa.com');
  const [password, setPassword] = useState('admin123');
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();

  const onSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await apiFetch('/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      login(data.token, data.user);
      navigate('/admin');
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login">
      <div className="admin-login__card">
        <Link to="/" className="admin-login__back">← Back to site</Link>
        <div className="admin-login__logo">
          <span className="logo-mark">✦</span> VillaCraft Admin
        </div>
        <h2>Sign In</h2>
        <p className="admin-login__sub">Manage your villa website</p>

        <form onSubmit={onSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email" required
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password" required
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
          </div>
          {error && <p className="admin-login__error">{error}</p>}
          <button type="submit" className="btn btn-gold" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <p className="admin-login__hint">Default: admin@villa.com / admin123</p>
      </div>
    </div>
  );
}
