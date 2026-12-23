'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import BrandMark from '../../components/BrandMark';
import { useAuth } from '../../hooks/useAuth';
import { apiError } from '../../services/api';

export default function Register() {
  const router = useRouter();
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (form.password !== form.confirm) {
      setError('As passwords não coincidem');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await register(form.name, form.email, form.password);
      router.push('/menu');
    } catch (err) {
      setError(apiError(err));
      setSubmitting(false);
    }
  };

  return (
    <div className="px-8 py-12">
      <BrandMark />
      <h1 className="mt-8 text-center font-display text-3xl">Criar conta</h1>
      <form onSubmit={handleSubmit} className="mt-6 space-y-3">
        <input required placeholder="Nome" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="field" />
        <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="field" />
        <input required type="password" minLength={6} placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="field" />
        <input required type="password" minLength={6} placeholder="Confirmar password" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} className="field" />
        {error && <p className="text-sm text-red-400">{error}</p>}
        <button type="submit" disabled={submitting} className="w-full rounded-xl bg-[#d01212] py-3 font-semibold disabled:opacity-60">
          {submitting ? 'A criar…' : 'Criar conta'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-neutral-400">
        Já tens conta? <Link href="/login" className="text-[#e6c15a]">Entrar</Link>
      </p>
    </div>
  );
}
