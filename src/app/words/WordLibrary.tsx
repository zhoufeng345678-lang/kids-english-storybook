'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { type Level } from '@/lib/story';
import { collectGroups, filterWordCards } from '@/lib/word-utils';
import AddWordForm from './AddWordForm';
import GenerateDock from './GenerateDock';
import GeneratePanel from './GeneratePanel';
import WordRow from './WordRow';
import { type WordCardDto } from './types';

const MAX_SELECTED = 5;
const MIN_SELECTED = 3;

interface WordLibraryProps {
  initialCards: WordCardDto[];
  characterPanel?: React.ReactNode;
}

export default function WordLibrary({ initialCards, characterPanel }: WordLibraryProps) {
  const router = useRouter();
  const [cards, setCards] = useState<WordCardDto[]>(initialCards);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [level, setLevel] = useState<Level>('primary-low');
  const [pageCount, setPageCount] = useState(6);
  const [query, setQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [generating, setGenerating] = useState(false);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    function onFocusIn(event: FocusEvent) {
      const target = event.target;
      if (target instanceof HTMLTextAreaElement) {
        setTyping(true);
        return;
      }
      if (target instanceof HTMLInputElement) {
        const nonTextTypes = ['checkbox', 'file', 'radio', 'range', 'color'];
        if (!nonTextTypes.includes(target.type)) setTyping(true);
      }
    }
    function onFocusOut() {
      setTyping(false);
    }
    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('focusout', onFocusOut);
    return () => {
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('focusout', onFocusOut);
    };
  }, []);

  const groups = useMemo(() => collectGroups(cards), [cards]);
  const activeGroup = groupFilter && groups.includes(groupFilter) ? groupFilter : null;
  const visibleCards = useMemo(
    () => filterWordCards(cards, query, activeGroup),
    [cards, query, activeGroup],
  );
  const selectedWords = useMemo(
    () => cards.filter((card) => selected.has(card.id)),
    [cards, selected],
  );

  function handleAdded(card: WordCardDto) {
    setCards((prev) => [card, ...prev]);
    setError('');
  }

  function handleUpdated(card: WordCardDto) {
    setCards((prev) => prev.map((item) => (item.id === card.id ? card : item)));
  }

  function handleRemoved(id: string) {
    const removed = cards.find((card) => card.id === id);
    setCards((prev) => prev.filter((card) => card.id !== id));
    setSelected((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    if (groupFilter && removed?.group === groupFilter) {
      const stillExists = cards.some(
        (card) => card.id !== id && card.group === groupFilter,
      );
      if (!stillExists) setGroupFilter(null);
    }
  }

  function toggle(id: string) {
    if (!selected.has(id) && selected.size >= MAX_SELECTED) {
      setError(`最多选择 ${MAX_SELECTED} 个单词`);
      return;
    }
    setError('');
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function removeFromSelection(id: string) {
    setError('');
    setSelected((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }

  async function generate() {
    if (selected.size < MIN_SELECTED) {
      setError(`至少选择 ${MIN_SELECTED} 个单词`);
      return;
    }

    setGenerating(true);
    setError('');
    try {
      const res = await fetch('/api/stories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ wordIds: Array.from(selected), level, pageCount }),
      });
      const json = await res.json();
      if (!json.success) {
        setError(json.error ?? '生成失败');
        setGenerating(false);
        return;
      }
      router.push(`/stories/${json.data.id}`);
    } catch {
      setError('网络错误,请稍后重试');
      setGenerating(false);
    }
  }

  const generationProps = {
    level,
    onLevelChange: setLevel,
    pageCount,
    onPageCountChange: setPageCount,
    onGenerate: generate,
    generating,
    error,
  };

  return (
    <>
      <div className="mt-7 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_356px]">
        <div className="min-w-0 space-y-5">
          <AddWordForm onAdded={handleAdded} />

          <section className="card overflow-hidden" aria-labelledby="word-list-heading">
            <header className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5">
              <div>
                <h2 id="word-list-heading" className="text-[17px] font-semibold">
                  单词列表
                </h2>
                <p className="mt-0.5 text-xs text-faint">
                  {visibleCards.length} / {cards.length} 个单词
                </p>
              </div>
              <span className={`chip px-2.5 py-0.5 ${selected.size >= MIN_SELECTED ? 'chip-active' : ''}`}>
                已选 {selected.size}/5
              </span>
            </header>

            <div className="px-5 pb-4 pt-4">
              <div className="relative">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-faint"
                >
                  <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="2" />
                  <path d="m16 16 4.5 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="搜索单词、释义或音标"
                  aria-label="搜索单词"
                  className="input pl-10"
                />
              </div>

              {groups.length > 0 && (
                <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                  <button
                    type="button"
                    onClick={() => setGroupFilter(null)}
                    aria-pressed={activeGroup === null}
                    className={`chip shrink-0 px-3.5 py-1.5 text-[13px] sm:px-3 sm:py-1 sm:text-xs ${activeGroup === null ? 'chip-active' : 'hover:text-ink'}`}
                  >
                    全部
                  </button>
                  {groups.map((group) => (
                    <button
                      key={group}
                      type="button"
                      onClick={() => setGroupFilter(group)}
                      aria-pressed={activeGroup === group}
                      className={`chip shrink-0 px-3.5 py-1.5 text-[13px] sm:px-3 sm:py-1 sm:text-xs ${
                        activeGroup === group ? 'chip-active' : 'hover:text-ink'
                      }`}
                    >
                      {group}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {visibleCards.length === 0 ? (
              <div className="border-t border-line-soft px-5 py-12 text-center">
                <p className="text-sm text-soft">
                  {cards.length === 0 ? '还没有单词,先添加 3–5 个吧' : '没有匹配的单词'}
                </p>
                {cards.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setGroupFilter(null);
                    }}
                    className="btn btn-soft mt-4 px-4 py-1.5 text-[13px]"
                  >
                    清除筛选
                  </button>
                )}
              </div>
            ) : (
              <ul className="divide-y divide-line-soft border-t border-line-soft">
                {visibleCards.map((card) => (
                  <WordRow
                    key={card.id}
                    card={card}
                    selected={selected.has(card.id)}
                    onToggle={toggle}
                    onUpdated={handleUpdated}
                    onRemoved={handleRemoved}
                  />
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="min-w-0 space-y-5 lg:sticky lg:top-20">
          <div className="hidden lg:block">
            <GeneratePanel
              selectedWords={selectedWords}
              onRemoveWord={removeFromSelection}
              {...generationProps}
            />
          </div>
          {characterPanel}
        </aside>
      </div>

      <GenerateDock selectedCount={selected.size} suppressed={typing} {...generationProps} />
    </>
  );
}
