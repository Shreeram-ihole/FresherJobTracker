import client from './client';

export const getJobSuggestions = (params) => client.get('/job-search/suggestions', { params }).then((res) => res.data);
export const getDirectApplyLinks = (params) => client.get('/job-search/direct-apply', { params }).then((res) => res.data);
