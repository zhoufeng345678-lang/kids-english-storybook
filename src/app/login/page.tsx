'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import AuthShell from '@/components/AuthShell';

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

    try {
      const res = await signIn('credentials', { username, password, redirect: false });
      if (res?.ok) {
        router.push('/words');
        router.refresh();
        return;
      }
      setError('用户名或密码错误');
    } catch {
      setError('登录失败,请稍后重试');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell>
      <div className="animate-rise rounded-[26px] border border-line-soft bg-surface p-6 shadow-card sm:p-8">
        <h2 className="text-[26px] font-semibold tracking-tight">欢迎回来</h2>
        <p className="mt-1 text-[14px] text-soft">登录后继续创作绘本</p>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <label className="block">
            <span className="label">用户名</span>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
              className="input py-3"
            />
          </label>

          <label className="block">
            <span className="label">密码</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
              className="input py-3"
            />
          </label>

          {error && (
            <p role="alert" className="text-[13px] text-danger">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary w-full py-3 text-[15px]"
          >
            {loading ? '登录中…' : '登录'}
          </button>
        </form>

        <p className="mt-6 text-center text-[13px] text-soft">
          还没有账号?{' '}
          <Link
            href="/register"
            className="font-semibold text-accent-deep transition hover:text-accent"
          >
            创建账号
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
