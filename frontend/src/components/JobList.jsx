import JobCard from './JobCard';
import JobFilters from './JobFilters';
import { useSaveApplication } from '../hooks/useSaveApplication';

export default function JobList({ jobs, filters, setFilters, page, setPage, total, limit, loading }) {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const { saveJob, savingKey, message } = useSaveApplication();

  return (
    <section className="list-panel">
      <JobFilters filters={filters} setFilters={setFilters} setPage={setPage} />
      {message && <p className="inline-message">{message}</p>}
      {loading ? <div className="empty-state">Loading jobs...</div> : (
        <div className="card-list two-column">
          {jobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              onSave={saveJob}
              saving={savingKey === `${job.title}-${job.apply_link}`}
            />
          ))}
          {!jobs.length && <div className="empty-state">No jobs found.</div>}
        </div>
      )}
      <div className="pagination">
        <button className="button ghost" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
        <span>Page {page} of {totalPages}</span>
        <button className="button ghost" disabled={page === totalPages} onClick={() => setPage(page + 1)}>Next</button>
      </div>
    </section>
  );
}
