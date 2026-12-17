import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import styles from './ApplicationCard.module.css';

function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString(undefined, {
    year: 'numeric', month: 'short', day: 'numeric',
  });
}

function ApplicationCard({ application }) {
  const { _id, company, role, location, deadline, status } = application;

  return (
    <Link to={`/applications/${_id}`} className={styles.card}>
      <div className={styles.top}>
        <div>
          <h3 className={styles.company}>{company}</h3>
          <p className={styles.role}>{role}</p>
          {location && <p className={styles.location}>{location}</p>}
        </div>
        <StatusBadge status={status} />
      </div>
      {deadline && (
        <p className={styles.deadline}>
          Deadline: <strong>{formatDate(deadline)}</strong>
        </p>
      )}
    </Link>
  );
}

export default ApplicationCard;
