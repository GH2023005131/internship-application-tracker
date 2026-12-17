import { useState } from 'react';
import styles from './ApplicationForm.module.css';

const STATUS_OPTIONS = ['Saved', 'Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'];

const toDateInput = (dateStr) => {
  if (!dateStr) return '';
  return new Date(dateStr).toISOString().split('T')[0];
};

function ApplicationForm({ initial = {}, onSubmit, onCancel, loading }) {
  const [form, setForm] = useState({
    company: initial.company || '',
    role: initial.role || '',
    jobLink: initial.jobLink || '',
    location: initial.location || '',
    appliedDate: toDateInput(initial.appliedDate),
    deadline: toDateInput(initial.deadline),
    status: initial.status || 'Saved',
    notes: initial.notes || '',
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.company.trim()) e.company = 'Company is required';
    if (!form.role.trim()) e.role = 'Role is required';
    if (form.jobLink && !/^https?:\/\/.+/.test(form.jobLink))
      e.jobLink = 'Enter a valid URL (starting with http:// or https://)';
    return e;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((er) => ({ ...er, [name]: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) return setErrors(errs);
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form} noValidate>
      <div className={styles.row}>
        <div className={styles.field}>
          <label htmlFor="company">Company *</label>
          <input id="company" name="company" value={form.company} onChange={handleChange} />
          {errors.company && <span className={styles.error}>{errors.company}</span>}
        </div>
        <div className={styles.field}>
          <label htmlFor="role">Role *</label>
          <input id="role" name="role" value={form.role} onChange={handleChange} />
          {errors.role && <span className={styles.error}>{errors.role}</span>}
        </div>
      </div>

      <div className={styles.row}>
        <div className={styles.field}>
          <label htmlFor="location">Location</label>
          <input id="location" name="location" value={form.location} onChange={handleChange} />
        </div>
        <div className={styles.field}>
          <label htmlFor="status">Status</label>
          <select id="status" name="status" value={form.status} onChange={handleChange}>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      <div className={styles.field}>
        <label htmlFor="jobLink">Job Link</label>
        <input
          id="jobLink"
          name="jobLink"
          type="url"
          value={form.jobLink}
          onChange={handleChange}
          placeholder="https://..."
        />
        {errors.jobLink && <span className={styles.error}>{errors.jobLink}</span>}
      </div>

      <div className={styles.row}>
        <div className={styles.field}>
          <label htmlFor="appliedDate">Applied Date</label>
          <input id="appliedDate" name="appliedDate" type="date" value={form.appliedDate} onChange={handleChange} />
        </div>
        <div className={styles.field}>
          <label htmlFor="deadline">Deadline</label>
          <input id="deadline" name="deadline" type="date" value={form.deadline} onChange={handleChange} />
        </div>
      </div>

      <div className={styles.field}>
        <label htmlFor="notes">Notes</label>
        <textarea id="notes" name="notes" rows={3} value={form.notes} onChange={handleChange} />
      </div>

      <div className={styles.actions}>
        {onCancel && (
          <button type="button" onClick={onCancel} className={styles.cancelBtn} disabled={loading}>
            Cancel
          </button>
        )}
        <button type="submit" className={styles.submitBtn} disabled={loading}>
          {loading ? 'Saving…' : 'Save'}
        </button>
      </div>
    </form>
  );
}

export default ApplicationForm;
