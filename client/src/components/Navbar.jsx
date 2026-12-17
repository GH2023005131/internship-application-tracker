import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styles from './Navbar.module.css';

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className={styles.nav}>
      <Link to="/dashboard" className={styles.brand}>
        Internship Tracker
      </Link>
      <div className={styles.links}>
        <Link to="/dashboard" className={styles.link}>
          Dashboard
        </Link>
        <Link to="/applications" className={styles.link}>
          Applications
        </Link>
      </div>
      <div className={styles.user}>
        <span className={styles.name}>{user?.name}</span>
        <button onClick={handleLogout} className={styles.logoutBtn}>
          Log out
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
