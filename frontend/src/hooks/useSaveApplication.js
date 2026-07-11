import { useState } from 'react';
import { createApplication } from '../api/applications';
import { useAuth } from '../context/AuthContext';
import { applicationFromJob } from '../utils/jobToApplication';

export function useSaveApplication() {
  const { user } = useAuth();
  const [savingKey, setSavingKey] = useState('');
  const [message, setMessage] = useState('');

  async function saveJob(job, fallbackSource = 'Other') {
    if (!user) {
      setMessage('Login first to save jobs into your application tracker.');
      return false;
    }

    const applyLink = job.apply_link || job.url || job.job_link;
    if (!applyLink) {
      setMessage('This job does not have a valid apply link to save.');
      return false;
    }

    const key = `${job.title || job.role_title}-${applyLink}`;
    setSavingKey(key);
    setMessage('');
    try {
      await createApplication(applicationFromJob(job, fallbackSource));
      setMessage('Saved to Applications.');
      return true;
    } catch (error) {
      const detail = error.response?.data?.detail;
      setMessage(typeof detail === 'string' ? detail : 'Could not save this job.');
      return false;
    } finally {
      setSavingKey('');
    }
  }

  return { saveJob, savingKey, message, setMessage };
}
