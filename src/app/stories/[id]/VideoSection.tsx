'use client';

import { useState } from 'react';

interface VideoSectionProps {
  storyId: string;
  initialVideoUrl?: string | null;
}

export default function VideoSection({ storyId, initialVideoUrl }: VideoSectionProps) {
  const [videoUrl, setVideoUrl] = useState<string | null>(initialVideoUrl ?? null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function generate() {
    setLoading(true);
    setError('');
    const res = await fetch(`/api/stories/${storyId}/video`, { method: 'POST' });
    const json = await res.json();
    if (!json.success) {
      setError(json.error ?? '生成失败');
      setLoading(false);
      return;
    }
    setVideoUrl(json.data.videoUrl);
    setLoading(false);
  }

  if (videoUrl) {
    return (
      <div className="mt-4">
        <video controls className="w-full rounded-2xl" src={videoUrl} />
        <a href={videoUrl} download className="mt-2 inline-block text-sm text-amber-700">
          下载 MP4
        </a>
      </div>
    );
  }

  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={generate}
        disabled={loading}
        className="rounded-lg bg-stone-800 px-5 py-2 font-medium text-white transition-colors hover:bg-stone-700 disabled:opacity-50"
      >
        {loading ? '生成视频中(约 30 秒)…' : '🎬 生成视频'}
      </button>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
