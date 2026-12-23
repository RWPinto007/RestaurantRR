'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import BrandMark from '../../components/BrandMark';
import { useAuth } from '../../hooks/useAuth';
import { apiError } from '../../services/api';

export default function Login() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const enterKitchen = async () => {
    setSubmitting(true);
    setError('');
    try {
      await login('kitchen@tiowaldner.com', 'kitchen123');
      router.push('/kitchen');
    } catch (err) {
      setError(apiError(err));
      setSubmitting(false);
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const user = await login(email, password);
      router.push(user.role === 'admin' ? '/kitchen' : '/menu');
    } catch (err) {
      setError(apiError(err));
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col px-8 py-16">
      <BrandMark />
      <form onSubmit={handleSubmit} className="mt-12 space-y-4">
        <input
          required
          type="email"
          placeholder="Utilizador"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="field"
        />
        <input
          required
          type="password"
          minLength={6}
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="field"
        />
        {error && <p className="text-sm text-red-400">{error}</p>}
        <Link href="/menu" className="block rounded-xl border border-white/15 py-3 text-center text-sm">
          Visitante
        </Link>
        <button
          type="button"
          disabled={submitting}
          onClick={() => void enterKitchen()}
          className="w-full rounded-xl border border-[#e6c15a] py-3 text-sm font-semibold text-[#e6c15a] disabled:opacity-60"
        >
          Entrar na cozinha
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-[#d01212] py-3 font-semibold disabled:opacity-60"
        >
          {submitting ? 'A entrar…' : 'A seguir'}
        </button>
      </form>
      <p className="mt-8 text-center text-sm text-neutral-400">
        Sem conta?{' '}
        <Link href="/register" className="text-[#e6c15a]">Criar conta</Link>
      </p>
    </div>
  );
}
