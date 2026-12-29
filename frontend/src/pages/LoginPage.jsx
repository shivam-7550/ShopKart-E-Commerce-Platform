import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowLeft,
  Truck,
  Sparkles,
  CheckCircle2,
  UserCheck,
  Shield,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../api/client';

export default function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login(email, password);
      showToast(`Welcome back, ${user.fullName.split(' ')[0]}!`, 'success');
      navigate(user.role === 'ADMIN' && redirectTo === '/' ? '/admin' : redirectTo, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Invalid email or password.'));
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
  };

  return (
    <div className="auth-pro-page">
      <div className="auth-pro-shell">
        {/* Left Brand Showcase Panel */}
        <aside className="auth-pro-aside">
          <div>
            <Link to="/" className="auth-back-link">
              <ArrowLeft size={15} /> Back to Home
            </Link>
            <div className="auth-pro-brand">
              ShopKart <span>Plus ★</span>
            </div>
            <h1>Welcome Back!</h1>
            <p className="auth-pro-lead">
              Sign in to unlock member-only prices, browse the full catalog, manage your cart, wishlist, and track every order live.
            </p>

            <ul className="auth-pro-perks">
              <li>
                <span className="auth-perk-icon"><Sparkles size={16} /></span>
                <span>Exclusive coupons & festival deals</span>
              </li>
              <li>
                <span className="auth-perk-icon"><Truck size={16} /></span>
                <span>Free delivery on orders above ₹499</span>
              </li>
              <li>
                <span className="auth-perk-icon"><CheckCircle2 size={16} /></span>
                <span>100% genuine products & 7-day replacement</span>
              </li>
            </ul>
          </div>

          <div className="auth-pro-security-note">
            <ShieldCheck size={18} color="#ffe500" />
            <div>
              <strong>Protected by JWT & BCrypt-12</strong>
              <span>End-to-end validated stateless authentication.</span>
            </div>
          </div>
        </aside>

        {/* Right Form Panel */}
        <div className="auth-pro-body">
          <div className="auth-pro-heading">
            <h2>Sign in to your account</h2>
            <p>Enter your registered email and password to continue shopping.</p>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit} className="auth-pro-form">
            <div className="form-field">
              <label className="form-label" htmlFor="login-email">Email Address</label>
              <div className="input-icon-wrap">
                <Mail size={17} className="input-icon-left" />
                <input
                  id="login-email"
                  type="email"
                  className="form-input auth-input"
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="login-password">Password</label>
              <div className="input-icon-wrap">
                <Lock size={17} className="input-icon-left" />
                <input
                  id="login-password"
                  type={showPwd ? 'text' : 'password'}
                  className="form-input auth-input auth-input-pw"
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="input-icon-right"
                  onClick={() => setShowPwd((s) => !s)}
                  aria-label="Toggle password visibility"
                >
                  {showPwd ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-orange btn-lg btn-block auth-submit-btn" disabled={submitting}>
              {submitting ? 'Signing you in...' : 'Login Securely'}
            </button>
          </form>

          <div className="auth-divider"><span>OR TRY DEMO ACCESS</span></div>

          <div className="auth-demo-grid">
            <button
              type="button"
              className="auth-demo-btn"
              onClick={() => fillDemo('rahul@shopkart.in', 'User@1234')}
            >
              <UserCheck size={16} color="#2874f0" />
              <div>
                <strong>Demo Customer</strong>
                <span>rahul@shopkart.in</span>
              </div>
            </button>
            <button
              type="button"
              className="auth-demo-btn"
              onClick={() => fillDemo('admin@shopkart.in', 'Admin@1234')}
            >
              <Shield size={16} color="#d97706" />
              <div>
                <strong>Demo Admin</strong>
                <span>admin@shopkart.in</span>
              </div>
            </button>
          </div>

          <p className="auth-switch-text">
            New to ShopKart?{' '}
            <Link to="/register">Create a free account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
