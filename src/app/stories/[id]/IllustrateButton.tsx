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
  }

  return (
    <div className="mt-4 space-y-2">
      <div className="flex flex-wrap items-center gap-3">
        <select
          value={style}
          onChange={(e) => setStyle(e.target.value as IllustrationStyle)}
          className="rounded-xl border border-[#e7dccb] bg-cream px-3 py-2.5 text-sm font-medium shadow-soft"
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
          className="rounded-xl bg-sun px-5 py-2.5 font-bold text-ink shadow-soft transition-colors hover:bg-sundeep disabled:opacity-50"
        >
          {loading ? '生成插画中(约 2 分钟)…' : '🎨 生成插画'}
        </button>
      </div>
      {error && <p className="text-sm text-coraldeep">{error}</p>}
    </div>
  );
}
