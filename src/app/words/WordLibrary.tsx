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
  { value: 'primary-low', label: '小学低段' },
  { value: 'primary-mid', label: '小学中段' },
  { value: 'primary-high', label: '小学高段' },
];

export default function WordLibrary({ initialCards }: WordLibraryProps) {
  const router = useRouter();
  const [cards, setCards] = useState<WordCardDto[]>(initialCards);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [level, setLevel] = useState('primary-low');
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
      body: JSON.stringify({ wordIds: Array.from(selected), level }),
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
    <div className="mt-6 space-y-6">
      <form onSubmit={addWord} className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
        <h2 className="font-semibold">添加单词卡</h2>
        <div className="flex gap-2">
          <input
            value={word}
            onChange={(e) => setWord(e.target.value)}
            placeholder="英文单词,如 apple"
            required
            className="flex-1 rounded-lg border border-stone-300 px-3 py-2"
          />
          <input
            value={translation}
            onChange={(e) => setTranslation(e.target.value)}
            placeholder="释义(可选)"
            className="flex-1 rounded-lg border border-stone-300 px-3 py-2"
          />
          <button
            type="submit"
            disabled={busy}
            className="rounded-lg bg-stone-800 px-4 py-2 text-white transition-colors hover:bg-stone-700 disabled:opacity-50"
          >
            添加
          </button>
        </div>
      </form>

      <div className="rounded-2xl bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">单词列表</h2>
          <span className="text-sm text-stone-500">已选 {selected.size}/5</span>
        </div>

        {cards.length === 0 ? (
          <p className="mt-3 text-sm text-stone-500">还没有单词,先在上方添加 3–5 个单词吧。</p>
        ) : (
          <ul className="mt-3 divide-y divide-stone-100">
            {cards.map((card) => (
              <li key={card.id} className="flex items-center gap-3 py-2">
                <input
                  type="checkbox"
                  checked={selected.has(card.id)}
                  onChange={() => toggle(card.id)}
                  className="h-4 w-4"
                />
                {editingId === card.id ? (
                  <div className="flex flex-1 gap-2">
                    <input
                      value={editWord}
                      onChange={(e) => setEditWord(e.target.value)}
                      className="w-1/2 rounded border border-stone-300 px-2 py-1"
                    />
                    <input
                      value={editTranslation}
                      onChange={(e) => setEditTranslation(e.target.value)}
                      placeholder="释义"
                      className="w-1/2 rounded border border-stone-300 px-2 py-1"
                    />
                    <button type="button" onClick={() => saveEdit(card.id)} className="text-sm text-amber-700">
                      保存
                    </button>
                    <button type="button" onClick={() => setEditingId(null)} className="text-sm text-stone-500">
                      取消
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex-1">
                      <span className="font-semibold">{card.word}</span>
                      {card.translation && (
                        <span className="ml-2 text-sm text-stone-500">{card.translation}</span>
                      )}
                    </div>
                    <button type="button" onClick={() => startEdit(card)} className="text-sm text-stone-400 hover:text-amber-700">
                      编辑
                    </button>
                    <button
                      type="button"
                      onClick={() => removeWord(card.id)}
                      className="text-sm text-stone-400 hover:text-red-600"
                    >
                      删除
                    </button>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="rounded-2xl bg-white p-4 shadow-sm">
        <div className="flex items-center gap-4">
          <label className="text-sm">
            <span className="mr-2">难度</span>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="rounded-lg border border-stone-300 px-3 py-2"
            >
              {LEVEL_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={generate}
            disabled={generating || selected.size < 3}
            className="rounded-lg bg-amber-500 px-5 py-2 font-medium text-white transition-colors hover:bg-amber-600 disabled:opacity-50"
          >
            {generating ? '生成中…' : '生成故事'}
          </button>
        </div>
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      </div>
    </div>
  );
}
