import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import DashboardCard from '../components/DashboardCard';
import ApplicationCard from '../components/ApplicationCard';
import { getDashboardStats } from '../services/applicationService';
import { useAuth } from '../context/AuthContext';
import styles from './DashboardPage.module.css';

const STATUS_ORDER = ['Saved', 'Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'];

function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await getDashboardStats();
        setStats(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  return (
    <>
      <Navbar />
      <main className={styles.main}>
        <div className={styles.welcome}>
          <h1 className={styles.title}>
            Welcome back{user?.name ? `, ${user.name}` : ''}
          </h1>
          <Link to="/applications" className={styles.newBtn}>
            + New Application
          </Link>
        </div>

        {loading && <p className={styles.state}>Loading…</p>}
        {error && <p className={styles.stateError}>{error}</p>}

        {!loading && !error && stats && (
          <>
            {/* Status counts */}
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>Overview</h2>
              <div className={styles.cardGrid}>
                {STATUS_ORDER.map((s) => (
                  <DashboardCard key={s} status={s} count={stats.counts[s] ?? 0} />
                ))}
              </div>
            </section>

            {/* Upcoming deadlines */}
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>
                Deadlines in the next 7 days
                {stats.upcoming.length > 0 && (
                  <span className={styles.badge}>{stats.upcoming.length}</span>
                )}
              </h2>
              {stats.upcoming.length === 0 ? (
                <p className={styles.empty}>No upcoming deadlines.</p>
              ) : (
                <div className={styles.appList}>
                  {stats.upcoming.map((app) => (
                    <ApplicationCard key={app._id} application={app} />
                  ))}
                </div>
              )}
            </section>

            {/* Overdue */}
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>
                Overdue
                {stats.overdue.length > 0 && (
                  <span className={`${styles.badge} ${styles.badgeRed}`}>
                    {stats.overdue.length}
                  </span>
                )}
              </h2>
              {stats.overdue.length === 0 ? (
                <p className={styles.empty}>No overdue applications.</p>
              ) : (
                <div className={styles.appList}>
                  {stats.overdue.map((app) => (
                    <ApplicationCard key={app._id} application={app} />
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </>
  );
}

export default DashboardPage;
