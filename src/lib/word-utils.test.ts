import { describe, it, expect } from 'vitest';
import { collectGroups, filterWordCards } from './word-utils';

const cards = [
  { word: 'apple', translation: '苹果', phonetic: '/ˈæpəl/', group: '水果' },
  { word: 'banana', translation: '香蕉', phonetic: null, group: '水果' },
  { word: 'red', translation: '红色', phonetic: null, group: '颜色' },
  { word: 'run', translation: null, phonetic: '/rʌn/', group: null },
];

describe('filterWordCards', () => {
  it('returns all cards when query and group are empty', () => {
    expect(filterWordCards(cards, '', null)).toHaveLength(4);
  });

  it('matches word, translation, and phonetic case-insensitively', () => {
    expect(filterWordCards(cards, 'APP', null).map((c) => c.word)).toEqual(['apple']);
    expect(filterWordCards(cards, '香蕉', null).map((c) => c.word)).toEqual(['banana']);
    expect(filterWordCards(cards, 'rʌn', null).map((c) => c.word)).toEqual(['run']);
  });

  it('filters by group', () => {
    expect(filterWordCards(cards, '', '水果').map((c) => c.word)).toEqual(['apple', 'banana']);
  });

  it('applies query and group together', () => {
    expect(filterWordCards(cards, 'red', '水果')).toEqual([]);
    expect(filterWordCards(cards, 'red', '颜色').map((c) => c.word)).toEqual(['red']);
  });

  it('trims the query', () => {
    expect(filterWordCards(cards, '  apple  ', null)).toHaveLength(1);
  });
});

describe('collectGroups', () => {
  it('returns unique, trimmed, sorted groups without null/empty values', () => {
    expect(collectGroups(cards)).toEqual(['水果', '颜色']);
  });

  it('returns empty array when no card has a group', () => {
    expect(collectGroups([{ word: 'run' }])).toEqual([]);
  });
});
