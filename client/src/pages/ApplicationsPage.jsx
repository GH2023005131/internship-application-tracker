import { useState, useEffect, useCallback } from 'react';
import Navbar from '../components/Navbar';
import ApplicationCard from '../components/ApplicationCard';
import ApplicationForm from '../components/ApplicationForm';
import ApplicationFilters from '../components/ApplicationFilters';
import { getApplications, createApplication } from '../services/applicationService';
import styles from './ApplicationsPage.module.css';

const STATUS_OPTIONS = ['Saved', 'Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'];

function ApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState([]);
  const [sortBy, setSortBy] = useState('');

  const fetchApplications = useCallback(async (params) => {
    setLoading(true);
    setError('');
    try {
      const data = await getApplications(params);
      setApplications(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const params = {};
    if (search) params.search = search;
    if (statusFilter.length) params.status = statusFilter.join(',');
    if (sortBy) params.sortBy = sortBy;
    fetchApplications(params);
  }, [statusFilter, sortBy, fetchApplications]);

  const handleSearch = () => {
    const params = {};
    if (search) params.search = search;
    if (statusFilter.length) params.status = statusFilter.join(',');
    if (sortBy) params.sortBy = sortBy;
    fetchApplications(params);
  };

  const toggleStatus = (status) => {
    setStatusFilter((prev) =>
      prev.includes(status) ? prev.filter((s) => s !== status) : [...prev, status]
    );
  };

  const handleCreate = async (formData) => {
    setFormLoading(true);
    setFormError('');
    try {
      await createApplication(formData);
      setShowForm(false);
      handleSearch();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleClearFilters = () => {
    const otherFiltersWillRefresh = statusFilter.length > 0 || Boolean(sortBy);
    setSearch('');
    setStatusFilter([]);
    setSortBy('');
    if (!otherFiltersWillRefresh) fetchApplications({});
  };

  const hasActiveFilters = search || statusFilter.length > 0 || sortBy;

  return (
    <div className={styles.page}>
      <Navbar />
      <main className={styles.main}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.titleGroup}>
            <h1>Applications</h1>
            <p>{applications.length} application{applications.length !== 1 ? 's' : ''} total</p>
          </div>
          <button className={styles.newBtn} onClick={() => setShowForm(true)}>
            + New Application
          </button>
        </div>

        {/* Inline create form */}
        {showForm && (
          <div className={styles.formCard}>
            <div className={styles.formCardHeader}>
              <h2 className={styles.formTitle}>New Application</h2>
            </div>
            {formError && <p className={styles.formError}>⚠ {formError}</p>}
            <ApplicationForm
              onSubmit={handleCreate}
              onCancel={() => { setShowForm(false); setFormError(''); }}
              loading={formLoading}
            />
          </div>
        )}

        <ApplicationFilters
          search={search}
          onSearchChange={setSearch}
          onSearch={handleSearch}
          sortBy={sortBy}
          onSortChange={setSortBy}
          statusFilter={statusFilter}
          onStatusToggle={toggleStatus}
          statusOptions={STATUS_OPTIONS}
          hasActiveFilters={Boolean(hasActiveFilters)}
          onClear={handleClearFilters}
        />

        {/* States */}
        {loading && <p className={styles.state}>Loading applications…</p>}
        {error && <p className={styles.stateError}>{error}</p>}

        {!loading && !error && applications.length === 0 && (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>{hasActiveFilters ? '🔍' : '📋'}</div>
            <h3>{hasActiveFilters ? 'No results found' : 'No applications yet'}</h3>
            <p>
              {hasActiveFilters
                ? 'Try adjusting your search or filters'
                : 'Add your first application to get started'}
            </p>
            {!hasActiveFilters && (
              <button className={styles.newBtn} onClick={() => setShowForm(true)}>
                + Add Application
              </button>
            )}
          </div>
        )}

        <div className={styles.list}>
          {applications.map((app) => (
            <ApplicationCard key={app._id} application={app} />
          ))}
        </div>
      </main>
    </div>
  );
}

export default ApplicationsPage;
