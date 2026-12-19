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

  const firstName = user?.name?.split(' ')[0] || 'there';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className={styles.page}>
      <Navbar />

      {/* Hero banner */}
      <div className={styles.hero}>
        <div className={styles.heroBlob} />
        <div className={styles.heroInner}>
          <div className={styles.heroText}>
            <h1>{greeting}, {firstName} 👋</h1>
            <p>Here's a snapshot of your internship search</p>
          </div>
          <Link to="/applications" className={styles.heroBtn}>
            + New Application
          </Link>
        </div>
      </div>

      <main className={styles.main}>
        {loading && <p className={styles.state}>Loading your dashboard…</p>}
        {error && <p className={styles.stateError}>{error}</p>}

        {!loading && !error && stats && (
          <>
            {/* Status overview */}
            <section className={styles.section}>
              <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle}>Overview</h2>
              </div>
              <div className={styles.cardGrid}>
                {STATUS_ORDER.map((s) => (
                  <DashboardCard key={s} status={s} count={stats.counts[s] ?? 0} />
                ))}
              </div>
            </section>

            {/* Upcoming deadlines */}
            <section className={styles.section}>
              <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle}>Deadlines this week</h2>
                {stats.upcoming.length > 0 && (
                  <span className={`${styles.badge} ${styles.badgeAmber}`}>
                    {stats.upcoming.length}
                  </span>
                )}
              </div>
              {stats.upcoming.length === 0 ? (
                <div className={styles.emptyBox}>🎉 No upcoming deadlines this week</div>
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
              <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle}>Overdue</h2>
                {stats.overdue.length > 0 && (
                  <span className={`${styles.badge} ${styles.badgeRed}`}>
                    {stats.overdue.length}
                  </span>
                )}
              </div>
              {stats.overdue.length === 0 ? (
                <div className={styles.emptyBox}>✅ No overdue applications</div>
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
    </div>
  );
}

export default DashboardPage;
