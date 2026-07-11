import client from './client';

export const listJobs = (params) => client.get('/jobs', { params }).then((res) => res.data);
export const createJob = (payload) => client.post('/jobs', payload).then((res) => res.data);
export const updateJob = (id, payload) => client.patch(`/jobs/${id}`, payload).then((res) => res.data);
export const deleteJob = (id) => client.delete(`/jobs/${id}`);
