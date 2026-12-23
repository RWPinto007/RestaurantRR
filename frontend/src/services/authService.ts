import api from './api';

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: string;
}

export interface Session {
  access_token: string;
  user: SessionUser;
}

export const login = (data: { email: string; password: string }) =>
  api.post<Session>('/auth/login', data).then((res) => res.data);

export const register = (data: { name: string; email: string; password: string }) =>
  api.post<Session>('/auth/register', data).then((res) => res.data);
