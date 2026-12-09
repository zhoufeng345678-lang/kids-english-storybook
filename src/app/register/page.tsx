'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function RegisterPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const res = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    const json = await res.json();
    if (!json.success) {
      setError(json.error ?? '注册失败');
      setLoading(false);
      return;
    }

    const signInRes = await signIn('credentials', { username, password, redirect: false });
    if (signInRes?.ok) {
      router.push('/words');
      router.refresh();
    } else {
      router.push('/login');
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-6 shadow-sm"
      >
        <h1 className="text-2xl font-bold">注册</h1>

        <label className="block text-sm">
          <span>用户名</span>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            required
            className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span>密码(至少 6 位)</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            required
            className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2"
          />
        </label>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-amber-500 py-2 font-medium text-white transition-colors hover:bg-amber-600 disabled:opacity-50"
        >
          {loading ? '注册中…' : '注册并登录'}
        </button>

        <p className="text-center text-sm text-stone-500">
          已有账号?{' '}
          <Link href="/login" className="text-amber-600">
            登录
          </Link>
        </p>
      </form>
    </main>
  );
}
