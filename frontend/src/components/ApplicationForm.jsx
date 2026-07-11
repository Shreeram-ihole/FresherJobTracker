import { Save, X } from 'lucide-react';
import { useEffect, useState } from 'react';

const SOURCES = ['Naukri', 'LinkedIn', 'Indeed', 'CompanySite', 'Referral', 'Other'];
const STATUSES = ['Applied', 'Shortlisted', 'Interview', 'Offer', 'Rejected', 'Withdrawn'];

const blankForm = {
  company_name: '',
  role_title: '',
  source: 'LinkedIn',
  job_link: '',
  status: 'Applied',
  location: '',
  date_applied: new Date().toISOString().slice(0, 10),
  notes: '',
  resume_url: ''
};

export default function ApplicationForm({ editing, onSubmit, onCancel, saving }) {
  const [form, setForm] = useState(blankForm);

  useEffect(() => {
    setForm(editing ? { ...blankForm, ...editing, resume_url: editing.resume_url || '', notes: editing.notes || '' } : blankForm);
  }, [editing]);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    onSubmit({ ...form, resume_url: form.resume_url || null, notes: form.notes || null });
  }

  return (
    <form className="form-panel" onSubmit={handleSubmit}>
      <div className="form-title">
        <h2>{editing ? 'Edit Application' : 'Add Application'}</h2>
        {editing && <button type="button" className="icon-button" onClick={onCancel} title="Cancel" aria-label="Cancel edit"><X size={18} /></button>}
      </div>
      <div className="form-grid">
        <label>Company<input required value={form.company_name} onChange={(e) => update('company_name', e.target.value)} /></label>
        <label>Role<input required value={form.role_title} onChange={(e) => update('role_title', e.target.value)} /></label>
        <label>Source<select value={form.source} onChange={(e) => update('source', e.target.value)}>{SOURCES.map((source) => <option key={source}>{source}</option>)}</select></label>
        <label>Status<select value={form.status} onChange={(e) => update('status', e.target.value)}>{STATUSES.map((status) => <option key={status}>{status}</option>)}</select></label>
        <label>Location<input required value={form.location} onChange={(e) => update('location', e.target.value)} /></label>
        <label>Date Applied<input required type="date" value={form.date_applied} onChange={(e) => update('date_applied', e.target.value)} /></label>
        <label className="wide">Job Link<input required type="url" value={form.job_link} onChange={(e) => update('job_link', e.target.value)} /></label>
        <label className="wide">Resume URL<input type="url" value={form.resume_url} onChange={(e) => update('resume_url', e.target.value)} /></label>
        <label className="wide">Notes<textarea rows="4" value={form.notes} onChange={(e) => update('notes', e.target.value)} /></label>
      </div>
      <button className="button primary" disabled={saving}><Save size={16} />{saving ? 'Saving...' : 'Save'}</button>
    </form>
  );
}
