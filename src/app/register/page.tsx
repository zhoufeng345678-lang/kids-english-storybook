'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import AuthShell from '@/components/AuthShell';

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

    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const json = await res.json();
      if (!json.success) {
        setError(json.error ?? '注册失败');
        return;
      }

      const signInRes = await signIn('credentials', {
        username,
        password,
        redirect: false,
      });
      if (signInRes?.ok) {
        router.push('/words');
        router.refresh();
      } else {
        router.push('/login');
      }
    } catch {
      setError('网络错误,请稍后重试');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell>
      <div className="animate-rise rounded-[26px] border border-line-soft bg-surface p-6 shadow-card sm:p-8">
        <h2 className="text-[26px] font-semibold tracking-tight">创建账号</h2>
        <p className="mt-1 text-[14px] text-soft">一起用单词编故事吧</p>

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
            <span className="label">密码(至少 6 位)</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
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
            {loading ? '注册中…' : '注册并登录'}
          </button>
        </form>

        <p className="mt-6 text-center text-[13px] text-soft">
          已有账号?{' '}
          <Link
            href="/login"
            className="font-semibold text-accent-deep transition hover:text-accent"
          >
            登录
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
