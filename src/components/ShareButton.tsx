'use client';

import { useState } from 'react';

interface ShareButtonProps {
  storyId: string;
}

export default function ShareButton({ storyId }: ShareButtonProps) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    const url = `${window.location.origin}/s/${storyId}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="btn btn-secondary px-4 py-2 text-[13px]"
    >
      {copied ? '已复制链接' : '分享'}
    </button>
  );
}
