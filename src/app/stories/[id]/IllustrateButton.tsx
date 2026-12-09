'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface IllustrateButtonProps {
  storyId: string;
}

export default function IllustrateButton({ storyId }: IllustrateButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function onClick() {
    setLoading(true);
    setError('');
    const res = await fetch(`/api/stories/${storyId}/illustrate`, { method: 'POST' });
    const json = await res.json();
    if (!json.success) {
      setError(json.error ?? '生成失败');
      setLoading(false);
      return;
    }
    router.refresh();
  }

  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={onClick}
        disabled={loading}
        className="rounded-lg bg-amber-500 px-5 py-2 font-medium text-white transition-colors hover:bg-amber-600 disabled:opacity-50"
      >
        {loading ? '生成插画中(约 30 秒)…' : '生成插画'}
      </button>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
