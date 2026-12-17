import styles from './DashboardCard.module.css';

const COLOR_MAP = {
  Saved: 'gray',
  Applied: 'blue',
  Assessment: 'purple',
  Interview: 'orange',
  Offer: 'green',
  Rejected: 'red',
};

function DashboardCard({ status, count }) {
  const color = COLOR_MAP[status] || 'gray';
  return (
    <div className={`${styles.card} ${styles[color]}`}>
      <span className={styles.count}>{count}</span>
      <span className={styles.label}>{status}</span>
    </div>
  );
}

export default DashboardCard;
