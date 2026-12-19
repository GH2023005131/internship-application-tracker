import styles from './ApplicationFilters.module.css';

function ApplicationFilters({
  search,
  onSearchChange,
  onSearch,
  sortBy,
  onSortChange,
  statusFilter,
  onStatusToggle,
  statusOptions,
  hasActiveFilters,
  onClear,
}) {
  return (
    <div className={styles.controlsWrapper}>
      <div className={styles.searchRow}>
        <input
          className={styles.searchInput}
          aria-label="Search by company or role"
          placeholder="Search by company or role…"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          onKeyDown={(event) => event.key === 'Enter' && onSearch()}
        />
        <button className={styles.searchBtn} type="button" onClick={onSearch}>Search</button>
        <select
          className={styles.sortSelect}
          aria-label="Sort applications"
          value={sortBy}
          onChange={(event) => onSortChange(event.target.value)}
        >
          <option value="">Sort: Default</option>
          <option value="deadline_asc">Deadline ↑</option>
          <option value="deadline_desc">Deadline ↓</option>
        </select>
        {hasActiveFilters && (
          <button className={styles.clearBtn} type="button" onClick={onClear}>✕ Clear</button>
        )}
      </div>

      <div className={styles.filterRow}>
        <span className={styles.filterLabel}>Filter:</span>
        {statusOptions.map((status) => (
          <button
            key={status}
            className={`${styles.filterChip} ${statusFilter.includes(status) ? styles.activeChip : ''}`}
            type="button"
            aria-pressed={statusFilter.includes(status)}
            onClick={() => onStatusToggle(status)}
          >
            {status}
          </button>
        ))}
      </div>
    </div>
  );
}

export default ApplicationFilters;