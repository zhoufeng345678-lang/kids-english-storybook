'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { escapeRegExp, type StoryPage } from '@/lib/story';
import { cleanForSpeech } from '@/lib/speech';

interface ReaderProps {
  title: string;
  coverImageUrl: string | null;
  pages: StoryPage[];
  targetWords: string[];
}

type Slide =
  | { kind: 'cover'; title: string; imageUrl: string | null }
  | { kind: 'page'; page: StoryPage };

function Highlighted({
  text,
  words,
  onSpeak,
}: {
  text: string;
  words: string[];
  onSpeak: (word: string) => void;
}) {
  if (words.length === 0) return <>{text}</>;

  const escaped = [...words].sort((a, b) => b.length - a.length).map(escapeRegExp);
  const pattern = new RegExp(`\\b(?:${escaped.join('|')})(?:s|es|ed|ing)?\\b`, 'gi');

  const nodes: React.ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    const index = match.index ?? 0;
    if (index > last) nodes.push(text.slice(last, index));
    const word = match[0];
    nodes.push(
      <button
        key={index}
        type="button"
        onClick={() => onSpeak(word)}
        className="rounded bg-amber-200 px-0.5 font-semibold text-inherit transition-colors hover:bg-amber-300"
      >
        {word}
      </button>,
    );
    last = index + word.length;
  }
  if (last < text.length) nodes.push(text.slice(last));

  return <>{nodes}</>;
}

const PREFERRED_FEMALE_VOICES = [
  'Samantha',
  'Google US English',
  'Microsoft Aria',
  'Microsoft Jenny',
  'Aria',
  'Jenny',
  'Karen',
  'Moira',
  'Tessa',
  'Fiona',
  'Victoria',
  'Allison',
  'Ava',
  'Susan',
  'Serena',
  'Zoe',
];

function pickEnglishVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;
  const english = voices.filter((v) => v.lang?.toLowerCase().startsWith('en'));
  if (english.length === 0) return null;
  for (const name of PREFERRED_FEMALE_VOICES) {
    const match = english.find((v) => v.name.toLowerCase().includes(name.toLowerCase()));
    if (match) return match;
  }
  return english[0];
}

export default function Reader({ title, coverImageUrl, pages, targetWords }: ReaderProps) {
  const slides: Slide[] = [
    { kind: 'cover', title, imageUrl: coverImageUrl },
    ...pages.map((page): Slide => ({ kind: 'page', page })),
  ];
  const [index, setIndex] = useState(0);
  const [reading, setReading] = useState(false);
  const total = slides.length;
  const touchStartX = useRef<number | null>(null);
  const stopRef = useRef(false);
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);

  const speak = useCallback((text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const utterance = new SpeechSynthesisUtterance(cleanForSpeech(text));
    utterance.lang = 'en-US';
    if (voiceRef.current) utterance.voice = voiceRef.current;
    utterance.rate = 0.8;
    utterance.pitch = 1;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }, []);

  const go = useCallback(
    (delta: number) => {
      setIndex((i) => Math.min(Math.max(i + delta, 0), total - 1));
    },
    [total],
  );

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'ArrowRight') go(1);
      if (event.key === 'ArrowLeft') go(-1);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const load = () => {
      voiceRef.current = pickEnglishVoice();
    };
    load();
    window.speechSynthesis.addEventListener('voiceschanged', load);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', load);
  }, []);

  const startReading = useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (pages.length === 0) return;

    stopRef.current = false;
    setReading(true);

    let i = 0;
    const speakNext = () => {
      if (stopRef.current || i >= pages.length) {
        setReading(false);
        return;
      }
      setIndex(i + 1); // 第 0 页是封面,正文从 slide 1 开始
      const utterance = new SpeechSynthesisUtterance(cleanForSpeech(pages[i].text));
      utterance.lang = 'en-US';
      if (voiceRef.current) utterance.voice = voiceRef.current;
      utterance.rate = 0.8;
      utterance.pitch = 1;
      utterance.onend = () => {
        i += 1;
        speakNext();
      };
      utterance.onerror = () => {
        i += 1;
        speakNext();
      };
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    };
    speakNext();
  }, [pages]);

  const stopReading = useCallback(() => {
    stopRef.current = true;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setReading(false);
  }, []);

  const slide = slides[index];

  return (
    <div
      className="mt-6"
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchStartX.current;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        touchStartX.current = null;
      }}
    >
      <div className="min-h-[60vh] rounded-2xl bg-white p-6 shadow-sm">
        {slide.kind === 'cover' ? (
          <div className="flex h-full flex-col items-center justify-center gap-4 py-8">
            {slide.imageUrl ? (
              <img
                src={slide.imageUrl}
                alt={slide.title}
                className="w-full aspect-square rounded-xl object-cover"
              />
            ) : (
              <div className="flex w-full aspect-square items-center justify-center rounded-xl bg-amber-50 text-6xl">
                📖
              </div>
            )}
            <h2 className="text-2xl font-bold">{slide.title}</h2>
          </div>
        ) : (
          <div>
            {slide.page.imageUrl && (
              <img
                src={slide.page.imageUrl}
                alt=""
                className="mb-4 w-full aspect-square rounded-xl object-cover"
              />
            )}
            <p className="text-2xl leading-relaxed">
              <Highlighted text={slide.page.text} words={targetWords} onSpeak={speak} />
            </p>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => go(-1)}
          disabled={index === 0}
          className="rounded-lg bg-stone-800 px-5 py-2 font-medium text-white transition-colors hover:bg-stone-700 disabled:opacity-30"
        >
          ← 上一页
        </button>

        <span className="text-sm text-stone-500">
          {index + 1} / {total}
        </span>

        <button
          type="button"
          onClick={() => go(1)}
          disabled={index === total - 1}
          className="rounded-lg bg-amber-500 px-5 py-2 font-medium text-white transition-colors hover:bg-amber-600 disabled:opacity-30"
        >
          下一页 →
        </button>
      </div>

      {pages.length > 0 && (
        <div className="mt-3 flex items-center justify-center gap-3">
          {slide.kind === 'page' && (
            <button
              type="button"
              onClick={() => speak(slide.page.text)}
              className="rounded-lg border border-stone-300 px-4 py-2 text-sm"
            >
              🔊 朗读本页
            </button>
          )}
          <button
            type="button"
            onClick={reading ? stopReading : startReading}
            className="rounded-lg border border-amber-300 px-4 py-2 text-sm text-amber-700"
          >
            {reading ? '■ 停止' : '▶ 朗读全文'}
          </button>
        </div>
      )}

      {slide.kind === 'page' && targetWords.length > 0 && (
        <p className="mt-2 text-center text-xs text-stone-400">点击高亮单词可听发音</p>
      )}
    </div>
  );
}
