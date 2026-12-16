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
    try {
      const url =
        mode === 'slideshow'
          ? `/api/stories/${storyId}/video`
          : `/api/stories/${storyId}/video-ai`;
      const res = await fetch(url, { method: 'POST' });
      const json = await res.json();
      if (!json.success) {
        setError(json.error ?? '生成失败');
        setLoading(null);
        return;
      }
      setVideoUrl(json.data.videoUrl);
      setLoading(null);
    } catch {
      setError('网络错误,请稍后重试');
      setLoading(null);
    }
  }

  if (videoUrl) {
    return (
      <div className="card overflow-hidden">
        <video controls className="w-full bg-black" src={videoUrl} />
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3">
          <span className="text-[12px] text-faint">视频已生成,也可在素材库中管理</span>
          <div className="flex items-center gap-2">
            <a
              href={videoUrl}
              download
              className="btn btn-secondary px-4 py-1.5 text-[13px]"
            >
              下载 MP4
            </a>
            <button
              type="button"
              onClick={() => setVideoUrl(null)}
              className="btn btn-ghost px-3 py-1.5 text-[13px]"
            >
              换一个
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card p-5 sm:p-6">
      <h3 className="text-[15px] font-semibold">生成视频</h3>
      <p className="mt-1 text-xs leading-relaxed text-faint">
        把绘本变成可以播放的动画视频,支持旁白与字幕
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => generate('slideshow')}
          disabled={loading !== null}
          className="btn btn-primary px-5 py-2 text-[13px]"
        >
          {loading === 'slideshow' ? '生成中(约 1 分钟)…' : '绘本视频'}
        </button>
        <button
          type="button"
          onClick={() => generate('ai')}
          disabled={loading !== null}
          className="btn btn-secondary px-5 py-2 text-[13px]"
        >
          {loading === 'ai' ? '生成中(约 1-3 分钟)…' : 'AI 视频'}
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-3 text-[13px] text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
