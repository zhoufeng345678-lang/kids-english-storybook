'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import SegmentedControl, {
  type SegmentedOption,
} from '@/components/ui/SegmentedControl';
import {
  ASSET_KIND_LABELS,
  filterAssets,
  isVideoAsset,
  type AssetFilter,
  type StoryAsset,
} from '@/lib/assets';

interface AssetLibraryProps {
  assets: StoryAsset[];
}

interface DeleteAssetBody {
  storyId: string;
  kind: 'cover' | 'page' | 'video' | 'video-ai';
  pageIndex?: number;
}

function deleteBodyFor(asset: StoryAsset): DeleteAssetBody {
  if (asset.kind === 'illustration') {
    return { storyId: asset.storyId, kind: 'page', pageIndex: asset.pageIndex };
  }
  return { storyId: asset.storyId, kind: asset.kind };
}

function assetSubtitle(asset: StoryAsset): string {
  const kindLabel = ASSET_KIND_LABELS[asset.kind];
  if (asset.kind === 'illustration' && asset.pageIndex !== undefined) {
    return `${kindLabel} · 第 ${asset.pageIndex + 1} 页`;
  }
  return kindLabel;
}

export default function AssetLibrary({ assets }: AssetLibraryProps) {
  const [items, setItems] = useState<StoryAsset[]>(assets);
  const [filter, setFilter] = useState<AssetFilter>('all');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  const visible = useMemo(() => filterAssets(items, filter), [items, filter]);
  const active = items.find((asset) => asset.id === activeId) ?? null;
  const imageCount = items.filter((asset) => !isVideoAsset(asset.kind)).length;
  const videoCount = items.length - imageCount;

  const closePreview = useCallback(() => {
    setActiveId(null);
    setConfirmingDelete(false);
    setError('');
  }, []);

  useEffect(() => {
    if (!activeId) return;

    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') closePreview();
    }
    window.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [activeId, closePreview]);

  async function removeActive() {
    if (!active) return;
    setDeleting(true);
    setError('');
    try {
      const res = await fetch('/api/assets', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(deleteBodyFor(active)),
      });
      const json = await res.json();
      if (!json.success) {
        setError(json.error ?? '删除失败');
        return;
      }
      setItems((prev) => prev.filter((asset) => asset.id !== active.id));
      closePreview();
    } catch {
      setError('网络错误,请稍后重试');
    } finally {
      setDeleting(false);
    }
  }

  const filterOptions: readonly SegmentedOption<AssetFilter>[] = [
    { value: 'all', label: `全部 ${items.length}` },
    { value: 'image', label: `插画 ${imageCount}` },
    { value: 'video', label: `视频 ${videoCount}` },
  ];

  return (
    <div className="mt-6">
      <div className="flex items-center justify-between gap-3">
        <SegmentedControl
          options={filterOptions}
          value={filter}
          onChange={setFilter}
          ariaLabel="素材类型"
          className="w-full max-w-sm"
        />
        <p className="hidden text-[12px] text-faint sm:block">点击素材预览,支持下载与删除</p>
      </div>

      {visible.length === 0 ? (
        <div className="card mt-6 px-6 py-16 text-center">
          <p className="text-sm text-soft">
            {items.length === 0
              ? '还没有生成素材,先为故事生成插画或视频吧'
              : '这个分类下暂时没有素材'}
          </p>
          {items.length === 0 && (
            <Link href="/stories" className="btn btn-primary mt-5">
              去看故事
            </Link>
          )}
        </div>
      ) : (
        <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {visible.map((asset) => (
            <li key={asset.id}>
              <button
                type="button"
                onClick={() => {
                  setActiveId(asset.id);
                  setConfirmingDelete(false);
                  setError('');
                }}
                className="card card-hover group block w-full overflow-hidden text-left"
              >
                <div className="relative aspect-square overflow-hidden bg-canvas">
                  {isVideoAsset(asset.kind) ? (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-ink to-[#48484a] text-white">
                      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/20 backdrop-blur">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                          <path d="M8 5.5v13l10.5-6.5L8 5.5Z" />
                        </svg>
                      </span>
                      <span className="text-[11px] font-medium text-white/70">
                        {ASSET_KIND_LABELS[asset.kind]}
                      </span>
                    </div>
                  ) : (
                    <img
                      src={asset.url}
                      alt={`${asset.storyTitle} ${assetSubtitle(asset)}`}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  )}
                  <span className="absolute left-2 top-2 rounded-full bg-surface/90 px-2 py-0.5 text-[10px] font-semibold text-ink shadow-soft backdrop-blur">
                    {ASSET_KIND_LABELS[asset.kind]}
                  </span>
                </div>
                <div className="p-3">
                  <p className="truncate text-[13px] font-semibold">{asset.storyTitle}</p>
                  <p className="mt-0.5 truncate text-[11px] text-faint">
                    {assetSubtitle(asset)} ·{' '}
                    {new Date(asset.createdAt).toLocaleDateString('zh-CN')}
                  </p>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}

      {active && (
        <div
          className="animate-fade fixed inset-0 z-50 flex items-center justify-center bg-ink/50 py-4 backdrop-blur-sm"
          style={{
            paddingLeft: 'max(1rem, env(safe-area-inset-left))',
            paddingRight: 'max(1rem, env(safe-area-inset-right))',
          }}
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closePreview();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${ASSET_KIND_LABELS[active.kind]}预览`}
            className="animate-pop max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-[26px] bg-surface shadow-float"
          >
            <div className="sticky top-0 flex items-center justify-between gap-3 border-b border-line-soft bg-surface/95 px-5 py-3 backdrop-blur">
              <div className="min-w-0">
                <p className="eyebrow">{ASSET_KIND_LABELS[active.kind]}</p>
                <p className="truncate text-[15px] font-semibold">{active.storyTitle}</p>
              </div>
              <button
                type="button"
                onClick={closePreview}
                aria-label="关闭预览"
                autoFocus
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-canvas text-soft transition hover:text-ink"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path
                    d="M6 6l12 12M18 6 6 18"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>

            <div className="bg-canvas p-4 sm:p-6">
              {isVideoAsset(active.kind) ? (
                <video
                  controls
                  className="mx-auto max-h-[60vh] w-full rounded-2xl bg-black"
                  src={active.url}
                />
              ) : (
                <img
                  src={active.url}
                  alt={`${active.storyTitle} ${assetSubtitle(active)}`}
                  className="mx-auto max-h-[60vh] w-auto max-w-full rounded-2xl object-contain shadow-soft"
                />
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
              <p className="text-[12px] text-faint">
                {assetSubtitle(active)} ·{' '}
                {new Date(active.createdAt).toLocaleDateString('zh-CN')}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {confirmingDelete ? (
                  <>
                    <span className="text-[12px] font-medium text-danger">
                      确认删除这个素材?
                    </span>
                    <button
                      type="button"
                      onClick={removeActive}
                      disabled={deleting}
                      className="btn btn-danger px-4 py-1.5 text-[13px]"
                    >
                      {deleting ? '删除中…' : '删除'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmingDelete(false)}
                      className="btn btn-ghost px-3 py-1.5 text-[13px]"
                    >
                      取消
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href={`/stories/${active.storyId}`}
                      className="btn btn-secondary px-4 py-1.5 text-[13px]"
                    >
                      打开故事
                    </Link>
                    <a
                      href={active.url}
                      download
                      className="btn btn-secondary px-4 py-1.5 text-[13px]"
                    >
                      下载
                    </a>
                    <button
                      type="button"
                      onClick={() => setConfirmingDelete(true)}
                      className="btn btn-ghost px-3 py-1.5 text-[13px] hover:text-danger"
                    >
                      删除
                    </button>
                  </>
                )}
              </div>
            </div>

            {error && (
              <p role="alert" className="px-5 pb-4 text-[13px] text-danger">
                {error}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
