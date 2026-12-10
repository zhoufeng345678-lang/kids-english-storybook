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
      <div className="mb-6 text-center">
        <div className="text-5xl">✨</div>
        <h1 className="mt-3 text-2xl font-bold">创建账号</h1>
        <p className="mt-1 text-sm text-inksoft">一起用单词编故事吧</p>
      </div>

      <form onSubmit={onSubmit} className="w-full max-w-sm space-y-4 rounded-3xl bg-cream p-8 shadow-card">
        <label className="block text-sm font-medium">
          <span>用户名</span>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            required
            className="mt-1.5 w-full rounded-xl border border-[#e7dccb] bg-paper px-4 py-3 transition-colors focus:border-sun focus:outline-none"
          />
        </label>

        <label className="block text-sm font-medium">
          <span>密码(至少 6 位)</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            required
            className="mt-1.5 w-full rounded-xl border border-[#e7dccb] bg-paper px-4 py-3 transition-colors focus:border-sun focus:outline-none"
          />
        </label>

        {error && <p className="text-sm text-coraldeep">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-sun py-3 font-bold text-ink shadow-soft transition-colors hover:bg-sundeep disabled:opacity-50"
        >
          {loading ? '注册中…' : '注册并登录'}
        </button>

        <p className="text-center text-sm text-inksoft">
          已有账号？{' '}
          <Link href="/login" className="font-semibold text-coraldeep hover:underline">
            登录
          </Link>
        </p>
      </form>
    </main>
  );
}
