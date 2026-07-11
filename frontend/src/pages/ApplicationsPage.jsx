import { useEffect, useState } from 'react';
import { createApplication, deleteApplication, listApplications, updateApplication } from '../api/applications';
import ApplicationForm from '../components/ApplicationForm';
import ApplicationList from '../components/ApplicationList';

const limit = 10;

export default function ApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [filters, setFilters] = useState({ status: '', source: '', search: '', location: '' });
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');

  async function loadApplications() {
    setLoading(true);
    setError('');
    try {
      const data = await listApplications({ ...filters, page, limit });
      setApplications(data.items);
      setTotal(data.total);
    } catch {
      setError('Could not load applications.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadApplications();
  }, [filters, page]);

  async function handleSubmit(payload) {
    setSaving(true);
    setError('');
    try {
      if (editing) {
        await updateApplication(editing.id, payload);
      } else {
        await createApplication(payload);
      }
      setEditing(null);
      await loadApplications();
    } catch (err) {
      setError(err.response?.data?.detail || 'Could not save application.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this application?')) return;
    await deleteApplication(id);
    await loadApplications();
  }

  return (
    <main className="page">
      <section className="page-heading">
        <div>
          <p className="eyebrow">Tracker</p>
          <h1>Applications</h1>
        </div>
      </section>
      {error && <p className="error">{error}</p>}
      <section className="split-layout tracker-layout">
        <ApplicationForm editing={editing} onSubmit={handleSubmit} onCancel={() => setEditing(null)} saving={saving} />
        <ApplicationList
          applications={applications}
          filters={filters}
          setFilters={setFilters}
          page={page}
          setPage={setPage}
          total={total}
          limit={limit}
          loading={loading}
          onEdit={setEditing}
          onDelete={handleDelete}
        />
      </section>
    </main>
  );
}
