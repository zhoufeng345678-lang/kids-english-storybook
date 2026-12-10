export type Level = 'primary-low' | 'primary-mid' | 'primary-high';

export interface LevelConfig {
  label: string;
  sentenceGuide: string;
}

export const LEVELS: Record<Level, LevelConfig> = {
  'primary-low': { label: '小学低段', sentenceGuide: '每页 1 句,重复句式' },
  'primary-mid': { label: '小学中段', sentenceGuide: '每页 1-2 句' },
  'primary-high': { label: '小学高段', sentenceGuide: '每页 2-3 句,简单段落' },
};

export const PAGE_COUNT_MIN = 5;
export const PAGE_COUNT_MAX = 10;

export interface StoryPage {
  index: number;
  text: string;
  highlight: string[];
  imageUrl?: string;
}

export interface StoryCharacter {
  name: string;
  description: string;
}

export interface Story {
  title: string;
  level: string;
  targetWords: string[];
  characters?: StoryCharacter[];
  pages: StoryPage[];
}

export function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function wordAppearsIn(text: string, word: string): boolean {
  const escaped = escapeRegExp(word.trim().toLowerCase());
  if (!escaped) return false;
  const pattern = new RegExp(`\\b${escaped}(s|es|ed|ing)?\\b`, 'i');
  return pattern.test(text);
}

export function findMissingWords(story: Story, targetWords: string[]): string[] {
  return targetWords.filter((word) => {
    const inText = story.pages.some((page) => wordAppearsIn(page.text, word));
    const inHighlight = story.pages.some((page) =>
      page.highlight.some((h) => h.trim().toLowerCase() === word.trim().toLowerCase()),
    );
    return !(inText || inHighlight);
  });
}

export function validateStory(story: Story, targetWords: string[], targetPageCount: number): string[] {
  const issues: string[] = [];

  if (!story.title || story.title.trim() === '') {
    issues.push('标题为空');
  }

  const pageCount = story.pages.length;
  if (pageCount < targetPageCount - 1 || pageCount > targetPageCount + 1) {
    issues.push(`页数 ${pageCount} 与目标 ${targetPageCount} 页偏差过大`);
  }

  story.pages.forEach((page, i) => {
    if (!page.text || page.text.trim() === '') {
      issues.push(`第 ${i + 1} 页文本为空`);
    }
  });

  for (const word of findMissingWords(story, targetWords)) {
    issues.push(`缺少目标词: ${word}`);
  }

  return issues;
}

export function parseStoryResponse(raw: string): Story {
  let text = raw.trim();
  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenceMatch) {
    text = fenceMatch[1].trim();
  }
  const parsed: unknown = JSON.parse(text);
  if (typeof parsed !== 'object' || parsed === null) {
    throw new Error('故事响应不是有效的 JSON 对象');
  }
  return parsed as Story;
}
