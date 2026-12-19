import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styles from './Navbar.module.css';

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname.startsWith(path);

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()
    : '?';

  return (
    <nav className={styles.nav}>
      <Link to="/dashboard" className={styles.brand}>
        <div className={styles.brandDot}>IT</div>
        <span className={styles.brandName}>Internship Tracker</span>
      </Link>

      <div className={styles.links}>
        <Link
          to="/dashboard"
          className={`${styles.link} ${isActive('/dashboard') ? styles.linkActive : ''}`}
        >
          Dashboard
        </Link>
        <Link
          to="/applications"
          className={`${styles.link} ${isActive('/applications') ? styles.linkActive : ''}`}
        >
          Applications
        </Link>
      </div>

      <div className={styles.divider} />

      <div className={styles.user}>
        <div className={styles.avatar}>{initials}</div>
        <span className={styles.name}>{user?.name}</span>
        <button onClick={handleLogout} className={styles.logoutBtn}>
          Log out
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
