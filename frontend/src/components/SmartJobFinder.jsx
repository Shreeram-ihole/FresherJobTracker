import { BookmarkPlus, ExternalLink, Search, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { getDirectApplyLinks, getJobSuggestions } from '../api/jobSearch';
import { useSaveApplication } from '../hooks/useSaveApplication';

export default function SmartJobFinder() {
  const [form, setForm] = useState({ role: '', location: '' });
  const [result, setResult] = useState(null);
  const [directResult, setDirectResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { saveJob, savingKey, message } = useSaveApplication();

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const params = {
        role: form.role.trim(),
        location: form.location.trim() || undefined
      };
      const [suggestions, directLinks] = await Promise.all([
        getJobSuggestions(params),
        getDirectApplyLinks(params)
      ]);
      setResult(suggestions);
      setDirectResult(directLinks);
    } catch {
      setError('Could not prepare job links right now. Please try a different role or check that the backend is running.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="smart-finder">
      <div className="smart-heading">
        <div>
          <p className="eyebrow">AI-Assisted Search</p>
          <h2>Find fresher job openings faster</h2>
          <p className="smart-copy">
            Enter a role and location to get real apply pages, direct links when available, and job-board searches.
          </p>
        </div>
        <span className="smart-badge"><Sparkles size={15} /> Guided links</span>
      </div>

      <form className="smart-form" onSubmit={handleSubmit}>
        <input
          placeholder="Type job role, e.g. full stack developer"
          value={form.role}
          onChange={(e) => setForm({ ...form, role: e.target.value })}
          required
        />
        <input
          placeholder="Type location, e.g. Bengaluru or Remote"
          value={form.location}
          onChange={(e) => setForm({ ...form, location: e.target.value })}
        />
        <button className="button primary" disabled={loading}>
          <Search size={16} />{loading ? 'Searching...' : 'Search Jobs'}
        </button>
      </form>

      {error && <p className="error">{error}</p>}
      {message && <p className="inline-message">{message}</p>}

      {result && (
        <div className="smart-results">
          {directResult?.provider_configured && directResult?.direct_links?.length > 0 && (
            <div className="result-block direct-block">
              <div className="result-heading">
                <h3>Direct Apply Links</h3>
                <p>Verified apply pages from connected job sources.</p>
              </div>
              <div className="card-list two-column">
                {directResult.direct_links.map((job) => (
                  <article className="item-card direct-card" key={`${job.source}-${job.apply_link}`}>
                    <div className="item-main">
                      <div>
                        <h3>{job.title}</h3>
                        <p className="company">{job.company}</p>
                      </div>
                      <span className={`status-pill ${job.is_direct ? 'direct-pill' : 'neutral'}`}>
                        {job.is_direct ? 'Direct Apply' : job.source}
                      </span>
                    </div>
                    <div className="meta-row">
                      <span>{job.location || 'Location not listed'}</span>
                      {job.employment_type && <span>{job.employment_type}</span>}
                      {job.salary && <span>{job.salary}</span>}
                    </div>
                    <p className="notes">{job.match_reason}</p>
                    <div className="item-actions">
                      <a className="button primary" href={job.apply_link} target="_blank" rel="noreferrer">
                        <ExternalLink size={16} />Apply Now
                      </a>
                      <button
                        className="button ghost"
                        onClick={() => saveJob(job, job.source)}
                        disabled={savingKey === `${job.title}-${job.apply_link}`}
                      >
                        <BookmarkPlus size={16} />{savingKey === `${job.title}-${job.apply_link}` ? 'Saving...' : 'Save'}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          <div className="result-block">
            <div className="result-heading">
              <h3>Recommended Platform Searches</h3>
              <p>These open the real job-board search pages with your role and location filled in.</p>
            </div>
            <div className="platform-grid">
              {result.search_links.map((link) => (
                <a className="platform-link" href={link.url} target="_blank" rel="noreferrer" key={link.platform}>
                  <strong>{link.platform}</strong>
                  <span>{link.note}</span>
                  <ExternalLink size={16} />
                </a>
              ))}
            </div>
          </div>

          <div className="result-block">
            <div className="result-heading">
              <h3>Live Public Matches</h3>
              <p>Results from public feeds are shown only when the source returns a clear match.</p>
            </div>
            <div className="card-list two-column">
              {result.external_jobs.map((job) => (
                <article className="item-card" key={`${job.source}-${job.apply_link}`}>
                  <div className="item-main">
                    <div>
                      <h3>{job.title}</h3>
                      <p className="company">{job.company}</p>
                    </div>
                    <span className="status-pill neutral">{job.source}</span>
                  </div>
                  <div className="meta-row">
                    <span>{job.location || 'Location not listed'}</span>
                    <span>{job.type || 'Role type not listed'}</span>
                  </div>
                  <p className="notes">{job.match_reason}</p>
                  <div className="item-actions">
                    <a className="button primary" href={job.apply_link} target="_blank" rel="noreferrer">
                      <ExternalLink size={16} />Apply
                    </a>
                    <button
                      className="button ghost"
                      onClick={() => saveJob(job, job.source)}
                      disabled={savingKey === `${job.title}-${job.apply_link}`}
                    >
                      <BookmarkPlus size={16} />{savingKey === `${job.title}-${job.apply_link}` ? 'Saving...' : 'Save'}
                    </button>
                  </div>
                </article>
              ))}
              {!result.external_jobs.length && (
                <div className="empty-state">
                  Live feeds returned no matches. Use the platform links above for the freshest openings.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
