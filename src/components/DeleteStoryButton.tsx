'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface DeleteStoryButtonProps {
  storyId: string;
}

export default function DeleteStoryButton({ storyId }: DeleteStoryButtonProps) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);

  async function onDelete() {
    const res = await fetch(`/api/stories/${storyId}`, { method: 'DELETE' });
    const json = await res.json();
    if (json.success) router.refresh();
  }

  if (confirming) {
    return (
      <span className="flex shrink-0 items-center gap-2 text-sm font-semibold">
        <button type="button" onClick={onDelete} className="text-coraldeep hover:underline">
          确认删除
        </button>
        <button type="button" onClick={() => setConfirming(false)} className="text-inksoft hover:underline">
          取消
        </button>
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setConfirming(true)}
      className="shrink-0 text-sm text-inksoft transition-colors hover:text-coraldeep"
    >
      删除
    </button>
  );
}
