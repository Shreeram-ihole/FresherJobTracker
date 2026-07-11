import { Pencil, Save, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createJob, deleteJob, listJobs, updateJob } from '../api/jobs';
import JobCard from '../components/JobCard';

const blankJob = {
  title: '',
  company: '',
  location: '',
  type: 'Remote',
  description: '',
  required_skills: '',
  experience_range: '0-1 years',
  apply_link: '',
  is_active: true
};

export default function AdminJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [form, setForm] = useState(blankJob);
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  async function loadJobs() {
    const data = await listJobs({ limit: 100, include_inactive: true });
    setJobs(data.items);
  }

  useEffect(() => {
    loadJobs();
  }, []);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function startEdit(job) {
    setEditing(job);
    setForm({ ...blankJob, ...job, required_skills: job.required_skills || '' });
  }

  function resetForm() {
    setEditing(null);
    setForm(blankJob);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const payload = { ...form, required_skills: form.required_skills || null };
      if (editing) {
        await updateJob(editing.id, payload);
      } else {
        await createJob(payload);
      }
      resetForm();
      await loadJobs();
      setMessage('Job saved.');
    } catch (err) {
      setMessage(err.response?.data?.detail || 'Could not save job.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this job?')) return;
    await deleteJob(id);
    await loadJobs();
  }

  return (
    <main className="page">
      <section className="page-heading">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>Curated Jobs</h1>
        </div>
      </section>
      {message && <p className="muted">{message}</p>}
      <section className="split-layout tracker-layout">
        <form className="form-panel" onSubmit={handleSubmit}>
          <div className="form-title">
            <h2>{editing ? 'Edit Job' : 'Create Job'}</h2>
            {editing && <button type="button" className="icon-button" onClick={resetForm} title="Cancel" aria-label="Cancel edit"><X size={18} /></button>}
          </div>
          <div className="form-grid">
            <label>Title<input required value={form.title} onChange={(e) => update('title', e.target.value)} /></label>
            <label>Company<input required value={form.company} onChange={(e) => update('company', e.target.value)} /></label>
            <label>Location<input required value={form.location} onChange={(e) => update('location', e.target.value)} /></label>
            <label>Type<select value={form.type} onChange={(e) => update('type', e.target.value)}><option>Remote</option><option>Hybrid</option><option>Onsite</option></select></label>
            <label>Experience<input required value={form.experience_range} onChange={(e) => update('experience_range', e.target.value)} /></label>
            <label>Apply Link<input required type="url" value={form.apply_link} onChange={(e) => update('apply_link', e.target.value)} /></label>
            <label className="wide">Skills<input value={form.required_skills} onChange={(e) => update('required_skills', e.target.value)} /></label>
            <label className="wide">Description<textarea required rows="5" value={form.description} onChange={(e) => update('description', e.target.value)} /></label>
            <label className="check-row"><input type="checkbox" checked={form.is_active} onChange={(e) => update('is_active', e.target.checked)} />Active</label>
          </div>
          <button className="button primary" disabled={saving}><Save size={16} />{saving ? 'Saving...' : 'Save Job'}</button>
        </form>
        <section className="list-panel">
          <div className="card-list">
            {jobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                adminActions={(
                  <>
                    <button className="icon-button" onClick={() => startEdit(job)} title="Edit" aria-label="Edit job"><Pencil size={17} /></button>
                    <button className="icon-button danger" onClick={() => handleDelete(job.id)} title="Delete" aria-label="Delete job"><Trash2 size={17} /></button>
                  </>
                )}
              />
            ))}
            {!jobs.length && <div className="empty-state">No jobs yet.</div>}
          </div>
        </section>
      </section>
    </main>
  );
}
