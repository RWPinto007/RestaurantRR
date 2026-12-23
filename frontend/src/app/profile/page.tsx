'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../../hooks/useAuth';
import { api } from '../../lib/api';

export default function ProfilePage() {
  const { user, loading, refresh, logout } = useAuth();
  const [form, setForm] = useState({
    name: '',
    phone: '',
    address: '',
    city: '',
    zipCode: '',
  });
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!user) return;
    queueMicrotask(() => {
      setForm({
        name: user.name || '',
        phone: user.phone || '',
        address: user.defaultAddress?.address || '',
        city: user.defaultAddress?.city || '',
        zipCode: user.defaultAddress?.zipCode || '',
      });
    });
  }, [user]);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    await api('/users/me', { method: 'PATCH', body: JSON.stringify(form) });
    await refresh();
    setMessage('Profile saved');
  };

  if (loading) return <main className="px-4 py-8">Loading...</main>;
  if (!user) {
    return (
      <main className="px-4 py-8">
        <Link href="/login" className="text-red-600">Sign in to manage your profile</Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-lg px-4 py-8">
      <h1 className="text-3xl font-bold">Profile</h1>
      <form onSubmit={onSubmit} className="mt-6 space-y-3 rounded-2xl bg-white p-6 shadow-sm">
        {Object.entries(form).map(([key, value]) => (
          <label key={key} className="block text-sm font-medium capitalize">
            {key}
            <input
              value={value}
              onChange={(event) => setForm((prev) => ({ ...prev, [key]: event.target.value }))}
              className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2"
            />
          </label>
        ))}
        <button type="submit" className="w-full rounded-full bg-red-600 py-3 font-semibold text-white">
          Save profile
        </button>
        {message && <p className="text-sm text-green-700">{message}</p>}
      </form>
      <div className="mt-4 flex flex-col gap-2 text-sm">
        <Link href="/orders" className="text-red-600">Your orders</Link>
        {user.role === 'admin' && (
          <Link href="/admin" className="text-red-600">Kitchen board</Link>
        )}
        <Link href="/contact" className="text-red-600">Contact</Link>
        <button type="button" onClick={logout} className="text-left text-gray-600">
          Log out
        </button>
      </div>
    </main>
  );
}
