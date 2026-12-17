import StatusBadge from './StatusBadge';
import styles from './StatusHistory.module.css';

function StatusHistory({ history }) {
  if (!history || history.length === 0) return null;

  return (
    <div className={styles.container}>
      <h3 className={styles.heading}>Status History</h3>
      <ul className={styles.list}>
        {[...history].reverse().map((entry, i) => (
          <li key={i} className={styles.item}>
            <StatusBadge status={entry.status} />
            <span className={styles.date}>
              {new Date(entry.changedAt).toLocaleString(undefined, {
                year: 'numeric', month: 'short', day: 'numeric',
                hour: '2-digit', minute: '2-digit',
              })}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default StatusHistory;
