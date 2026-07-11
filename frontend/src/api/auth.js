import client from './client';

export const signup = (payload) => client.post('/auth/signup', payload).then((res) => res.data);
export const login = (payload) => client.post('/auth/login', payload).then((res) => res.data);
export const getMe = () => client.get('/users/me').then((res) => res.data);
export const updateMe = (payload) => client.patch('/users/me', payload).then((res) => res.data);
