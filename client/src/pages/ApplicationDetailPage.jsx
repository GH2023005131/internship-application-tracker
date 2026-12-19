import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import StatusBadge from '../components/StatusBadge';
import StatusHistory from '../components/StatusHistory';
import ApplicationForm from '../components/ApplicationForm';
import { getApplication, updateApplication, deleteApplication } from '../services/applicationService';
import styles from './ApplicationDetailPage.module.css';

function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString(undefined, {
    year: 'numeric', month: 'long', day: 'numeric',
  });
}

function ApplicationDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await getApplication(id);
        setApplication(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id]);

  const handleUpdate = async (formData) => {
    setFormLoading(true);
    setFormError('');
    try {
      const updated = await updateApplication(id, formData);
      setApplication(updated);
      setEditing(false);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this application? This cannot be undone.')) return;
    setDeleteLoading(true);
    try {
      await deleteApplication(id);
      navigate('/applications');
    } catch (err) {
      setError(err.message);
      setDeleteLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <Navbar />
      <main className={styles.main}>
        <Link to="/applications" className={styles.back}>← Back to Applications</Link>

        {loading && <p className={styles.state}>Loading…</p>}
        {error && <p className={styles.stateError}>{error}</p>}

        {!loading && !error && application && (
          <>
            {editing ? (
              <div className={styles.formCard}>
                <h2 className={styles.sectionTitle} style={{ fontSize: '1rem', marginBottom: '1.25rem' }}>
                  Edit Application
                </h2>
                {formError && <p className={styles.formError}>⚠ {formError}</p>}
                <ApplicationForm
                  initial={application}
                  onSubmit={handleUpdate}
                  onCancel={() => { setEditing(false); setFormError(''); }}
                  loading={formLoading}
                />
              </div>
            ) : (
              <>
                {/* Header card with gradient */}
                <div className={styles.headerCard}>
                  <div className={styles.headerTop}>
                    <div>
                      <h1 className={styles.company}>{application.company}</h1>
                      <p className={styles.role}>{application.role}</p>
                    </div>
                    <div className={styles.headerActions}>
                      <button className={styles.editBtn} onClick={() => setEditing(true)}>
                        ✏ Edit
                      </button>
                      <button
                        className={styles.deleteBtn}
                        onClick={handleDelete}
                        disabled={deleteLoading}
                      >
                        {deleteLoading ? '…' : '🗑 Delete'}
                      </button>
                    </div>
                  </div>
                  <div style={{ marginTop: '1rem' }}>
                    <StatusBadge status={application.status} />
                  </div>
                </div>

                {/* Details */}
                <div className={styles.detailCard}>
                  <div className={styles.grid}>
                    <Detail label="Location" value={application.location || '—'} />
                    <Detail label="Applied Date" value={formatDate(application.appliedDate)} />
                    <Detail label="Deadline" value={formatDate(application.deadline)} />
                    <Detail
                      label="Job Link"
                      value={
                        application.jobLink
                          ? <a href={application.jobLink} target="_blank" rel="noreferrer" className={styles.jobLink}>View posting ↗</a>
                          : '—'
                      }
                    />
                  </div>
                </div>

                {/* Notes */}
                {application.notes && (
                  <div className={styles.detailCard}>
                    <p className={styles.sectionTitle}>Notes</p>
                    <p className={styles.notesText}>{application.notes}</p>
                  </div>
                )}

                {/* Status history */}
                <div className={styles.detailCard}>
                  <StatusHistory history={application.statusHistory} />
                </div>
              </>
            )}
          </>
        )}
      </main>
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div className={styles.detail}>
      <span className={styles.detailLabel}>{label}</span>
      <span className={styles.detailValue}>{value}</span>
    </div>
  );
}

export default ApplicationDetailPage;
