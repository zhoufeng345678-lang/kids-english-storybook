'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ILLUSTRATION_STYLES, type IllustrationStyle } from '@/lib/illustration-prompts';

interface IllustrateButtonProps {
  storyId: string;
}

export default function IllustrateButton({ storyId }: IllustrateButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [style, setStyle] = useState<IllustrationStyle>('cartoon');

  async function onClick() {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/stories/${storyId}/illustrate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ style }),
      });
      const json = await res.json();
      if (!json.success) {
        setError(json.error ?? '生成失败');
        setLoading(false);
        return;
      }
      router.refresh();
    } catch {
      setError('网络错误,请稍后重试');
      setLoading(false);
    }
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-[15px] font-semibold">生成插画</h3>
          <p className="mt-1 text-xs leading-relaxed text-faint">
            为封面和每一页配图,角色与风格保持一致
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor="illustration-style">
            插画风格
          </label>
          <select
            id="illustration-style"
            value={style}
            onChange={(e) => setStyle(e.target.value as IllustrationStyle)}
            className="rounded-full border border-line bg-surface px-4 py-2 text-base font-medium text-ink transition focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/10 lg:text-[13px]"
          >
            {Object.entries(ILLUSTRATION_STYLES).map(([key, { label }]) => (
              <option key={key} value={key}>
                {label}风格
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={onClick}
            disabled={loading}
            className="btn btn-primary px-5 py-2 text-[13px]"
          >
            {loading ? '生成中(约 2 分钟)…' : '生成插画'}
          </button>
        </div>
      </div>
      {error && (
        <p role="alert" className="mt-3 text-[13px] text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
