import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import styles from './ApplicationCard.module.css';

function formatDate(dateStr) {
  if (!dateStr) return null;
  return new Date(dateStr).toLocaleDateString(undefined, {
    year: 'numeric', month: 'short', day: 'numeric',
  });
}

function ApplicationCard({ application }) {
  const { _id, company, role, location, deadline, status } = application;
  const deadlineStr = formatDate(deadline);

  return (
    <Link to={`/applications/${_id}`} className={styles.card}>
      <div className={styles.top}>
        <div className={styles.meta}>
          <p className={styles.company}>{company}</p>
          <p className={styles.role}>{role}</p>
        </div>
        <StatusBadge status={status} />
      </div>
      <div className={styles.bottom}>
        {location && (
          <span className={styles.pill}>📍 {location}</span>
        )}
        {deadlineStr && (
          <span className={styles.deadlinePill}>⏰ {deadlineStr}</span>
        )}
      </div>
    </Link>
  );
}

export default ApplicationCard;
