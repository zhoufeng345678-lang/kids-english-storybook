'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface CharacterUploadProps {
  currentImageUrl: string | null;
}

export default function CharacterUpload({ currentImageUrl }: CharacterUploadProps) {
  const router = useRouter();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  async function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    const form = new FormData();
    form.append('image', file);
    const res = await fetch('/api/character', { method: 'POST', body: form });
    const json = await res.json();
    if (!json.success) {
      setError(json.error ?? '上传失败');
      setUploading(false);
      return;
    }
    setUploading(false);
    router.refresh();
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
          <label className="cursor-pointer text-sm text-amber-700">
            {uploading ? '上传中…' : '更换图片'}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={onFileChange}
              disabled={uploading}
            />
          </label>
        </div>
      ) : (
        <label className="mt-3 inline-block cursor-pointer rounded-lg border border-dashed border-stone-300 px-4 py-2 text-sm text-amber-700 hover:bg-amber-50">
          {uploading ? '上传中…' : '📷 上传主角图片'}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={onFileChange}
            disabled={uploading}
          />
        </label>
      )}

      <p className="mt-2 text-xs text-stone-400">上传后,生成的故事会以该形象作为主角(可传自己的照片)</p>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
