'use client';

import { useState } from 'react';

interface VideoSectionProps {
  storyId: string;
  initialVideoUrl?: string | null;
}

type VideoMode = 'slideshow' | 'ai';

export default function VideoSection({ storyId, initialVideoUrl }: VideoSectionProps) {
  const [videoUrl, setVideoUrl] = useState<string | null>(initialVideoUrl ?? null);
  const [loading, setLoading] = useState<VideoMode | null>(null);
  const [error, setError] = useState('');

  async function generate(mode: VideoMode) {
    setLoading(mode);
    setError('');
    const url = mode === 'slideshow' ? `/api/stories/${storyId}/video` : `/api/stories/${storyId}/video-ai`;
    const res = await fetch(url, { method: 'POST' });
    const json = await res.json();
    if (!json.success) {
      setError(json.error ?? '生成失败');
      setLoading(null);
      return;
    }
    setVideoUrl(json.data.videoUrl);
    setLoading(null);
  }

  if (videoUrl) {
    return (
      <div className="mt-4">
        <video controls className="w-full rounded-2xl shadow-soft" src={videoUrl} />
        <div className="mt-2 flex items-center gap-3">
          <a href={videoUrl} download className="text-sm font-semibold text-coraldeep hover:underline">
            下载 MP4
          </a>
          <button type="button" onClick={() => setVideoUrl(null)} className="text-sm text-inksoft hover:text-ink">
            换一个
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-4 space-y-2">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => generate('slideshow')}
          disabled={loading !== null}
          className="rounded-xl bg-ink px-5 py-2.5 font-semibold text-cream transition-colors hover:bg-black/80 disabled:opacity-50"
        >
          {loading === 'slideshow' ? '生成中(约 1 分钟)…' : '🎬 生成绘本视频'}
        </button>
        <button
          type="button"
          onClick={() => generate('ai')}
          disabled={loading !== null}
          className="rounded-xl border border-[#e7dccb] bg-cream px-5 py-2.5 font-semibold transition-colors hover:bg-blush disabled:opacity-50"
        >
          {loading === 'ai' ? '生成中(约 1-3 分钟)…' : '✨ 生成 AI 视频'}
        </button>
      </div>
      {error && <p className="text-sm text-coraldeep">{error}</p>}
    </div>
  );
}
