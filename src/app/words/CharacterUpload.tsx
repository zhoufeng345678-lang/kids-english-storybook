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
    if (json.success) {
      router.refresh();
    }
  }

  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">主角形象</h2>
        <span className="text-xs text-stone-400">可选</span>
      </div>

      {currentImageUrl ? (
        <div className="mt-3 flex items-center gap-3">
          <img src={currentImageUrl} alt="主角形象" className="h-16 w-16 rounded-full object-cover" />
          <div className="flex flex-col gap-1">
            <label className="cursor-pointer text-sm text-amber-700">
              {busy ? '处理中…' : '更换图片'}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={onFileChange}
                disabled={busy}
              />
            </label>
            <button type="button" onClick={onRemove} disabled={busy} className="text-left text-sm text-stone-400 hover:text-red-600">
              移除
            </button>
          </div>
        </div>
      ) : (
        <label className="mt-3 inline-block cursor-pointer rounded-lg border border-dashed border-stone-300 px-4 py-2 text-sm text-amber-700 hover:bg-amber-50">
          {busy ? '处理中…' : '📷 上传主角图片'}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={onFileChange}
            disabled={busy}
          />
        </label>
      )}

      <p className="mt-2 text-xs text-stone-400">上传后自动裁剪为正方形,生成的故事会以该形象作为主角</p>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
