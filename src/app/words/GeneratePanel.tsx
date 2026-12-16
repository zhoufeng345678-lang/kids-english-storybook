'use client';

import SegmentedControl from '@/components/ui/SegmentedControl';
import { PAGE_COUNT_MAX, PAGE_COUNT_MIN, type Level } from '@/lib/story';
import { LEVEL_OPTIONS } from './level-options';
import { type WordCardDto } from './types';

interface GeneratePanelProps {
  selectedWords: WordCardDto[];
  level: Level;
  onLevelChange: (level: Level) => void;
  pageCount: number;
  onPageCountChange: (count: number) => void;
  onRemoveWord: (id: string) => void;
  onGenerate: () => void;
  generating: boolean;
  error: string;
}

export default function GeneratePanel({
  selectedWords,
  level,
  onLevelChange,
  pageCount,
  onPageCountChange,
  onRemoveWord,
  onGenerate,
  generating,
  error,
}: GeneratePanelProps) {
  const ready = selectedWords.length >= 3;

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-[17px] font-semibold">生成故事</h2>
        <span className={`chip px-2.5 py-0.5 ${ready ? 'chip-active' : ''}`}>
          {selectedWords.length}/5
        </span>
      </div>

      <div className="mt-4 min-h-[64px] rounded-xl bg-canvas/80 p-3">
        {selectedWords.length === 0 ? (
          <p className="text-[13px] leading-relaxed text-faint">从单词列表勾选 3–5 个单词</p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {selectedWords.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => onRemoveWord(card.id)}
                title="点击移除"
                className="chip bg-surface pr-2 text-ink transition hover:border-danger/40 hover:text-danger"
              >
                {card.word}
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path
                    d="M6 6l12 12M18 6 6 18"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4 space-y-1.5">
        <span className="label">故事难度</span>
        <SegmentedControl
          options={LEVEL_OPTIONS}
          value={level}
          onChange={onLevelChange}
          ariaLabel="故事难度"
        />
      </div>

      <div className="mt-4 flex items-center justify-between">
        <span className="text-xs font-semibold tracking-wide text-soft">页数</span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="减少页数"
            onClick={() => onPageCountChange(Math.max(PAGE_COUNT_MIN, pageCount - 1))}
            disabled={pageCount <= PAGE_COUNT_MIN}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-line bg-surface text-lg leading-none text-soft transition hover:border-faint hover:text-ink disabled:opacity-30"
          >
            −
          </button>
          <span className="w-5 text-center text-[15px] font-semibold tabular-nums">{pageCount}</span>
          <button
            type="button"
            aria-label="增加页数"
            onClick={() => onPageCountChange(Math.min(PAGE_COUNT_MAX, pageCount + 1))}
            disabled={pageCount >= PAGE_COUNT_MAX}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-line bg-surface text-lg leading-none text-soft transition hover:border-faint hover:text-ink disabled:opacity-30"
          >
            +
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={onGenerate}
        disabled={generating || !ready}
        className="btn btn-primary mt-5 w-full py-3 text-[15px]"
      >
        {generating ? '正在写故事…' : '生成故事'}
      </button>

      {error && (
        <p role="alert" className="mt-3 text-[13px] text-danger">
          {error}
        </p>
      )}

      <p className="mt-3 text-center text-[11px] leading-relaxed text-faint">
        生成后可阅读、分享,并在素材库管理插画与视频
      </p>
    </div>
  );
}
