import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { HiShieldCheck } from 'react-icons/hi';
import toast from 'react-hot-toast';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    secretCode: '',
  });
  const [showSecret, setShowSecret] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      await login(formData.email, formData.password, formData.secretCode || undefined);
      toast.success('Login successful!');
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.error || 'Login failed. Please try again.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-header">
          <div className="auth-logo">
            <HiShieldCheck />
          </div>
          <h1>Welcome Back</h1>
          <p>Sign in to DFA Security Evidence Management</p>
        </div>

        <div className="glass-card glass-card--static">
          <form className="auth-form" onSubmit={handleSubmit} id="login-form">
            <div className="form-group">
              <label className="form-label" htmlFor="login-email">Email Address</label>
              <input
                type="email"
                id="login-email"
                name="email"
                className="form-input"
                placeholder="investigator@forensics.gov"
                value={formData.email}
                onChange={handleChange}
                required
                autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-password">Password</label>
              <input
                type="password"
                id="login-password"
                name="password"
                className="form-input"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                required
                autoComplete="current-password"
              />
            </div>

            <div style={{ marginBottom: 'var(--space-4)' }}>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setShowSecret(!showSecret)}
                style={{ padding: 0, fontSize: 'var(--fs-xs)' }}
              >
                {showSecret ? '− Hide' : '+ Show'} SBVM Secret Code (Optional)
              </button>
            </div>

            {showSecret && (
              <div className="form-group animate-fade-in-up">
                <label className="form-label" htmlFor="login-secret">SBVM Secret Code</label>
                <input
                  type="text"
                  id="login-secret"
                  name="secretCode"
                  className="form-input"
                  placeholder="Enter secret verification code"
                  value={formData.secretCode}
                  onChange={handleChange}
                  style={{ fontFamily: 'var(--font-mono)' }}
                />
                <span className="form-hint">Secure Block Verification Mechanism code for enhanced authentication</span>
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: 'var(--space-4)' }}
              disabled={loading}
              id="login-submit-btn"
            >
              {loading ? 'Authenticating...' : 'Sign In'}
            </button>
          </form>
        </div>

        <div className="auth-footer">
          Don&apos;t have an account?{' '}
          <Link to="/register">Create Account</Link>
        </div>
      </div>
    </div>
  );
}
