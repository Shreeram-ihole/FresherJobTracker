import ApplicationCard from './ApplicationCard';

const SOURCES = ['', 'Naukri', 'LinkedIn', 'Indeed', 'CompanySite', 'Referral', 'Other'];
const STATUSES = ['', 'Applied', 'Shortlisted', 'Interview', 'Offer', 'Rejected', 'Withdrawn'];

export default function ApplicationList({ applications, filters, setFilters, page, setPage, total, limit, loading, onEdit, onDelete }) {
  const totalPages = Math.max(1, Math.ceil(total / limit));

  function updateFilter(field, value) {
    setPage(1);
    setFilters((current) => ({ ...current, [field]: value }));
  }

  return (
    <section className="list-panel">
      <div className="toolbar">
        <input placeholder="Search company or role" value={filters.search} onChange={(e) => updateFilter('search', e.target.value)} />
        <input placeholder="Location" value={filters.location} onChange={(e) => updateFilter('location', e.target.value)} />
        <select value={filters.status} onChange={(e) => updateFilter('status', e.target.value)}>{STATUSES.map((status) => <option key={status} value={status}>{status || 'All statuses'}</option>)}</select>
        <select value={filters.source} onChange={(e) => updateFilter('source', e.target.value)}>{SOURCES.map((source) => <option key={source} value={source}>{source || 'All sources'}</option>)}</select>
      </div>

      {loading ? <div className="empty-state">Loading applications...</div> : (
        <div className="card-list">
          {applications.map((application) => (
            <ApplicationCard key={application.id} application={application} onEdit={onEdit} onDelete={onDelete} />
          ))}
          {!applications.length && <div className="empty-state">No applications found.</div>}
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
