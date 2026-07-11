import { BookmarkPlus, Briefcase, ExternalLink, MapPin } from 'lucide-react';

export default function JobCard({ job, adminActions, onSave, saving }) {
  return (
    <article className="item-card">
      <div className="item-main">
        <div>
          <h3>{job.title}</h3>
          <p className="company">{job.company}</p>
        </div>
        <span className="status-pill neutral">{job.type}</span>
      </div>
      <div className="meta-row">
        <span><MapPin size={15} />{job.location}</span>
        <span><Briefcase size={15} />{job.type}</span>
        <span>{job.experience_range}</span>
        {!job.is_active && <span>Inactive</span>}
      </div>
      <p className="notes">{job.description}</p>
      {job.required_skills && <p className="skills">{job.required_skills}</p>}
      <div className="item-actions">
        <a className="button primary" href={job.apply_link} target="_blank" rel="noreferrer">
          <ExternalLink size={16} />Apply
        </a>
        {onSave && (
          <button className="button ghost" onClick={() => onSave(job, 'Other')} disabled={saving}>
            <BookmarkPlus size={16} />{saving ? 'Saving...' : 'Save'}
          </button>
        )}
        {adminActions}
      </div>
    </article>
  );
}
