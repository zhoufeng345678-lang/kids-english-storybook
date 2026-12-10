'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface WordCardDto {
  id: string;
  word: string;
  translation: string | null;
  phonetic: string | null;
  example: string | null;
  group: string | null;
}

interface WordLibraryProps {
  initialCards: WordCardDto[];
}

const LEVEL_OPTIONS = [
  { value: 'primary-low', label: '小学低段', emoji: '🐣' },
  { value: 'primary-mid', label: '小学中段', emoji: '🌱' },
  { value: 'primary-high', label: '小学高段', emoji: '🌳' },
];

export default function WordLibrary({ initialCards }: WordLibraryProps) {
  const router = useRouter();
  const [cards, setCards] = useState<WordCardDto[]>(initialCards);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [level, setLevel] = useState('primary-low');
  const [pageCount, setPageCount] = useState(6);
  const [word, setWord] = useState('');
  const [translation, setTranslation] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editWord, setEditWord] = useState('');
  const [editTranslation, setEditTranslation] = useState('');

  async function addWord(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const res = await fetch('/api/words', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ word, translation: translation || undefined }),
    });
    const json = await res.json();
    setBusy(false);
    if (!json.success) {
      setError(json.error ?? '添加失败');
      return;
    }
    setCards((prev) => [json.data, ...prev]);
    setWord('');
    setTranslation('');
  }

  async function removeWord(id: string) {
    await fetch(`/api/words/${id}`, { method: 'DELETE' });
    setCards((prev) => prev.filter((c) => c.id !== id));
    setSelected((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }

  function startEdit(card: WordCardDto) {
    setEditingId(card.id);
    setEditWord(card.word);
    setEditTranslation(card.translation ?? '');
  }

  async function saveEdit(id: string) {
    setBusy(true);
    setError('');
    const res = await fetch(`/api/words/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ word: editWord, translation: editTranslation || undefined }),
    });
    const json = await res.json();
    setBusy(false);
    if (!json.success) {
      setError(json.error ?? '保存失败');
      return;
    }
    setCards((prev) => prev.map((c) => (c.id === id ? json.data : c)));
    setEditingId(null);
  }

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else if (next.size < 5) {
        next.add(id);
      }
      return next;
    });
  }

  async function generate() {
    if (selected.size < 3) {
      setError('至少选择 3 个单词');
      return;
    }
    setGenerating(true);
    setError('');
    const res = await fetch('/api/stories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ wordIds: Array.from(selected), level, pageCount }),
    });
    const json = await res.json();
    if (!json.success) {
      setGenerating(false);
      setError(json.error ?? '生成失败');
      return;
    }
    router.push(`/stories/${json.data.id}`);
  }

  return (
    <div className="space-y-5">
      <form onSubmit={addWord} className="space-y-3 rounded-2xl bg-cream p-5 shadow-soft">
        <h2 className="font-bold">添加单词卡</h2>
        <div className="flex gap-2">
          <input
            value={word}
            onChange={(e) => setWord(e.target.value)}
            placeholder="英文单词,如 apple"
            required
            className="flex-1 rounded-xl border border-[#e7dccb] bg-paper px-4 py-2.5 transition-colors focus:border-sun focus:outline-none"
          />
          <input
            value={translation}
            onChange={(e) => setTranslation(e.target.value)}
            placeholder="释义(可选)"
            className="flex-1 rounded-xl border border-[#e7dccb] bg-paper px-4 py-2.5 transition-colors focus:border-sun focus:outline-none"
          />
          <button
            type="submit"
            disabled={busy}
            className="rounded-xl bg-ink px-4 py-2.5 font-semibold text-cream transition-colors hover:bg-black/80 disabled:opacity-50"
          >
            添加
          </button>
        </div>
      </form>

      <div className="rounded-2xl bg-cream p-5 shadow-soft">
        <div className="flex items-center justify-between">
          <h2 className="font-bold">单词列表</h2>
          <span className="rounded-full bg-skysoft px-2.5 py-0.5 text-xs font-semibold text-skydark">
            已选 {selected.size}/5
          </span>
        </div>

        {cards.length === 0 ? (
          <p className="mt-4 rounded-xl bg-paper p-6 text-center text-sm text-inksoft">
            还没有单词,先在上方添加 3–5 个单词吧 📝
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-paper">
            {cards.map((card) => (
              <li key={card.id} className="flex items-center gap-3 py-3">
                <input
                  type="checkbox"
                  checked={selected.has(card.id)}
                  onChange={() => toggle(card.id)}
                  className="h-5 w-5 accent-[#f6b93b]"
                />
                {editingId === card.id ? (
                  <div className="flex flex-1 gap-2">
                    <input
                      value={editWord}
                      onChange={(e) => setEditWord(e.target.value)}
                      className="w-1/2 rounded-lg border border-[#e7dccb] bg-paper px-2 py-1.5"
                    />
                    <input
                      value={editTranslation}
                      onChange={(e) => setEditTranslation(e.target.value)}
                      placeholder="释义"
                      className="w-1/2 rounded-lg border border-[#e7dccb] bg-paper px-2 py-1.5"
                    />
                    <button type="button" onClick={() => saveEdit(card.id)} className="text-sm font-semibold text-coraldeep">
                      保存
                    </button>
                    <button type="button" onClick={() => setEditingId(null)} className="text-sm text-inksoft">
                      取消
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex-1">
                      <span className="text-lg font-bold">{card.word}</span>
                      {card.translation && <span className="ml-2 text-sm text-inksoft">{card.translation}</span>}
                    </div>
                    <button
                      type="button"
                      onClick={() => startEdit(card)}
                      className="text-sm text-inksoft hover:text-coraldeep"
                    >
                      编辑
                    </button>
                    <button type="button" onClick={() => removeWord(card.id)} className="text-sm text-inksoft hover:text-coraldeep">
                      删除
                    </button>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="rounded-2xl bg-cream p-5 shadow-soft">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm font-medium text-inksoft">难度</span>
            <div className="flex gap-2">
              {LEVEL_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setLevel(opt.value)}
                  className={`rounded-xl px-3 py-2 text-sm font-semibold transition-colors ${
                    level === opt.value ? 'bg-sun text-ink shadow-soft' : 'bg-paper text-inksoft hover:bg-blush'
                  }`}
                >
                  {opt.emoji} {opt.label}
                </button>
              ))}
            </div>
            <span className="ml-2 text-sm font-medium text-inksoft">页数</span>
            <select
              value={pageCount}
              onChange={(e) => setPageCount(Number(e.target.value))}
              className="rounded-xl border border-[#e7dccb] bg-paper px-3 py-2 text-sm font-semibold"
            >
              {[5, 6, 7, 8, 9, 10].map((n) => (
                <option key={n} value={n}>
                  {n} 页
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={generate}
            disabled={generating || selected.size < 3}
            className="rounded-xl bg-sun px-6 py-3 text-base font-bold text-ink shadow-soft transition-colors hover:bg-sundeep disabled:opacity-50"
          >
            {generating ? '生成中…' : '✨ 生成故事'}
          </button>
        </div>
        {error && <p className="mt-3 text-sm text-coraldeep">{error}</p>}
      </div>
    </div>
  );
}
