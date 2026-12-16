'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface CharacterUploadProps {
  currentImageUrl: string | null;
}

export default function CharacterUpload({ currentImageUrl }: CharacterUploadProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [imageUrl, setImageUrl] = useState(currentImageUrl);

  async function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    // 重置 input,允许连续选择同一张图片(移动端常见问题)
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      const form = new FormData();
      form.append('image', file);
      const res = await fetch('/api/character', { method: 'POST', body: form });
      const json = await res.json();
      if (!json.success) {
        setError(json.error ?? '上传失败');
        return;
      }
      setImageUrl(json.data.characterImageUrl);
      router.refresh();
    } catch {
      setError('网络错误,请稍后重试');
    } finally {
      setBusy(false);
    }
  }

  async function onRemove() {
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/character', { method: 'DELETE' });
      const json = await res.json();
      if (json.success) {
        setImageUrl(null);
        router.refresh();
      }
    } catch {
      setError('网络错误,请稍后重试');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-semibold">主角形象</h2>
          <p className="mt-0.5 text-xs leading-relaxed text-faint">
            可选,让故事里的主角更像孩子熟悉的人
          </p>
        </div>
        <span className="chip shrink-0 px-2 py-0.5">可选</span>
      </div>

      {imageUrl ? (
        <div className="mt-4 flex items-center gap-3.5">
          <img
            src={imageUrl}
            alt="主角形象"
            className="h-14 w-14 rounded-2xl border border-line-soft object-cover shadow-soft"
          />
          <div className="flex items-center gap-2">
            <label className="btn btn-soft cursor-pointer px-3 py-2 text-[13px] sm:py-1.5 sm:text-[12px]">
              {busy ? '处理中…' : '更换图片'}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={onFileChange}
                disabled={busy}
              />
            </label>
            <button
              type="button"
              onClick={onRemove}
              disabled={busy}
              className="btn btn-ghost px-3 py-2 text-[13px] hover:text-danger sm:py-1.5 sm:text-[12px]"
            >
              移除
            </button>
          </div>
        </div>
      ) : (
        <label className="mt-4 flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed border-line bg-canvas/60 px-4 py-5 text-center transition hover:border-accent/50 hover:bg-accent-soft/40">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-surface text-soft shadow-soft">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
              <rect x="3" y="5" width="18" height="14" rx="3" stroke="currentColor" strokeWidth="2" />
              <circle cx="9" cy="10" r="1.6" fill="currentColor" />
              <path d="m5 17 4.5-4 3 2.5L17 11l2 2.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <span className="text-[13px] font-semibold text-accent-deep">
            {busy ? '处理中…' : '上传主角图片'}
          </span>
          <span className="text-[11px] text-faint">自动裁剪为正方形,可传孩子照片</span>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={onFileChange}
            disabled={busy}
          />
        </label>
      )}

      {error && (
        <p role="alert" className="mt-3 text-[13px] text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
