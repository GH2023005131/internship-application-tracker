import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { loginUser } from '../services/authService';
import { useAuth } from '../context/AuthContext';
import styles from './AuthPage.module.css';

function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.email) e.email = 'Email is required';
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email';
    if (!form.password) e.password = 'Password is required';
    return e;
  };

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setErrors((er) => ({ ...er, [e.target.name]: '' }));
    setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) return setErrors(errs);
    setLoading(true);
    try {
      const { token, user } = await loginUser(form.email, form.password);
      login(token, user);
      navigate('/dashboard');
    } catch (err) {
      setServerError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      {/* Left hero panel */}
      <div className={styles.hero}>
        <div className={styles.heroBlob1} />
        <div className={styles.heroBlob2} />
        <div className={styles.heroContent}>
          <span className={styles.heroIcon}>🎯</span>
          <h1 className={styles.heroTitle}>Track Every<br />Opportunity</h1>
          <p className={styles.heroSubtitle}>
            Never lose track of an application again. Manage statuses,
            deadlines, and get a clear picture of your job search.
          </p>
          <div className={styles.heroStats}>
            <div className={styles.heroStat}>
              <span className={styles.heroStatNum}>6</span>
              <span className={styles.heroStatLabel}>Statuses</span>
            </div>
            <div className={styles.heroStat}>
              <span className={styles.heroStatNum}>∞</span>
              <span className={styles.heroStatLabel}>Applications</span>
            </div>
            <div className={styles.heroStat}>
              <span className={styles.heroStatNum}>1</span>
              <span className={styles.heroStatLabel}>Dashboard</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div className={styles.formPanel}>
        <div className={styles.card}>
          <div className={styles.brandRow}>
            <div className={styles.brandDot}>IT</div>
            <span className={styles.brandName}>Internship Tracker</span>
          </div>

          <h2 className={styles.title}>Welcome back</h2>
          <p className={styles.subtitle}>Sign in to continue to your dashboard</p>

          {serverError && (
            <div className={styles.serverError}>⚠ {serverError}</div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className={styles.field}>
              <label htmlFor="email">Email Address</label>
              <input
                id="email" name="email" type="email"
                value={form.email} onChange={handleChange}
                placeholder="you@example.com" autoComplete="email"
              />
              {errors.email && <span className={styles.error}>⚠ {errors.email}</span>}
            </div>

            <div className={styles.field}>
              <label htmlFor="password">Password</label>
              <input
                id="password" name="password" type="password"
                value={form.password} onChange={handleChange}
                placeholder="••••••••" autoComplete="current-password"
              />
              {errors.password && <span className={styles.error}>⚠ {errors.password}</span>}
            </div>

            <button type="submit" className={styles.btn} disabled={loading}>
              {loading ? 'Signing in…' : 'Sign In →'}
            </button>
          </form>

          <p className={styles.link}>
            Don't have an account? <Link to="/register">Create one</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
