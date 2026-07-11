import { useEffect, useState } from 'react';
import { listJobs } from '../api/jobs';
import JobList from '../components/JobList';
import SmartJobFinder from '../components/SmartJobFinder';

const limit = 10;

export default function JobsPage() {
  const [jobs, setJobs] = useState([]);
  const [filters, setFilters] = useState({ search: '', location: '', type: '' });
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function loadJobs() {
      setLoading(true);
      try {
        const data = await listJobs({ ...filters, page, limit });
        setJobs(data.items);
        setTotal(data.total);
      } finally {
        setLoading(false);
      }
    }
    loadJobs();
  }, [filters, page]);

  return (
    <main className="page">
      <section className="page-heading">
        <div>
          <p className="eyebrow">Curated Board</p>
          <h1>Junior and Fresher Roles</h1>
          <p className="page-subtitle">
            Search across job boards, then save the roles you apply for in your tracker.
          </p>
        </div>
      </section>
      <SmartJobFinder />
      <JobList jobs={jobs} filters={filters} setFilters={setFilters} page={page} setPage={setPage} total={total} limit={limit} loading={loading} />
    </main>
  );
}
