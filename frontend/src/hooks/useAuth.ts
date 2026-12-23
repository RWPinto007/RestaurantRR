'use client';

import { useSyncExternalStore } from 'react';
import { login as loginRequest, register as registerRequest, type SessionUser } from '../services/authService';

const listeners = new Set<() => void>();
let memory: SessionUser | null | undefined;

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function readUser(): SessionUser | null {
  if (memory !== undefined) return memory;
  if (typeof window === 'undefined') return null;
  memory = null;
  const raw = localStorage.getItem('user');
  const token = localStorage.getItem('token');
  if (!raw || !token) return memory;
  try {
    memory = JSON.parse(raw) as SessionUser;
  } catch {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    memory = null;
  }
  return memory;
}

function save(token: string, nextUser: SessionUser) {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(nextUser));
  memory = nextUser;
  emit();
}

const serverReady = false;
const clientReady = true;
function subscribeReady() {
  return () => {};
}

export function useAuth() {
  const user = useSyncExternalStore(subscribe, readUser, () => null);
  const ready = useSyncExternalStore(subscribeReady, () => clientReady, () => serverReady);

  return {
    user,
    ready,
    async login(email: string, password: string) {
      const session = await loginRequest({ email, password });
      save(session.access_token, session.user);
      return session.user;
    },
    async register(name: string, email: string, password: string) {
      const session = await registerRequest({ name, email, password });
      save(session.access_token, session.user);
    },
    logout() {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      memory = null;
      emit();
    },
  };
}
