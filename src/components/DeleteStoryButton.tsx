'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface DeleteStoryButtonProps {
  storyId: string;
}

export default function DeleteStoryButton({ storyId }: DeleteStoryButtonProps) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function onDelete() {
    setBusy(true);
    setError('');
    try {
      const res = await fetch(`/api/stories/${storyId}`, { method: 'DELETE' });
      const json = await res.json();
      if (!json.success) {
        setError(json.error ?? '删除失败');
        return;
      }
      router.refresh();
    } catch {
      setError('网络错误,请稍后重试');
    } finally {
      setBusy(false);
    }
  }

  if (confirming) {
    return (
      <span className="flex items-center gap-1">
        <button
          type="button"
          onClick={onDelete}
          disabled={busy}
          className="btn btn-ghost px-2.5 py-1 text-[12px] text-danger hover:bg-danger-soft"
        >
          {busy ? '删除中…' : '确认删除'}
        </button>
        <button
          type="button"
          onClick={() => {
            setConfirming(false);
            setError('');
          }}
          className="btn btn-ghost px-2.5 py-1 text-[12px]"
        >
          取消
        </button>
        {error && <span className="text-[11px] text-danger">{error}</span>}
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setConfirming(true)}
      className="btn btn-ghost px-2.5 py-1 text-[12px] hover:text-danger"
    >
      删除
    </button>
  );
}
