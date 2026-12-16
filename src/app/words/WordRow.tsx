'use client';

import { useState } from 'react';
import { type WordCardDto } from './types';

interface WordRowProps {
  card: WordCardDto;
  selected: boolean;
  onToggle: (id: string) => void;
  onUpdated: (card: WordCardDto) => void;
  onRemoved: (id: string) => void;
}

interface EditState {
  word: string;
  translation: string;
  phonetic: string;
  example: string;
  group: string;
}

function editStateFrom(card: WordCardDto): EditState {
  return {
    word: card.word,
    translation: card.translation ?? '',
    phonetic: card.phonetic ?? '',
    example: card.example ?? '',
    group: card.group ?? '',
  };
}

export default function WordRow({
  card,
  selected,
  onToggle,
  onUpdated,
  onRemoved,
}: WordRowProps) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<EditState>(editStateFrom(card));
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState('');

  function startEdit() {
    setForm(editStateFrom(card));
    setError('');
    setEditing(true);
  }

  async function saveEdit() {
    setBusy(true);
    setError('');
    try {
      const res = await fetch(`/api/words/${card.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          word: form.word,
          translation: form.translation.trim() || undefined,
          phonetic: form.phonetic.trim() || undefined,
          example: form.example.trim() || undefined,
          group: form.group.trim() || undefined,
        }),
      });
      const json = await res.json();
      if (!json.success) {
        setError(json.error ?? '保存失败');
        return;
      }
      onUpdated(json.data as WordCardDto);
      setEditing(false);
    } catch {
      setError('网络错误,请稍后重试');
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setBusy(true);
    setError('');
    try {
      const res = await fetch(`/api/words/${card.id}`, { method: 'DELETE' });
      const json = await res.json();
      if (!json.success) {
        setError(json.error ?? '删除失败');
        return;
      }
      onRemoved(card.id);
    } catch {
      setError('网络错误,请稍后重试');
    } finally {
      setBusy(false);
    }
  }

  return (
    <li
      className={`flex gap-3 px-5 py-4 transition-colors ${
        selected ? 'bg-accent-soft/40' : 'hover:bg-surface-2'
      }`}
    >
      <label className="-ml-1 mt-0.5 flex h-fit cursor-pointer items-center p-1">
        <input
          type="checkbox"
          checked={selected}
          onChange={() => onToggle(card.id)}
          className="peer sr-only"
          aria-label={`选择 ${card.word}`}
        />
        <span
          aria-hidden
          className={`flex h-[22px] w-[22px] items-center justify-center rounded-full border transition ${
            selected
              ? 'border-accent bg-accent text-white'
              : 'border-line bg-surface peer-hover:border-faint peer-focus-visible:ring-4 peer-focus-visible:ring-accent/20'
          }`}
        >
          {selected && (
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path
                d="m5 12 4.5 4.5L19 7"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </span>
      </label>

      <div className="min-w-0 flex-1">
        {editing ? (
          <div>
            <div className="grid gap-2 sm:grid-cols-2">
              <input
                value={form.word}
                onChange={(e) => setForm({ ...form, word: e.target.value })}
                placeholder="英文单词"
                className="input py-2"
                aria-label="英文单词"
              />
              <input
                value={form.translation}
                onChange={(e) => setForm({ ...form, translation: e.target.value })}
                placeholder="释义"
                className="input py-2"
                aria-label="释义"
              />
              <input
                value={form.phonetic}
                onChange={(e) => setForm({ ...form, phonetic: e.target.value })}
                placeholder="音标,如 /ˈæpəl/"
                className="input py-2"
                aria-label="音标"
              />
              <input
                value={form.group}
                onChange={(e) => setForm({ ...form, group: e.target.value })}
                placeholder="分组,如 水果"
                className="input py-2"
                aria-label="分组"
              />
              <input
                value={form.example}
                onChange={(e) => setForm({ ...form, example: e.target.value })}
                placeholder="例句(可选)"
                className="input py-2 sm:col-span-2"
                aria-label="例句"
              />
            </div>
            <div className="mt-2.5 flex items-center gap-2">
              <button
                type="button"
                onClick={saveEdit}
                disabled={busy || form.word.trim().length === 0}
                className="btn btn-primary px-4 py-2.5 text-[13px] sm:py-1.5"
              >
                {busy ? '保存中…' : '保存'}
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="btn btn-ghost px-3 py-2.5 text-[13px] sm:py-1.5"
              >
                取消
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onToggle(card.id)}
            aria-pressed={selected}
            aria-label={`${selected ? '取消选择' : '选择'} ${card.word}`}
            className="block w-full text-left"
          >
            <span className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="text-[17px] font-semibold tracking-tight">{card.word}</span>
              {card.phonetic && (
                <span className="text-[13px] text-faint">{card.phonetic}</span>
              )}
              {card.translation && (
                <span className="text-[14px] text-soft">{card.translation}</span>
              )}
              {card.group && <span className="chip ml-1 px-2 py-0.5">{card.group}</span>}
            </span>
            {card.example && (
              <span className="mt-1.5 block text-[13px] leading-relaxed text-faint">
                {card.example}
              </span>
            )}
          </button>
        )}

        {error && (
          <p role="alert" className="mt-2 text-[13px] text-danger">
            {error}
          </p>
        )}
      </div>

      {!editing && (
        <div className="flex shrink-0 items-start gap-1">
          {confirming ? (
            <>
              <button
                type="button"
                onClick={remove}
                disabled={busy}
                className="btn btn-ghost min-h-9 px-3 py-2 text-[13px] text-danger hover:bg-danger-soft sm:min-h-0 sm:px-2.5 sm:py-1 sm:text-[12px]"
              >
                确认删除
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className="btn btn-ghost min-h-9 px-3 py-2 text-[13px] sm:min-h-0 sm:px-2.5 sm:py-1 sm:text-[12px]"
              >
                取消
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={startEdit}
                className="btn btn-ghost min-h-9 px-3 py-2 text-[13px] sm:min-h-0 sm:px-2.5 sm:py-1 sm:text-[12px]"
              >
                编辑
              </button>
              <button
                type="button"
                onClick={() => setConfirming(true)}
                className="btn btn-ghost min-h-9 px-3 py-2 text-[13px] hover:text-danger sm:min-h-0 sm:px-2.5 sm:py-1 sm:text-[12px]"
              >
                删除
              </button>
            </>
          )}
        </div>
      )}
    </li>
  );
}
