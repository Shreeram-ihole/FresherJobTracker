const TYPES = ['', 'Remote', 'Hybrid', 'Onsite'];

export default function JobFilters({ filters, setFilters, setPage }) {
  function update(field, value) {
    setPage(1);
    setFilters((current) => ({ ...current, [field]: value }));
  }

  return (
    <div className="toolbar">
      <input placeholder="Search title, company, skill" value={filters.search} onChange={(e) => update('search', e.target.value)} />
      <input placeholder="Location" value={filters.location} onChange={(e) => update('location', e.target.value)} />
      <select value={filters.type} onChange={(e) => update('type', e.target.value)}>
        {TYPES.map((type) => <option key={type} value={type}>{type || 'All types'}</option>)}
      </select>
    </div>
  );
}
