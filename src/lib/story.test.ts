import { describe, it, expect } from 'vitest';
import {
  wordAppearsIn,
  findMissingWords,
  validateStory,
  parseStoryResponse,
  type Story,
} from './story';

describe('wordAppearsIn', () => {
  it('matches exact word', () => {
    expect(wordAppearsIn('This is an apple.', 'apple')).toBe(true);
  });

  it('matches plural', () => {
    expect(wordAppearsIn('We have two apples.', 'apple')).toBe(true);
  });

  it('matches -ing inflection', () => {
    expect(wordAppearsIn('I am eating.', 'eat')).toBe(true);
  });

  it('is case-insensitive', () => {
    expect(wordAppearsIn('An Apple is red.', 'apple')).toBe(true);
  });

  it('does not match inside a longer word', () => {
    expect(wordAppearsIn('It is a pineapple.', 'apple')).toBe(false);
  });

  it('returns false when word is absent', () => {
    expect(wordAppearsIn('The dog runs.', 'apple')).toBe(false);
  });
});

describe('findMissingWords', () => {
  const story: Story = {
    title: 'Test',
    level: 'primary-low',
    targetWords: ['apple', 'red', 'eat'],
    pages: [
      { index: 0, text: 'This is an apple. It is red.', highlight: ['apple', 'red'] },
      { index: 1, text: 'I like to eat it.', highlight: ['eat'] },
    ],
  };

  it('returns empty when all words covered', () => {
    expect(findMissingWords(story, ['apple', 'red', 'eat'])).toEqual([]);
  });

  it('returns missing words', () => {
    expect(findMissingWords(story, ['apple', 'banana'])).toEqual(['banana']);
  });
});

describe('validateStory', () => {
  const valid: Story = {
    title: 'Apple Day',
    level: 'primary-low',
    targetWords: ['apple', 'red', 'eat'],
    pages: [
      { index: 0, text: 'This is an apple.', highlight: ['apple'] },
      { index: 1, text: 'It is red.', highlight: ['red'] },
      { index: 2, text: 'I eat it.', highlight: ['eat'] },
      { index: 3, text: 'I like apples.', highlight: ['apple'] },
      { index: 4, text: 'Red apples are good.', highlight: ['red'] },
    ],
  };

  it('accepts a valid story', () => {
    expect(validateStory(valid, ['apple', 'red', 'eat'], 'primary-low')).toEqual([]);
  });

  it('flags missing words', () => {
    const s = { ...valid, pages: valid.pages.slice(0, 1) };
    expect(validateStory(s, ['apple', 'red', 'eat'], 'primary-low')).toContain('缺少目标词: red');
  });

  it('flags out-of-range page count', () => {
    const tooMany = {
      ...valid,
      pages: Array.from({ length: 10 }, (_, i) => ({ index: i, text: 'A page.', highlight: [] as string[] })),
    };
    const messages = validateStory(tooMany, ['apple', 'red', 'eat'], 'primary-low');
    expect(messages.some((m) => m.includes('页数'))).toBe(true);
  });

  it('flags empty title', () => {
    expect(validateStory({ ...valid, title: '' }, ['apple', 'red', 'eat'], 'primary-low')).toContain('标题为空');
  });
});

describe('parseStoryResponse', () => {
  it('parses plain JSON', () => {
    const raw = JSON.stringify({ title: 'T', level: 'primary-low', targetWords: ['a'], pages: [] });
    expect(parseStoryResponse(raw).title).toBe('T');
  });

  it('parses code-fenced JSON', () => {
    const raw = '```json\n{"title":"T","level":"primary-low","targetWords":["a"],"pages":[]}\n```';
    expect(parseStoryResponse(raw).title).toBe('T');
  });

  it('throws on invalid JSON', () => {
    expect(() => parseStoryResponse('not json')).toThrow();
  });
});
