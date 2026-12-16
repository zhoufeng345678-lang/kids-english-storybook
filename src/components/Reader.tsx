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

function Highlighted({
  text,
  words,
  onSpeak,
}: {
  text: string;
  words: string[];
  onSpeak: (w: string) => void;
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
        className="rounded-md bg-gold-soft px-0.5 font-semibold text-ink underline decoration-gold decoration-2 underline-offset-4 transition-colors hover:bg-gold/30"
      >
        {word}
      </button>,
    );
    last = index + word.length;
  }
  if (last < text.length) nodes.push(text.slice(last));

  return <>{nodes}</>;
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
      setIndex(i + 1);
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
  const progress = total > 0 ? ((index + 1) / total) * 100 : 0;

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
      <div
        key={index}
        className="animate-fade flex min-h-[62vh] flex-col rounded-[26px] border border-line-soft bg-surface p-5 shadow-card sm:p-8"
      >
        {slide.kind === 'cover' ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-6 py-6">
            {slide.imageUrl ? (
              <img
                src={slide.imageUrl}
                alt={slide.title}
                className="w-full max-w-sm rounded-2xl object-cover shadow-soft"
              />
            ) : (
              <div className="flex aspect-square w-full max-w-sm items-center justify-center rounded-2xl bg-gradient-to-br from-accent-soft via-surface to-gold-soft text-8xl">
                📖
              </div>
            )}
            <div className="text-center">
              <p className="eyebrow">A Little Story</p>
              <h2
                lang="en"
                className="mt-2 font-serif text-[32px] leading-tight tracking-[-0.01em] sm:text-[38px]"
              >
                {slide.title}
              </h2>
            </div>
          </div>
        ) : (
          <div className="flex flex-1 flex-col justify-center">
            {slide.page.imageUrl && (
              <img
                src={slide.page.imageUrl}
                alt=""
                className="mb-6 w-full max-w-sm self-center rounded-2xl object-cover shadow-soft"
              />
            )}
            <p
              lang="en"
              className="font-serif text-[23px] leading-[1.65] text-ink sm:text-[27px]"
            >
              <Highlighted
                text={slide.page.text}
                words={targetWords}
                onSpeak={speak}
              />
            </p>
          </div>
        )}
      </div>

      <div className="mt-5">
        <div className="h-1 overflow-hidden rounded-full bg-line-soft">
          <div
            className="h-full rounded-full bg-accent transition-[width] duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="mt-2 flex items-center justify-between text-[11px] font-medium text-faint">
          <span>{slide.kind === 'cover' ? '封面' : `第 ${slide.page.index + 1} 页`}</span>
          <span aria-live="polite">
            {index + 1} / {total}
          </span>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => go(-1)}
          disabled={index === 0}
          aria-label="上一页"
          className="flex h-12 w-12 items-center justify-center rounded-full border border-line bg-surface text-soft shadow-soft transition hover:border-faint hover:text-ink disabled:opacity-30"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path
              d="m14.5 5-7 7 7 7"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <div className="flex flex-wrap items-center justify-center gap-2">
          {slide.kind === 'page' && (
            <button
              type="button"
              onClick={() => speak(slide.page.text)}
              className="btn btn-secondary px-4 py-2.5 text-[13px] sm:py-2"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path
                  d="M4 9v6h4l5 4V5L8 9H4Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <path d="M16.5 8.5a5 5 0 0 1 0 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
              朗读本页
            </button>
          )}
          <button
            type="button"
            onClick={reading ? stopReading : startReading}
            className={`btn px-4 py-2.5 text-[13px] sm:py-2 ${
              reading ? 'btn-danger' : 'btn-soft'
            }`}
          >
            {reading ? '停止朗读' : '朗读全文'}
          </button>
        </div>

        <button
          type="button"
          onClick={() => go(1)}
          disabled={index === total - 1}
          aria-label="下一页"
          className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-white shadow-soft transition hover:bg-accent-deep disabled:opacity-30"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path
              d="m9.5 5 7 7-7 7"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      {slide.kind === 'page' && targetWords.length > 0 && (
        <p className="mt-3 text-center text-[11px] text-faint">
          点击高亮单词可以听发音
        </p>
      )}
    </div>
  );
}
