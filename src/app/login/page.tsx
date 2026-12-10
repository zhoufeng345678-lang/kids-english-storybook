'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const res = await signIn('credentials', { username, password, redirect: false });
    if (res?.ok) {
      router.push('/words');
      router.refresh();
    } else {
      setError('用户名或密码错误');
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6">
      <div className="mb-6 text-center">
        <div className="text-5xl">📚</div>
        <h1 className="mt-3 text-2xl font-bold">儿童英语绘本</h1>
        <p className="mt-1 text-sm text-inksoft">把单词变成孩子喜欢的故事</p>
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
          <span>密码</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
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
          {loading ? '登录中…' : '登录'}
        </button>

        <p className="text-center text-sm text-inksoft">
          还没有账号？{' '}
          <Link href="/register" className="font-semibold text-coraldeep hover:underline">
            注册
          </Link>
        </p>
      </form>
    </main>
  );
}
