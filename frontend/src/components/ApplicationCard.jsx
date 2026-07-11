import { CalendarDays, ExternalLink, MapPin, Pencil, Trash2 } from 'lucide-react';

export default function ApplicationCard({ application, onEdit, onDelete }) {
  return (
    <article className="item-card">
      <div className="item-main">
        <div>
          <h3>{application.role_title}</h3>
          <p className="company">{application.company_name}</p>
        </div>
        <span className={`status-pill status-${application.status.toLowerCase()}`}>{application.status}</span>
      </div>
      <div className="meta-row">
        <span><MapPin size={15} />{application.location}</span>
        <span><CalendarDays size={15} />{application.date_applied}</span>
        <span>{application.source}</span>
      </div>
      {application.notes && <p className="notes">{application.notes}</p>}
      <div className="item-actions">
        <a className="button ghost" href={application.job_link} target="_blank" rel="noreferrer">
          <ExternalLink size={16} />Open
        </a>
        <button className="icon-button" onClick={() => onEdit(application)} title="Edit" aria-label="Edit application">
          <Pencil size={17} />
        </button>
        <button className="icon-button danger" onClick={() => onDelete(application.id)} title="Delete" aria-label="Delete application">
          <Trash2 size={17} />
        </button>
      </div>
    </article>
  );
}
