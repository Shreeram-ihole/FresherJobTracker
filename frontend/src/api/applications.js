import client from './client';

export const listApplications = (params) => client.get('/applications', { params }).then((res) => res.data);
export const createApplication = (payload) => client.post('/applications', payload).then((res) => res.data);
export const updateApplication = (id, payload) => client.patch(`/applications/${id}`, payload).then((res) => res.data);
export const deleteApplication = (id) => client.delete(`/applications/${id}`);
