import styles from './StatusBadge.module.css';

const COLOR_MAP = {
  Saved: 'gray',
  Applied: 'blue',
  Assessment: 'purple',
  Interview: 'orange',
  Offer: 'green',
  Rejected: 'red',
};

function StatusBadge({ status }) {
  const color = COLOR_MAP[status] || 'gray';
  return (
    <span className={`${styles.badge} ${styles[color]}`}>
      {status}
    </span>
  );
}

export default StatusBadge;
