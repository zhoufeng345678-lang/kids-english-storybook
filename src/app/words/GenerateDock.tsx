'use client';

import { PAGE_COUNT_MAX, PAGE_COUNT_MIN, type Level } from '@/lib/story';
import { LEVEL_OPTIONS } from './level-options';

interface GenerateDockProps {
  selectedCount: number;
  level: Level;
  onLevelChange: (level: Level) => void;
  pageCount: number;
  onPageCountChange: (count: number) => void;
  onGenerate: () => void;
  generating: boolean;
  error: string;
  suppressed: boolean;
}

export default function GenerateDock({
  selectedCount,
  level,
  onLevelChange,
  pageCount,
  onPageCountChange,
  onGenerate,
  generating,
  error,
  suppressed,
}: GenerateDockProps) {
  return (
    <div
      data-generate-dock
      className={`no-print fixed inset-x-0 bottom-0 z-30 border-t border-line-soft bg-surface/90 pb-[calc(env(safe-area-inset-bottom)+10px)] pt-2.5 backdrop-blur-xl lg:hidden ${
        suppressed ? 'hidden' : ''
      }`}
      style={{
        paddingLeft: 'max(0.75rem, env(safe-area-inset-left))',
        paddingRight: 'max(0.75rem, env(safe-area-inset-right))',
      }}
    >
      <div className="mx-auto max-w-xl">
        <div className="flex flex-wrap items-center gap-2">
          <span className="chip shrink-0 px-2 py-1">已选 {selectedCount}/5</span>

          <select
            value={level}
            onChange={(e) => onLevelChange(e.target.value as Level)}
            aria-label="故事难度"
            className="min-w-[96px] flex-1 rounded-lg border border-line bg-surface px-2 py-1.5 text-[16px] font-semibold text-ink"
          >
            {LEVEL_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <select
            value={pageCount}
            onChange={(e) => onPageCountChange(Number(e.target.value))}
            aria-label="页数"
            className="shrink-0 rounded-lg border border-line bg-surface px-2 py-1.5 text-[16px] font-semibold text-ink"
          >
            {Array.from(
              { length: PAGE_COUNT_MAX - PAGE_COUNT_MIN + 1 },
              (_, i) => PAGE_COUNT_MIN + i,
            ).map((n) => (
              <option key={n} value={n}>
                {n} 页
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onGenerate}
            disabled={generating || selectedCount < 3}
            className="btn btn-primary w-full py-2.5 text-[14px] sm:ml-auto sm:w-auto sm:px-4 sm:py-2 sm:text-[13px]"
          >
            {generating ? '生成中…' : '生成故事'}
          </button>
        </div>
        {error && (
          <p role="alert" className="mt-1.5 text-[12px] text-danger">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
