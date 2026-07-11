const sourceMap = {
  LinkedIn: 'LinkedIn',
  Naukri: 'Naukri',
  Indeed: 'Indeed',
  Referral: 'Referral'
};

export function applicationFromJob(job, fallbackSource = 'Other') {
  const today = new Date().toISOString().slice(0, 10);
  const source = sourceMap[job.source] || sourceMap[job.platform] || sourceMap[fallbackSource] || 'Other';

  return {
    company_name: job.company || job.company_name || 'Unknown company',
    role_title: job.title || job.role_title || 'Untitled role',
    source,
    job_link: job.apply_link || job.url || job.job_link,
    status: 'Applied',
    location: job.location || 'Not specified',
    date_applied: today,
    notes: `Saved from ${job.source || job.platform || 'Jobs'} on ${today}.`,
    resume_url: null
  };
}
