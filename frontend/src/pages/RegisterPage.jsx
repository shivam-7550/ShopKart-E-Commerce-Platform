import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowLeft,
  Check,
  X,
  Tag,
  Heart,
  Package,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../api/client';

const PWD_RULES = [
  { id: 'len', label: '8+ chars', test: (p) => p.length >= 8 },
  { id: 'upper', label: 'Uppercase', test: (p) => /[A-Z]/.test(p) },
  { id: 'lower', label: 'Lowercase', test: (p) => /[a-z]/.test(p) },
  { id: 'num', label: 'Number', test: (p) => /\d/.test(p) },
  { id: 'spec', label: 'Symbol (@$!%*)', test: (p) => /[@$!%*?&#^()_+\-=]/.test(p) },
];

export default function RegisterPage() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (k, v) => setForm((prev) => ({ ...prev, [k]: v }));

  const ruleStatus = useMemo(
    () => PWD_RULES.map((r) => ({ ...r, ok: r.test(form.password) })),
    [form.password]
  );
  const passedCount = ruleStatus.filter((r) => r.ok).length;
  const strengthLabel = passedCount <= 2 ? 'Weak' : passedCount <= 4 ? 'Good' : 'Strong';
  const strengthColor = passedCount <= 2 ? '#e53935' : passedCount <= 4 ? '#f59e0b' : '#16a34a';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (passedCount < PWD_RULES.length) {
      setError('Please meet all password requirements listed below.');
      return;
    }
    if (form.phone && !/^[6-9]\d{9}$/.test(form.phone)) {
      setError('Enter a valid 10-digit Indian mobile number.');
      return;
    }
    setSubmitting(true);
    try {
      await register({
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        password: form.password,
      });
      showToast('Account created! Welcome to ShopKart.', 'success');
      navigate('/');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-pro-page">
      <div className="auth-pro-shell">
        {/* Left Brand Showcase Panel */}
        <aside className="auth-pro-aside auth-pro-aside-reg">
          <div>
            <Link to="/" className="auth-back-link">
              <ArrowLeft size={15} /> Back to Home
            </Link>
            <div className="auth-pro-brand">
              ShopKart <span>Plus ★</span>
            </div>
            <h1>Create Your Account</h1>
            <p className="auth-pro-lead">
              Join thousands of smart shoppers and get instant access to our full catalog, wishlist, coupons, and fast delivery.
            </p>

            <ul className="auth-pro-perks">
              <li>
                <span className="auth-perk-icon"><Tag size={16} /></span>
                <span>Flat ₹100 OFF with code <strong>WELCOME100</strong></span>
              </li>
              <li>
                <span className="auth-perk-icon"><Heart size={16} /></span>
                <span>Save favorites & sync cart across devices</span>
              </li>
              <li>
                <span className="auth-perk-icon"><Package size={16} /></span>
                <span>Easy order tracking & instant cancellations</span>
              </li>
            </ul>
          </div>

          <div className="auth-pro-security-note">
            <ShieldCheck size={18} color="#ffe500" />
            <div>
              <strong>Your data stays private</strong>
              <span>Passwords are hashed with BCrypt (cost 12).</span>
            </div>
          </div>
        </aside>

        {/* Right Registration Form */}
        <div className="auth-pro-body">
          <div className="auth-pro-heading">
            <h2>Get started for free</h2>
            <p>Fill in your details below — takes less than 30 seconds.</p>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit} className="auth-pro-form">
            <div className="form-field">
              <label className="form-label" htmlFor="reg-name">Full Name</label>
              <div className="input-icon-wrap">
                <User size={17} className="input-icon-left" />
                <input
                  id="reg-name"
                  type="text"
                  className="form-input auth-input"
                  placeholder="e.g. Priya Verma"
                  autoComplete="name"
                  required
                  value={form.fullName}
                  onChange={(e) => handleChange('fullName', e.target.value)}
                />
              </div>
            </div>

            <div className="grid-2">
              <div className="form-field">
                <label className="form-label" htmlFor="reg-email">Email Address</label>
                <div className="input-icon-wrap">
                  <Mail size={17} className="input-icon-left" />
                  <input
                    id="reg-email"
                    type="email"
                    className="form-input auth-input"
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                    value={form.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                  />
                </div>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="reg-phone">Mobile Number</label>
                <div className="input-icon-wrap">
                  <Phone size={17} className="input-icon-left" />
                  <input
                    id="reg-phone"
                    type="tel"
                    className="form-input auth-input"
                    placeholder="10-digit mobile"
                    maxLength={10}
                    autoComplete="tel"
                    value={form.phone}
                    onChange={(e) => handleChange('phone', e.target.value.replace(/\D/g, ''))}
                  />
                </div>
              </div>
            </div>

            <div className="grid-2">
              <div className="form-field">
                <label className="form-label" htmlFor="reg-pwd">Password</label>
                <div className="input-icon-wrap">
                  <Lock size={17} className="input-icon-left" />
                  <input
                    id="reg-pwd"
                    type={showPwd ? 'text' : 'password'}
                    className="form-input auth-input auth-input-pw"
                    placeholder="e.g. Shop@2026"
                    autoComplete="new-password"
                    required
                    value={form.password}
                    onChange={(e) => handleChange('password', e.target.value)}
                  />
                  <button
                    type="button"
                    className="input-icon-right"
                    onClick={() => setShowPwd((s) => !s)}
                    aria-label="Toggle password visibility"
                  >
                    {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="reg-cpwd">Confirm Password</label>
                <div className="input-icon-wrap">
                  <Lock size={17} className="input-icon-left" />
                  <input
                    id="reg-cpwd"
                    type={showConfirm ? 'text' : 'password'}
                    className="form-input auth-input auth-input-pw"
                    placeholder="Re-enter password"
                    autoComplete="new-password"
                    required
                    value={form.confirmPassword}
                    onChange={(e) => handleChange('confirmPassword', e.target.value)}
                  />
                  <button
                    type="button"
                    className="input-icon-right"
                    onClick={() => setShowConfirm((s) => !s)}
                    aria-label="Toggle confirm password visibility"
                  >
                    {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </div>

            {/* Live Password Strength Meter */}
            {form.password.length > 0 && (
              <div className="pwd-strength-box">
                <div className="pwd-strength-head">
                  <span>Password strength:</span>
                  <strong style={{ color: strengthColor }}>{strengthLabel}</strong>
                </div>
                <div className="pwd-strength-track">
                  <div
                    className="pwd-strength-fill"
                    style={{
                      width: `${(passedCount / PWD_RULES.length) * 100}%`,
                      background: strengthColor,
                    }}
                  />
                </div>
                <div className="pwd-rules-list">
                  {ruleStatus.map((r) => (
                    <span key={r.id} className={`pwd-rule ${r.ok ? 'ok' : ''}`}>
                      {r.ok ? <Check size={12} /> : <X size={12} />} {r.label}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <button type="submit" className="btn btn-orange btn-lg btn-block auth-submit-btn" disabled={submitting}>
              {submitting ? 'Creating Account...' : 'Create Free Account'}
            </button>
          </form>

          <p className="auth-switch-text">
            Already have an account?{' '}
            <Link to="/login">Login here</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
