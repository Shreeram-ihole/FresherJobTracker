import { useEffect, useState } from 'react';
import { getSummary } from '../api/analytics';
import SourceBarChart from '../components/SourceBarChart';
import StatsCards from '../components/StatsCards';
import StatusPieChart from '../components/StatusPieChart';

export default function AnalyticsPage() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getSummary().then(setSummary).finally(() => setLoading(false));
  }, []);

  return (
    <main className="page">
      <section className="page-heading">
        <div>
          <p className="eyebrow">Analytics</p>
          <h1>Search Snapshot</h1>
        </div>
      </section>
      {loading ? <div className="empty-state">Loading analytics...</div> : (
        <>
          <StatsCards summary={summary} />
          <section className="charts-grid">
            <div className="form-panel">
              <h2>Status Distribution</h2>
              <StatusPieChart data={summary?.by_status} />
            </div>
            <div className="form-panel">
              <h2>Applications by Source</h2>
              <SourceBarChart data={summary?.by_source} />
            </div>
          </section>
        </>
      )}
    </main>
  );
}
