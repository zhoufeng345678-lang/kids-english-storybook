'use client';

import { useState } from 'react';
import { type WordCardDto } from './types';

interface AddWordFormProps {
  onAdded: (card: WordCardDto) => void;
}

export default function AddWordForm({ onAdded }: AddWordFormProps) {
  const [word, setWord] = useState('');
  const [translation, setTranslation] = useState('');
  const [group, setGroup] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/words', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          word,
          translation: translation || undefined,
          group: group.trim() || undefined,
        }),
      });
      const json = await res.json();
      if (!json.success) {
        setError(json.error ?? '添加失败');
        return;
      }
      onAdded(json.data as WordCardDto);
      setWord('');
      setTranslation('');
    } catch {
      setError('网络错误,请稍后重试');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="card p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-[17px] font-semibold">添加单词</h2>
          <p className="mt-0.5 text-xs text-faint">只填英文也可以,释义和分组稍后补充</p>
        </div>
      </div>

      <div className="mt-4 grid gap-2.5 sm:grid-cols-[1.1fr_1fr_0.8fr_auto]">
        <div>
          <label htmlFor="new-word" className="sr-only">
            英文单词
          </label>
          <input
            id="new-word"
            value={word}
            onChange={(e) => setWord(e.target.value)}
            placeholder="apple"
            required
            autoComplete="off"
            className="input"
          />
        </div>
        <div>
          <label htmlFor="new-translation" className="sr-only">
            中文释义
          </label>
          <input
            id="new-translation"
            value={translation}
            onChange={(e) => setTranslation(e.target.value)}
            placeholder="释义(可选)"
            autoComplete="off"
            className="input"
          />
        </div>
        <div>
          <label htmlFor="new-group" className="sr-only">
            分组
          </label>
          <input
            id="new-group"
            value={group}
            onChange={(e) => setGroup(e.target.value)}
            placeholder="分组(可选)"
            autoComplete="off"
            className="input"
          />
        </div>
        <button type="submit" disabled={busy} className="btn btn-primary sm:px-6">
          {busy ? '添加中…' : '添加'}
        </button>
      </div>

      {error && (
        <p role="alert" className="mt-3 text-[13px] text-danger">
          {error}
        </p>
      )}
    </form>
  );
}
