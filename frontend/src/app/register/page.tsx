'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../hooks/useAuth';

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await register({
        name: form.name,
        email: form.email,
        password: form.password,
        phone: form.phone,
      });
      router.push('/menu');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-10">
      <form onSubmit={onSubmit} className="w-full rounded-2xl bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold">Create account</h1>
        {[
          ['name', 'Full name', 'text'],
          ['email', 'Email', 'email'],
          ['phone', 'Phone', 'tel'],
          ['password', 'Password', 'password'],
          ['confirmPassword', 'Confirm password', 'password'],
        ].map(([key, label, type]) => (
          <label key={key} className="mt-4 block text-sm font-medium">
            {label}
            <input
              type={type}
              value={form[key as keyof typeof form]}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, [key]: event.target.value }))
              }
              className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2"
              required={key !== 'phone'}
            />
          </label>
        ))}
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="mt-6 w-full rounded-full bg-red-600 py-3 font-semibold text-white disabled:opacity-60"
        >
          {submitting ? 'Creating...' : 'Create account'}
        </button>
        <p className="mt-4 text-center text-sm text-gray-600">
          Already registered?{' '}
          <Link href="/login" className="font-semibold text-red-600">
            Sign in
          </Link>
        </p>
      </form>
    </main>
  );
}
