import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerUser } from '../services/authService';
import { useAuth } from '../context/AuthContext';
import styles from './AuthPage.module.css';

function RegisterPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.email) e.email = 'Email is required';
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email';
    if (!form.password) e.password = 'Password is required';
    else if (form.password.length < 6) e.password = 'Minimum 6 characters';
    if (!form.confirmPassword) e.confirmPassword = 'Please confirm your password';
    else if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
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
      const { token, user } = await registerUser(form.name, form.email, form.password);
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
          <span className={styles.heroIcon}>🚀</span>
          <h1 className={styles.heroTitle}>Start Your<br />Journey Today</h1>
          <p className={styles.heroSubtitle}>
            Join students who are staying organised, hitting deadlines,
            and landing their dream internships.
          </p>
          <div className={styles.heroStats}>
            <div className={styles.heroStat}>
              <span className={styles.heroStatNum}>Free</span>
              <span className={styles.heroStatLabel}>Always</span>
            </div>
            <div className={styles.heroStat}>
              <span className={styles.heroStatNum}>30s</span>
              <span className={styles.heroStatLabel}>Setup</span>
            </div>
            <div className={styles.heroStat}>
              <span className={styles.heroStatNum}>100%</span>
              <span className={styles.heroStatLabel}>Private</span>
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

          <h2 className={styles.title}>Create account</h2>
          <p className={styles.subtitle}>Get started — it only takes 30 seconds</p>

          {serverError && (
            <div className={styles.serverError}>⚠ {serverError}</div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className={styles.field}>
              <label htmlFor="name">Full Name</label>
              <input
                id="name" name="name" type="text"
                value={form.name} onChange={handleChange}
                placeholder="Akshith Veerabathini" autoComplete="name"
              />
              {errors.name && <span className={styles.error}>⚠ {errors.name}</span>}
            </div>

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
                placeholder="Min. 6 characters" autoComplete="new-password"
              />
              {errors.password && <span className={styles.error}>⚠ {errors.password}</span>}
            </div>

            <div className={styles.field}>
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                id="confirmPassword" name="confirmPassword" type="password"
                value={form.confirmPassword} onChange={handleChange}
                placeholder="Repeat your password" autoComplete="new-password"
              />
              {errors.confirmPassword && <span className={styles.error}>⚠ {errors.confirmPassword}</span>}
            </div>

            <button type="submit" className={styles.btn} disabled={loading}>
              {loading ? 'Creating account…' : 'Create Account →'}
            </button>
          </form>

          <p className={styles.link}>
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;
