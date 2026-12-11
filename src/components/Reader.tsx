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

function Highlighted({ text, words, onSpeak }: { text: string; words: string[]; onSpeak: (w: string) => void }) {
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
        className="rounded-md bg-sun/40 px-0.5 font-bold text-inherit transition-colors hover:bg-sun/70"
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
      <div className="flex min-h-[62vh] flex-col rounded-3xl bg-cream p-6 shadow-card">
        {slide.kind === 'cover' ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-5 py-6">
            {slide.imageUrl ? (
              <img src={slide.imageUrl} alt={slide.title} className="w-full max-w-sm rounded-2xl object-cover shadow-soft" />
            ) : (
              <div className="flex aspect-square w-full max-w-sm items-center justify-center rounded-2xl bg-blush text-8xl">
                📖
              </div>
            )}
            <h2 className="text-center text-3xl font-bold leading-tight">{slide.title}</h2>
          </div>
        ) : (
          <div className="flex flex-1 flex-col justify-center">
            {slide.page.imageUrl && (
              <img src={slide.page.imageUrl} alt="" className="mb-5 w-full max-w-sm self-center rounded-2xl object-cover shadow-soft" />
            )}
            <p className="text-2xl leading-relaxed">
              <Highlighted text={slide.page.text} words={targetWords} onSpeak={speak} />
            </p>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-center gap-1.5">
        {slides.map((_, i) => (
          <span
            key={i}
            className={`h-2 rounded-full transition-all duration-200 ${i === index ? 'w-5 bg-sun' : 'w-2 bg-[#e7dccb]'}`}
          />
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => go(-1)}
          disabled={index === 0}
          className="flex-1 rounded-xl bg-ink py-3 font-semibold text-cream transition-colors hover:bg-black/80 disabled:opacity-30"
        >
          ← 上一页
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          disabled={index === total - 1}
          className="flex-1 rounded-xl bg-sun py-3 font-bold text-ink shadow-soft transition-colors hover:bg-sundeep disabled:opacity-30"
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
              className="rounded-full border border-[#e7dccb] bg-cream px-4 py-2 text-sm font-semibold transition-colors hover:bg-blush"
            >
              🔊 朗读本页
            </button>
          )}
          <button
            type="button"
            onClick={reading ? stopReading : startReading}
            className="rounded-full border border-sun bg-sun/20 px-4 py-2 text-sm font-semibold text-[#8a6a00] transition-colors hover:bg-sun/40"
          >
            {reading ? '■ 停止' : '▶ 朗读全文'}
          </button>
        </div>
      )}

      {slide.kind === 'page' && targetWords.length > 0 && (
        <p className="mt-2 text-center text-xs text-inksoft">点击高亮单词可听发音 👆</p>
      )}
    </div>
  );
}
