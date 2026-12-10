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

  async function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setError('');
    const form = new FormData();
    form.append('image', file);
    const res = await fetch('/api/character', { method: 'POST', body: form });
    const json = await res.json();
    if (!json.success) {
      setError(json.error ?? '上传失败');
      setBusy(false);
      return;
    }
    setBusy(false);
    router.refresh();
  }

  async function onRemove() {
    setBusy(true);
    setError('');
    const res = await fetch('/api/character', { method: 'DELETE' });
    const json = await res.json();
    setBusy(false);
    if (json.success) router.refresh();
  }

  return (
    <div className="rounded-2xl bg-cream p-5 shadow-soft">
      <div className="flex items-center justify-between">
        <h2 className="font-bold">主角形象</h2>
        <span className="rounded-full bg-skysoft px-2.5 py-0.5 text-xs font-semibold text-skydark">可选</span>
      </div>

      {currentImageUrl ? (
        <div className="mt-3 flex items-center gap-4">
          <img
            src={currentImageUrl}
            alt="主角形象"
            className="h-16 w-16 rounded-full border-4 border-blush object-cover shadow-soft"
          />
          <div className="flex flex-col gap-1">
            <label className="cursor-pointer text-sm font-semibold text-coraldeep hover:underline">
              {busy ? '处理中…' : '更换图片'}
              <input type="file" accept="image/*" className="hidden" onChange={onFileChange} disabled={busy} />
            </label>
            <button
              type="button"
              onClick={onRemove}
              disabled={busy}
              className="text-left text-sm text-inksoft hover:text-coraldeep"
            >
              移除
            </button>
          </div>
        </div>
      ) : (
        <label className="mt-3 flex cursor-pointer items-center justify-center rounded-2xl border-2 border-dashed border-[#e7dccb] bg-paper px-4 py-6 text-sm font-semibold text-coraldeep transition-colors hover:border-sun hover:bg-blush/40">
          {busy ? '处理中…' : '📷 上传主角图片'}
          <input type="file" accept="image/*" className="hidden" onChange={onFileChange} disabled={busy} />
        </label>
      )}

      <p className="mt-2 text-xs text-inksoft">上传后自动裁剪为正方形,生成的故事会以该形象作为主角(可传孩子的照片)</p>
      {error && <p className="mt-2 text-sm text-coraldeep">{error}</p>}
    </div>
  );
}
