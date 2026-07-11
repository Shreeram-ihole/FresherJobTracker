import client from './client';

export const getSummary = () => client.get('/analytics/summary').then((res) => res.data);
